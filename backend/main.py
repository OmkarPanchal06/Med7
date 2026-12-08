"""
Med7 XAI – Unified FastAPI backend serving two diabetes prediction models.

POST /patient/predict  →  Patient self-assessment  (lifestyle / survey data)
POST /doctor/predict   →  Doctor clinical CDSS      (lab biomarkers)
"""

import os, sys, tempfile
os.environ.setdefault("MPLCONFIGDIR", os.path.join(tempfile.gettempdir(), "matplotlib_med7"))

import matplotlib
matplotlib.use("Agg")                          # headless backend for SHAP plots

import io, os, sys, base64, json, threading
from typing import Optional
import matplotlib.pyplot as plt
from fastapi import FastAPI, HTTPException, Header, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

from schemas import (
    PatientSelfInput, PatientPredictionResult,
    DoctorClinicalInput, DoctorPredictionResult,
    DoctorPrecautionInput,
)
import database as db

# ── ensure sub-packages are importable ───────────────────────────
BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(BACKEND_DIR, "patient_model"))
sys.path.insert(0, os.path.join(BACKEND_DIR, "doctor_model"))

from diabetes_pipeline import DiabetesAssistant, ADVICE       # patient model
from predictor import DiabetesCDSSPredictor                    # doctor model

# ── initialise models at startup ─────────────────────────────────
PATIENT_MODEL_DIR = os.path.join(BACKEND_DIR, "patient_model", "model")
DOCTOR_ARTIFACTS  = os.path.join(BACKEND_DIR, "doctor_model",  "artifacts")

patient_bot = DiabetesAssistant(
    model_path=os.path.join(PATIENT_MODEL_DIR, "xgb_final.json"),
    scaler_path=os.path.join(PATIENT_MODEL_DIR, "minmax_scaler.pkl"),
    features_path=os.path.join(PATIENT_MODEL_DIR, "feature_names.json"),
    config_path=os.path.join(PATIENT_MODEL_DIR, "pipeline_config.json"),
)
doctor_predictor = DiabetesCDSSPredictor(artifacts_dir=DOCTOR_ARTIFACTS)

_plt_lock = threading.Lock()                    # matplotlib is not thread-safe

# ── FastAPI app ──────────────────────────────────────────────────
app = FastAPI(
    title="Med7 XAI – Dual-Model Diabetes Prediction API",
    version="2.0.0",
)

allowed_origins_raw = os.environ.get("ALLOWED_ORIGINS", "http://localhost:3000")
allowed_origins = [origin.strip() for origin in allowed_origins_raw.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "X-User-Role", "Authorization"],
)

db.init_db()


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = []
    for err in exc.errors():
        locs = [str(x) for x in err.get("loc", []) if x != "body"]
        field_str = " -> ".join(locs) if locs else "input"
        msg = err.get("msg", "Invalid value")
        errors.append(f"{field_str}: {msg}")
    return JSONResponse(
        status_code=422,
        content={"detail": "; ".join(errors), "errors": exc.errors()},
    )


# ─────────────────────────────────────────────────────────────────
#  PATIENT model endpoint
# ─────────────────────────────────────────────────────────────────
@app.post("/patient/predict", response_model=PatientPredictionResult)
def patient_predict(
    payload: PatientSelfInput,
    include_plot: bool = False,
    x_user_role: Optional[str] = Header(None, alias="X-User-Role")
):
    """
    Patient self-assessment: uses lifestyle / survey inputs.
    Restricted to patient role.
    """
    if x_user_role and isinstance(x_user_role, str) and x_user_role.lower() != "patient":
        raise HTTPException(
            status_code=403,
            detail="Access Denied: Only patients are authorized to access the self-assessment lifestyle model."
        )

    inp = payload.model_dump(exclude={"patient_name", "patient_id"})
    try:
        with _plt_lock:
            out = patient_bot.report(inp)
            plot_b64 = None
            if include_plot:
                buf = io.BytesIO()
                out["fig"].savefig(buf, format="png", bbox_inches="tight", dpi=110)
                plot_b64 = base64.b64encode(buf.getvalue()).decode()
            plt.close(out["fig"])
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Patient prediction pipeline failed: {str(e)}")

    # save to DB
    patient_id = payload.patient_id or "anonymous"
    if payload.patient_name:
        db.upsert_patient(patient_id, payload.patient_name)
    db.save_visit(
        patient_id, inp,
        prediction=1 if out["tier"] == "HIGH" else 0,
        probability=out["score"],
        report={"tier": out["tier"], "factors": out["factors"], "markdown": out["markdown"]},
        model_type="patient",
    )

    return PatientPredictionResult(
        risk_score=round(out["score"], 4),
        tier=out["tier"],
        notes=out["notes"],
        factors=[
            {"name": n, "value": v, "impact": round(i, 3),
             "direction": "raises" if i > 0 else "lowers"}
            for n, v, i in out["factors"]
        ],
        recommendations=[
            {"factor": f, "title": ADVICE[f][0], "diet": ADVICE[f][1],
             "exercise": ADVICE[f][2], "score_after": round(p1, 4)}
            for f, _, p1 in out["recs"]
        ],
        report_markdown=out["markdown"],
        shap_plot_png_base64=plot_b64,
        disclaimer="Decision-support only, not a diagnosis or medical advice.",
    )


# ─────────────────────────────────────────────────────────────────
#  DOCTOR model endpoint
# ─────────────────────────────────────────────────────────────────
@app.post("/doctor/predict", response_model=DoctorPredictionResult)
def doctor_predict(
    payload: DoctorClinicalInput,
    x_user_role: Optional[str] = Header(None, alias="X-User-Role")
):
    """
    Doctor clinical assessment: uses lab biomarkers.
    Restricted to doctor / clinician role.
    """
    if x_user_role and isinstance(x_user_role, str) and x_user_role.lower() != "doctor":
        raise HTTPException(
            status_code=403,
            detail="Access Denied: Only healthcare professionals (doctors) are authorized to access the clinical CDSS model."
        )

    inp = payload.model_dump(exclude={"patient_name", "patient_id"})
    try:
        result = doctor_predictor.predict(inp)
    except Exception as e:
        raise HTTPException(status_code=422, detail=str(e))

    # save to DB
    patient_id = payload.patient_id or "anonymous"
    if payload.patient_name:
        db.upsert_patient(patient_id, payload.patient_name)
    db.save_visit(
        patient_id, inp,
        prediction=result["prediction"],
        probability=result["probabilities"]["diabetic"],
        report=result,
        model_type="doctor",
    )

    return DoctorPredictionResult(**result)


# ─────────────────────────────────────────────────────────────────
#  Shared endpoints
# ─────────────────────────────────────────────────────────────────
@app.get("/patients/{patient_id}/history")
def get_history(patient_id: str):
    history = db.get_patient_history(patient_id)
    if not history:
        raise HTTPException(status_code=404, detail="No visits found for this patient")
    return {
        "patient_id": patient_id,
        "visits": [
            {
                "visit_id": v["visit_id"],
                "timestamp": v["timestamp"],
                "prediction": v["prediction"],
                "probability": v["probability"],
                "model_type": v.get("model_type", "unknown"),
            }
            for v in history
        ],
    }


@app.get("/patients/{patient_id}/visits/{visit_id}")
def get_visit_detail(patient_id: str, visit_id: int):
    history = db.get_patient_history(patient_id)
    visit = next((v for v in history if v["visit_id"] == visit_id), None)
    if not visit:
        raise HTTPException(status_code=404, detail="Visit not found")
    report = json.loads(visit["report_json"])
    report["doctor_precautions"] = db.get_doctor_precautions(patient_id, visit_id)
    return report


@app.post("/patients/{patient_id}/precautions")
def add_precaution(patient_id: str, note: DoctorPrecautionInput):
    history = db.get_patient_history(patient_id)
    if not any(v["visit_id"] == note.visit_id for v in history):
        raise HTTPException(status_code=404, detail="Visit not found for this patient")
    db.add_doctor_precaution(patient_id, note.visit_id, note.target_feature, note.text)
    return {"status": "saved", "patient_id": patient_id, "visit_id": note.visit_id}


@app.get("/patients")
def list_patients():
    """List all registered patients and their latest visit record."""
    return db.get_all_patients()


@app.get("/health")
def health():
    return {"status": "ok"}
