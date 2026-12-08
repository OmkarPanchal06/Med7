"""
Pydantic schemas for the two-model diabetes prediction platform.

Patient Model  – self-reported inputs (lifestyle / survey data)
Doctor  Model  – clinical lab inputs (biomarkers)
"""

from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Literal


# ──────────────────────────────────────────────
#  Patient Model  (self-reported)
# ──────────────────────────────────────────────

class PatientSelfInput(BaseModel):
    """Inputs the *patient* can provide without lab work."""
    patient_name: Optional[str] = None
    patient_id: Optional[str] = None
    age_years: float = Field(..., ge=18, le=120)
    sex: int = Field(..., ge=0, le=1)                          # 0 = female, 1 = male
    height_cm: float = Field(..., ge=120, le=230)
    weight_kg: float = Field(..., ge=25, le=300)
    HighBP: int = Field(..., ge=0, le=1)
    HighChol: int = Field(..., ge=0, le=1)
    Smoker: int = Field(..., ge=0, le=1)
    Stroke: int = Field(..., ge=0, le=1)
    HeartDiseaseorAttack: int = Field(..., ge=0, le=1)
    PhysActivity: int = Field(..., ge=0, le=1)
    Fruits: int = Field(..., ge=0, le=1)
    Veggies: int = Field(..., ge=0, le=1)
    HvyAlcoholConsump: int = Field(..., ge=0, le=1)
    AnyHealthcare: int = Field(..., ge=0, le=1)


class PatientFactor(BaseModel):
    name: str
    value: str
    impact: float
    direction: str                               # "raises" | "lowers"


class PatientRecommendation(BaseModel):
    factor: str
    title: str
    diet: Optional[str] = None
    exercise: Optional[str] = None
    score_after: float


class PatientPredictionResult(BaseModel):
    risk_score: float
    tier: str                                    # LOW | MODERATE | HIGH
    notes: List[str]
    factors: List[PatientFactor]
    recommendations: List[PatientRecommendation]
    report_markdown: str
    shap_plot_png_base64: Optional[str] = None
    disclaimer: str


# ──────────────────────────────────────────────
#  Doctor Model  (clinical / lab data)
# ──────────────────────────────────────────────

class DoctorClinicalInput(BaseModel):
    """Inputs the *doctor* provides from clinical lab results."""
    patient_name: Optional[str] = None
    patient_id: Optional[str] = None
    gender: str                                  # "Male" or "Female"
    age: float = Field(..., gt=0, lt=120)
    hypertension: int = Field(..., ge=0, le=1)
    heart_disease: int = Field(..., ge=0, le=1)
    smoking_history: str                         # "never", "former", "current", etc.
    bmi: float = Field(..., gt=5, lt=100)
    HbA1c_level: float = Field(..., gt=0, lt=20)
    blood_glucose_level: float = Field(..., gt=0, lt=600)


class LimeRule(BaseModel):
    rule: str
    weight: float
    clinical_impact: str


class ShapDriver(BaseModel):
    feature: str
    shap_value: float
    clinical_impact: str


class DoctorPredictionResult(BaseModel):
    prediction: int                              # 0 or 1
    diagnosis: str
    confidence_score: float
    probabilities: Dict[str, float]              # {"healthy": ..., "diabetic": ...}
    lime_explanation_rules: List[LimeRule]
    shap_top_drivers: List[ShapDriver]


# ──────────────────────────────────────────────
#  Shared / legacy schemas kept for database
# ──────────────────────────────────────────────

class DoctorPrecautionInput(BaseModel):
    visit_id: int
    target_feature: Optional[str] = None
    text: str
