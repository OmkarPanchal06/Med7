# Diagram Sources & System Architecture Specifications
## Med7 – Explainable AI-Based Dual-Pathway Diabetes Prediction Platform

This document contains the official diagram sources (Mermaid format and SVG structure) for **Fig 3.1: System Architecture Overview**, created exactly according to the project conceptual specification.

---

### Fig 3.1: System Architecture Overview (Mermaid Code)

```mermaid
graph LR
    %% ─────────────────────────────────────────────────────────────
    %% STYLES & CLASSES
    %% ─────────────────────────────────────────────────────────────
    classDef frontend fill:#E0F2FE,stroke:#0284C7,stroke-width:2px,color:#0369A1,font-weight:bold;
    classDef frontendSub fill:#F0F9FF,stroke:#38BDF8,stroke-width:1px,color:#0C4A6E;
    
    classDef backend fill:#FEF3C7,stroke:#D97706,stroke-width:2px,color:#B45309,font-weight:bold;
    classDef backendSub fill:#FFFBEB,stroke:#FBBF24,stroke-width:1px,color:#78350F;
    
    classDef training fill:#DCFCE7,stroke:#16A34A,stroke-width:2px,color:#15803D,font-weight:bold;
    classDef trainingSub fill:#F0FDF4,stroke:#4ADE80,stroke-width:1px,color:#14532D;
    
    classDef comm fill:#F3E8FF,stroke:#9333EA,stroke-width:1.5px,color:#6B21A8;

    %% ─────────────────────────────────────────────────────────────
    %% LEFT BLOCK: Next.js Frontend
    %% ─────────────────────────────────────────────────────────────
    subgraph Frontend[" Next.js Frontend "]
        direction TB
        F1["Role Selection<br/>(Doctor / Patient RBAC)"]:::frontendSub
        F2["Patient Form<br/>(Self-Reported Lifestyle & Survey)"]:::frontendSub
        F3["Doctor Form<br/>(Clinical Biomarkers & Lab Panels)"]:::frontendSub
        F4["Result Views<br/>(Risk Gauges, XAI Charts & Advice)"]:::frontendSub
        
        F1 --> F2
        F1 --> F3
        F2 -.-> F4
        F3 -.-> F4
    end
    class Frontend frontend;

    %% ─────────────────────────────────────────────────────────────
    %% RIGHT BLOCK: Python ML Backend
    %% ─────────────────────────────────────────────────────────────
    subgraph Backend[" Python ML Backend (FastAPI) "]
        direction TB
        B1["Validation and Scaling<br/>(Pydantic, ColumnTransformer, MinMaxScaler)"]:::backendSub
        B2["Classifier<br/>(Dual XGBoost Ensemble Models)"]:::backendSub
        B3["Risk Tier Engine<br/>(Low, Moderate, High Tiers & Advice)"]:::backendSub
        
        subgraph XAI[" Explainability Modules (XAI) "]
            B4["SHAP Module<br/>(TreeExplainer, Waterfall Plot, Feature Impacts)"]:::backendSub
            B5["LIME Module<br/>(TabularExplainer, Local Clinical Rules)"]:::backendSub
        end
        
        B1 --> B2
        B2 --> B3
        B2 --> B4
        B2 --> B5
    end
    class Backend backend;
    class XAI backendSub;

    %% ─────────────────────────────────────────────────────────────
    %% MIDDLE ARROWS: REST API Communication
    %% ─────────────────────────────────────────────────────────────
    Frontend ==>|" REST API Requests (HTTP POST/GET) <br/> JSON Payloads "| Backend
    Backend ==>|" JSON Responses <br/> (Predictions, SHAP Data, LIME Rules) "| Frontend

    %% ─────────────────────────────────────────────────────────────
    %% BOTTOM BLOCKS: Model Training & Data Pipelines
    %% ─────────────────────────────────────────────────────────────
    subgraph OfflineTraining[" Model Training & Offline Pipelines "]
        direction LR
        
        subgraph PipelinePatient[" Patient Workflow Pipeline "]
            D1[("BRFSS 2015 Dataset<br/>(CDC Lifestyle Survey)")]:::trainingSub
            T1["Patient Preprocessing<br/>& XGBoost Training"]:::trainingSub
            A1["Patient Model Artifacts<br/>(xgb_final.json, minmax_scaler.pkl)"]:::trainingSub
            D1 --> T1 --> A1
        end
        
        subgraph PipelineDoctor[" Doctor Workflow Pipeline "]
            D2[("Kaggle Clinical Dataset<br/>(Lab Biomarkers: HbA1c, Glucose)")]:::trainingSub
            T2["Doctor Pipeline Training<br/>(Sklearn Preprocessor + XGBoost)"]:::trainingSub
            A2["Doctor Model Artifacts<br/>(model_pipeline.joblib, sample.joblib)"]:::trainingSub
            D2 --> T2 --> A2
        end
    end
    class OfflineTraining training;
    class PipelinePatient trainingSub;
    class PipelineDoctor trainingSub;

    %% Feeding Trained Artifacts into Backend
    A1 -.->|"Loads Pipeline Artifacts"| B1
    A2 -.->|"Loads Pipeline Artifacts"| B2
```

<p align="center"><b>Fig 3.1: System Architecture Overview</b></p>

---

### Alternative Top-to-Bottom Layout (Vertical / Academic Document Format)

For narrow paper columns or IEEE/ACM formatted documents, the following vertical (`TB`) layout is also available:

```mermaid
flowchart TB
    %% STYLING
    classDef client fill:#EFF6FF,stroke:#2563EB,stroke-width:2px,color:#1E40AF;
    classDef api fill:#FAF5FF,stroke:#7C3AED,stroke-width:1.5px,color:#5B21B6;
    classDef server fill:#FFFBEB,stroke:#D97706,stroke-width:2px,color:#92400E;
    classDef train fill:#F0FDF4,stroke:#16A34A,stroke-width:2px,color:#166534;

    subgraph CLIENT["1. Presentation Layer (Next.js Frontend)"]
        direction LR
        C1["Role Selection<br/>(Doctor / Patient)"]
        C2["Patient Lifestyle Form"]
        C3["Doctor Clinical Form"]
        C4["Diagnostic Result Views<br/>& XAI Visualizations"]
    end
    class CLIENT client;

    CLIENT -->|"HTTP POST /patient/predict<br/>HTTP POST /doctor/predict"| API_REQ["REST API Requests (JSON Payloads)"]:::api
    API_RES["JSON Responses (Predictions, SHAP plots, LIME rules)"]:::api -->|"Render Dynamic Results"| CLIENT

    subgraph BACKEND["2. Inference Layer (Python ML Backend)"]
        API_REQ --> B_VAL["Validation and Scaling<br/>(Pydantic, ColumnTransformer, MinMaxScaler)"]
        B_VAL --> B_CLF["Inference Classifier<br/>(Dual XGBoost Models)"]
        B_CLF --> B_RISK["Risk Tier Engine<br/>(Low / Moderate / High Stratification)"]
        B_CLF --> B_SHAP["SHAP Module<br/>(TreeExplainer, Waterfall Generation)"]
        B_CLF --> B_LIME["LIME Module<br/>(Surrogate Rules with Quartiles)"]
        
        B_RISK --> API_RES
        B_SHAP --> API_RES
        B_LIME --> API_RES
    end
    class BACKEND server;

    subgraph TRAINING["3. Model Training Layer (Offline Data Pipelines)"]
        direction LR
        subgraph P1["Patient Workflow"]
            DS1[("BRFSS 2015 CDC Survey Data")] --> TR1["Feature Engineering & XGBoost"] --> ART1["Patient Model Artifacts<br/>(xgb_final.json)"]
        end
        subgraph P2["Doctor Workflow"]
            DS2[("Kaggle Clinical Biomarkers")] --> TR2["StandardScaler + OneHot + XGBoost"] --> ART2["Doctor Model Artifacts<br/>(model_pipeline.joblib)"]
        end
    end
    class TRAINING train;

    ART1 -.->|"Loaded at Startup"| B_CLF
    ART2 -.->|"Loaded at Startup"| B_CLF
```

<p align="center"><b>Fig 3.1: System Architecture Overview (Vertical Layout)</b></p>

---

### Detailed Specification of Diagram Components

| Block Component | Role in Med7 Platform | Implementation Files |
| :--- | :--- | :--- |
| **Next.js Frontend (Left)** | User interface providing role switching, dynamic forms, validation, and explainability visualizations. | `app/(app)/prediction/page.tsx`, `components/layout/app-shell.tsx`, `hooks/use-auth.ts` |
| **REST API & JSON (Middle)** | Asynchronous HTTP communication between client browser and FastAPI backend. | `http://127.0.0.1:8000/patient/predict`, `http://127.0.0.1:8000/doctor/predict` |
| **Python ML Backend (Right)** | Preprocesses input data, executes XGBoost predictions, evaluates risk tiers, and invokes SHAP/LIME explainers. | `backend/main.py`, `backend/schemas.py`, `backend/patient_model/diabetes_pipeline.py`, `backend/doctor_model/predictor.py` |
| **Kaggle Pipeline (Bottom)** | Trains the Doctor Clinical CDSS model on laboratory biomarkers (glucose, HbA1c, BMI). | `backend/doctor_model/train.py`, `backend/doctor_model/artifacts/` |
| **BRFSS 2015 Pipeline (Bottom)** | Trains the Patient Self-Assessment model on epidemiological survey responses. | `backend/patient_model/model/`, `backend/patient_model/diabetes_pipeline.py` |

---

## Fig 3.2: System Workflow Diagram (Mermaid Code)

```mermaid
flowchart TD
    %% STYLING
    classDef startNode fill:#F8FAFC,stroke:#0F172A,stroke-width:2px,color:#0F172A,font-weight:bold;
    classDef patientNode fill:#E0F2FE,stroke:#0284C7,stroke-width:1.5px,color:#0369A1;
    classDef doctorNode fill:#FEF3C7,stroke:#D97706,stroke-width:1.5px,color:#B45309;
    classDef endNode fill:#DCFCE7,stroke:#16A34A,stroke-width:2px,color:#15803D,font-weight:bold;

    START(["User Access & Role Selection<br/>(Doctor / Patient)"]):::startNode

    START -->|"Patient Persona"| P1["Input Demographics & Lifestyle<br/>(Survey, BMI, BP, Diet)"]:::patientNode
    START -->|"Doctor Persona"| D1["Input Clinical Biomarkers<br/>(HbA1c, Glucose, BP, BMI)"]:::doctorNode

    %% Patient Sub-flow
    subgraph PatientFlow[" Patient Self-Assessment Workflow "]
        direction TB
        P1 --> P2["FastAPI Preprocessing & Scaling<br/>(MinMaxScaler & BRFSS Encoding)"]:::patientNode
        P2 --> P3["XGBoost Lifestyle Model Inference<br/>(Risk Probability Calculation)"]:::patientNode
        P3 --> P4["SHAP Waterfall Plot &<br/>Impact Score Generation"]:::patientNode
        P4 --> P5["Risk Stratification<br/>(Low, Moderate, High Tiers)"]:::patientNode
        P5 --> P6["Personalized Lifestyle &<br/>Nutrition Guidance"]:::patientNode
    end

    %% Doctor Sub-flow
    subgraph DoctorFlow[" Doctor Clinical CDSS Workflow "]
        direction TB
        D1 --> D2["ColumnTransformer<br/>(StandardScaler & OneHotEncoder)"]:::doctorNode
        D2 --> D3["XGBoost Clinical CDSS<br/>Model Inference"]:::doctorNode
        D3 --> D4["Dual XAI Engine:<br/>LIME Decision Rules + SHAP Drivers"]:::doctorNode
        D4 --> D5["Diagnostic Outcome &<br/>Confidence Score"]:::doctorNode
        D5 --> D6["Physician Review & Clinical<br/>Precaution Recording"]:::doctorNode
    end

    %% Convergence
    P6 --> FINISH[("SQLite Database Persistence &<br/>Interactive Clinical Dashboard")]:::endNode
    D6 --> FINISH

    class PatientFlow patientNode;
    class DoctorFlow doctorNode;
```

<p align="center"><b>Fig 3.2: System Workflow Diagram</b></p>

