# Med7 – Explainable AI-Based Dual-Pathway Diabetes Prediction Platform
## Complete Architectural Specification & Codebase Documentation

---

## 📑 Table of Contents
1. [Executive Summary & Purpose](#1-executive-summary--purpose)
2. [Dual-Pathway Architecture Overview](#2-dual-pathway-architecture-overview)
3. [System Architecture & Data Flow](#3-system-architecture--data-flow)
4. [Machine Learning & Explainable AI (XAI) Engine](#4-machine-learning--explainable-ai-xai-engine)
   - [4.1 Patient Self-Assessment Model (Lifestyle / Survey)](#41-patient-self-assessment-model-lifestyle--survey)
   - [4.2 Doctor Clinical CDSS Model (Biomarkers & Lab Work)](#42-doctor-clinical-cdss-model-biomarkers--lab-work)
   - [4.3 Explainability Framework: SHAP & LIME](#43-explainability-framework-shap--lime)
5. [Backend Architecture & API Reference (`backend/`)](#5-backend-architecture--api-reference-backend)
   - [5.1 Backend File Structure](#51-backend-file-structure)
   - [5.2 Database Layer (`database.py`)](#52-database-layer-databasepy)
   - [5.3 Schema Layer (`schemas.py`)](#53-schema-layer-schemaspy)
   - [5.4 REST API Endpoints (`main.py`)](#54-rest-api-endpoints-mainpy)
6. [Frontend Architecture & UI Structure (`app/`, `components/`, `hooks/`, `lib/`)](#6-frontend-architecture--ui-structure-frontend)
   - [6.1 Technology Stack](#61-technology-stack)
   - [6.2 Directory Structure](#62-directory-structure)
   - [6.3 Pages & Routing](#63-pages--routing)
   - [6.4 Key UI Components & Shared Layouts](#64-key-ui-components--shared-layouts)
   - [6.5 State Management & Custom Hooks](#65-state-management--custom-hooks)
   - [6.6 Types & Client Data Layer](#66-types--client-data-layer)
7. [Authentication & Role-Based Access Control (RBAC)](#7-authentication--role-based-access-control-rbac)
8. [Setup, Execution & Environment Configuration](#8-setup-execution--environment-configuration)
9. [Developer Guide & Common Troubleshooting](#9-developer-guide--common-troubleshooting)

---

## 1. Executive Summary & Purpose

**Med7** is an enterprise-grade, clinical-grade medical decision support system designed to predict and prevent Type 2 diabetes. Unlike conventional "black-box" machine learning healthcare applications, Med7 is built from the ground up around **Explainable Artificial Intelligence (XAI)**.

### Core Objectives:
- **Democratize Early Detection**: Provide an intuitive, non-invasive assessment tool that patients can complete using basic lifestyle and biometric information without laboratory visits.
- **Support Clinical Decisions (CDSS)**: Empower physicians and endocrinologists with high-precision predictive models powered by laboratory biomarkers (HbA1c, fasting glucose, BMI).
- **Deliver Interpretable Reasoning**: Every single prediction is accompanied by quantitative feature contribution breakdowns using **SHAP (SHapley Additive exPlanations)** and **LIME (Local Interpretable Model-agnostic Explanations)**.
- **Provide Actionable Interventions**: Translate statistical risk into personalized lifestyle, nutritional, and physical activity guidelines.

---

## 2. Dual-Pathway Architecture Overview

Med7 recognizes that patients and clinicians have vastly different data access, medical literacy, and diagnostic needs. Therefore, the system is separated into two complementary pathways:

```
                          ┌───────────────────────────┐
                          │   Med7 Platform Entry     │
                          └─────────────┬─────────────┘
                                        │
                 ┌──────────────────────┴──────────────────────┐
                 ▼                                             ▼
  ┌───────────────────────────────┐             ┌───────────────────────────────┐
  │     PATIENT ASSESSMENT        │             │    DOCTOR CLINICAL CDSS       │
  ├───────────────────────────────┤             ├───────────────────────────────┤
  │ Target: Self-reported triage  │             │ Target: Confirmatory CDSS     │
  │ Data: Lifestyle / Survey      │             │ Data: Clinical Lab Biomarkers │
  │ Inputs: Age, BMI, Diet, BP,   │             │ Inputs: HbA1c, Blood Glucose, │
  │   Smoking, Physical Activity  │             │   BMI, Hypertension, Age, etc.│
  │ Model: XGBoost + Scaler       │             │ Model: Scikit-learn + XGBoost │
  │ XAI: SHAP Waterfall + Impact  │             │ XAI: LIME Rules + SHAP Drivers│
  │ Outcome: Risk Tier + Advice   │             │ Outcome: Diagnosis + CDSS Recs│
  └───────────────────────────────┘             └───────────────────────────────┘
```

---

## 3. System Architecture & Data Flow

Med7 employs a modern decoupled architecture consisting of a **Next.js 13 App Router** single-page frontend and a high-performance **Python FastAPI** backend serving machine learning pipelines.

### Fig 3.1: System Architecture Overview
*(Source file provided in [Diagram_Sources.md](./Diagram_Sources.md))*

```mermaid
graph LR
    %% STYLES
    classDef frontend fill:#E0F2FE,stroke:#0284C7,stroke-width:2px,color:#0369A1,font-weight:bold;
    classDef frontendSub fill:#F0F9FF,stroke:#38BDF8,stroke-width:1px,color:#0C4A6E;
    classDef backend fill:#FEF3C7,stroke:#D97706,stroke-width:2px,color:#B45309,font-weight:bold;
    classDef backendSub fill:#FFFBEB,stroke:#FBBF24,stroke-width:1px,color:#78350F;
    classDef training fill:#DCFCE7,stroke:#16A34A,stroke-width:2px,color:#15803D,font-weight:bold;
    classDef trainingSub fill:#F0FDF4,stroke:#4ADE80,stroke-width:1px,color:#14532D;

    %% LEFT BLOCK: Next.js Frontend
    subgraph Frontend[" Next.js Frontend "]
        direction TB
        F1["Role Selection<br/>(Doctor / Patient RBAC)"]:::frontendSub
        F2["Patient Form<br/>(Lifestyle & Survey Inputs)"]:::frontendSub
        F3["Doctor Form<br/>(Clinical Biomarkers & Lab Work)"]:::frontendSub
        F4["Result Views<br/>(Gauges, Visualizations, Advice)"]:::frontendSub
        F1 --> F2
        F1 --> F3
        F2 -.-> F4
        F3 -.-> F4
    end
    class Frontend frontend;

    %% RIGHT BLOCK: Python ML Backend
    subgraph Backend[" Python ML Backend (FastAPI) "]
        direction TB
        B1["Validation and Scaling<br/>(Pydantic, ColumnTransformer, MinMaxScaler)"]:::backendSub
        B2["Classifier<br/>(Dual XGBoost Pipelines)"]:::backendSub
        B3["Risk Tier Engine<br/>(Low, Moderate, High Tiers)"]:::backendSub
        subgraph XAI[" Explainability Modules (XAI) "]
            B4["SHAP Module<br/>(TreeExplainer, Waterfall Plot)"]:::backendSub
            B5["LIME Module<br/>(TabularExplainer, Decision Rules)"]:::backendSub
        end
        B1 --> B2
        B2 --> B3
        B2 --> B4
        B2 --> B5
    end
    class Backend backend;
    class XAI backendSub;

    %% MIDDLE ARROWS: REST API Communication
    Frontend ==>|" REST API Requests (HTTP POST/GET) <br/> (Patient / Doctor JSON Payloads) "| Backend
    Backend ==>|" JSON Responses <br/> (Predictions, SHAP Data, LIME Rules) "| Frontend

    %% BOTTOM BLOCKS: Model Training & Data Pipelines
    subgraph OfflineTraining[" Model Training & Offline Pipelines "]
        direction LR
        subgraph PipelinePatient[" Patient Workflow Pipeline "]
            D1[("BRFSS 2015 Dataset<br/>(CDC Lifestyle Survey)")]:::trainingSub
            T1["Patient Preprocessing<br/>& Model Training"]:::trainingSub
            A1["Patient Model Artifacts<br/>(xgb_final.json, minmax_scaler.pkl)"]:::trainingSub
            D1 --> T1 --> A1
        end
        subgraph PipelineDoctor[" Doctor Workflow Pipeline "]
            D2[("Kaggle Clinical Dataset<br/>(Biomarkers: HbA1c, Glucose)")]:::trainingSub
            T2["Doctor Pipeline Training<br/>(ColumnTransformer + XGBoost)"]:::trainingSub
            A2["Doctor Model Artifacts<br/>(model_pipeline.joblib, sample.joblib)"]:::trainingSub
            D2 --> T2 --> A2
        end
    end
    class OfflineTraining training;
    class PipelinePatient trainingSub;
    class PipelineDoctor trainingSub;

    %% Model feeding
    A1 -.->|"Loads Artifacts"| B1
    A2 -.->|"Loads Artifacts"| B2
```

<p align="center"><b>Fig 3.1: System Architecture Overview</b></p>

### Complete End-to-End Prediction Lifecycle:
1. **User Input**: Patient or Doctor inputs demographic, lifestyle, or clinical metrics in `app/(app)/prediction/page.tsx`.
2. **Client Validation**: The frontend validates ranges, mandatory fields, and formats.
3. **HTTP Dispatch**: An HTTP POST request is sent to `${API_BASE}/patient/predict` or `${API_BASE}/doctor/predict` accompanied by role headers (`X-User-Role`).
4. **FastAPI Processing**:
   - Request payload is validated using Pydantic (`schemas.py`).
   - Inputs are preprocessed, scaled, and feature-engineered.
   - The respective XGBoost model predicts risk probability and class.
   - SHAP values and/or LIME decision rules are computed.
   - For patient predictions, a base64-encoded SHAP waterfall plot is generated.
   - The result is automatically recorded in the SQLite database (`clinic_records.db`).
5. **Response & Visualization**: Frontend receives structured JSON, updates the local state, mirrors records to `localStorage`, and displays dynamic interactive risk gauges, SHAP waterfall charts, and personalized precautions.

---

## 4. Machine Learning & Explainable AI (XAI) Engine

### 4.1 Patient Self-Assessment Model (Lifestyle / Survey)
Located in: `backend/patient_model/`

#### Key Files:
- `diabetes_pipeline.py`: Main assistant class handling feature transformation, prediction, SHAP waterfall generation, and lifestyle recommendations.
- `model/xgb_final.json`: Serialized XGBoost classification model trained on public health survey data (e.g. BRFSS).
- `model/minmax_scaler.pkl`: Pre-fitted feature scaler.
- `model/feature_names.json`: Ordered list of expected input features.
- `model/pipeline_config.json`: Threshold configurations, risk tiers, and baseline probability intercepts.

#### Input Features & Derived Transformations:
- **Direct Inputs**: `age_years`, `sex` (0=F, 1=M), `height_cm`, `weight_kg`, `HighBP`, `HighChol`, `Smoker`, `Stroke`, `HeartDiseaseorAttack`, `PhysActivity`, `Fruits`, `Veggies`, `HvyAlcoholConsump`, `AnyHealthcare`.
- **Derived Features**:
  - `BMI = weight_kg / (height_cm / 100)^2`
  - `BMI_cat`: Categorized as Underweight (<18.5), Normal (18.5–24.9), Overweight (25–29.9), Obese (30+).
  - `Age Group`: Maps continuous age to 13 discrete epidemiological brackets.
  - Interaction Terms: `Age_BMI` (Age group * BMI), `HighBP_HighChol` (Comorbid vascular risk), `LifestyleScore` (Aggregated dietary, physical activity, and smoking score), `CardioBurden` (Stroke + Heart Disease).

#### Risk Classification Tiers:
- **LOW**: Probability < 0.25 (Encouragement to maintain current baseline habits).
- **MODERATE**: 0.25 ≤ Probability < 0.60 (Targeted lifestyle adjustments: dietary intervention, cardio/strength routines).
- **HIGH**: Probability ≥ 0.60 (Urgent recommendation to see a physician for clinical diagnostic panels like HbA1c).

---

### 4.2 Doctor Clinical CDSS Model (Biomarkers & Lab Work)
Located in: `backend/doctor_model/`

#### Key Files:
- `predictor.py`: `DiabetesCDSSPredictor` class providing real-time inference, feature transformation, LIME rule generation, and SHAP top drivers.
- `train.py`: Training script for re-generating artifacts from medical datasets.
- `artifacts/model_pipeline.joblib`: Complete Scikit-Learn `Pipeline` bundling the preprocessor and classifier.
- `artifacts/training_sample_raw.joblib`: Representative background dataset required for initialization of LIME and SHAP baseline values.

#### Clinical Input Features:
1. `age`: Numeric (years).
2. `gender`: Categorical (`Male`, `Female`).
3. `hypertension`: Binary (0 or 1).
4. `heart_disease`: Binary (0 or 1).
5. `smoking_history`: Categorical (`never`, `former`, `current`, `not current`, `ever`).
6. `bmi`: Numeric ($kg/m^2$).
7. `HbA1c_level`: Numeric (Glycated hemoglobin percentage, e.g. 5.7 to 12.0).
8. `blood_glucose_level`: Numeric (Fasting/random serum glucose in mg/dL).

#### Pipeline Pipeline Architecture:
- **Numerical Pipeline**: `StandardScaler` applied to `['age', 'bmi', 'HbA1c_level', 'blood_glucose_level']`.
- **Categorical Pipeline**: `OneHotEncoder(handle_unknown='ignore')` applied to `['gender', 'smoking_history']`.
- **Binary Pipeline**: `passthrough` for `['hypertension', 'heart_disease']`.
- **Classifier**: `XGBClassifier` optimized with positive class weight balancing to maximize clinical sensitivity (recall).

---

### 4.3 Explainability Framework: SHAP & LIME

A core strength of Med7 is its dual XAI approach:

#### 1. SHAP (SHapley Additive exPlanations)
- **Theoretical Basis**: Rooted in cooperative game theory; assigns each feature an exact fair payout (positive or negative log-odds shift) contributing to the final model prediction.
- **Patient Model SHAP**: Uses `shap.TreeExplainer` on the XGBoost booster. Generates:
  - An absolute impact score for each risk factor.
  - Directional flags: `"raises"` (red/risk-increasing) vs. `"lowers"` (green/protective).
  - A rendered matplotlib waterfall plot encoded directly to Base64 PNG.
- **Doctor Model SHAP**: Ranks top clinical drivers (e.g. `HbA1c_level (+1.82)`, `blood_glucose_level (+0.95)`, `age (+0.31)`).

#### 2. LIME (Local Interpretable Model-agnostic Explanations)
- **Theoretical Basis**: Fits a local sparse linear surrogate model around the patient's specific biomarker coordinates to explain the prediction locally.
- **Configuration in Med7**:
  - `LimeTabularExplainer` initialized with background sample distributions.
  - `discretize_continuous=True` using `quartile` discretization.
  - Translates numeric values into readable clinical rules (e.g. `HbA1c_level > 6.50` with positive weight `0.45`).

---

## 5. Backend Architecture & API Reference (`backend/`)

### 5.1 Backend File Structure
```
backend/
├── clinic_records.db            # SQLite runtime database
├── database.py                  # Database initialization, schemas & CRUD
├── doctor_model/                # Doctor clinical CDSS subsystem
│   ├── artifacts/               # Serialized pipelines & background samples
│   ├── predictor.py             # DiabetesCDSSPredictor class (LIME + SHAP)
│   ├── requirements.txt         # Doctor model specific dependencies
│   └── train.py                 # Pipeline re-training script
├── main.py                      # FastAPI application entrypoint & API routes
├── patient_model/               # Patient self-assessment subsystem
│   ├── api.py                   # Standalone microservice adapter
│   ├── call_example.py          # Quick testing script
│   ├── diabetes_pipeline.py     # DiabetesAssistant class (SHAP + Rules)
│   ├── example_request.json     # Sample payload
│   └── model/                   # XGBoost weights, scaler, configs
├── requirements.txt             # Primary backend dependencies
└── schemas.py                   # Pydantic data schemas
```

---

### 5.2 Database Layer (`database.py`)
Med7 uses SQLite (`clinic_records.db`) for lightweight, zero-configuration local persistence:

#### Database Tables:
1. `patients`:
   - `patient_id` (TEXT PRIMARY KEY)
   - `name` (TEXT)
   - `created_at` (TEXT ISO-8601)
2. `visits`:
   - `visit_id` (INTEGER PRIMARY KEY AUTOINCREMENT)
   - `patient_id` (TEXT, FOREIGN KEY)
   - `timestamp` (TEXT ISO-8601)
   - `input_json` (TEXT - JSON serialized inputs)
   - `prediction` (INTEGER - 0 or 1)
   - `probability` (REAL - 0.0 to 1.0)
   - `report_json` (TEXT - Full JSON analysis & XAI factors)
   - `model_type` (TEXT - `'patient'` or `'doctor'`)
3. `doctor_precautions`:
   - `id` (INTEGER PRIMARY KEY AUTOINCREMENT)
   - `patient_id` (TEXT)
   - `visit_id` (INTEGER)
   - `target_feature` (TEXT)
   - `text` (TEXT - Physician clinical recommendation note)
   - `created_at` (TEXT ISO-8601)

---

### 5.3 Schema Layer (`schemas.py`)
All inputs and outputs are validated strictly via Pydantic:

#### Core Schemas:
- `PatientSelfInput`: Validates age (18–120), height (120–230 cm), weight (25–300 kg), binary lifestyle flags (0 or 1).
- `PatientPredictionResult`: Returns `risk_score`, `tier`, `notes`, `factors`, `recommendations`, `report_markdown`, and `shap_plot_png_base64`.
- `DoctorClinicalInput`: Validates gender, age, hypertension, heart disease, smoking history, BMI (5–100), HbA1c (0–20%), glucose (0–600 mg/dL).
- `DoctorPredictionResult`: Returns binary `prediction`, `diagnosis`, `confidence_score`, `probabilities`, `lime_explanation_rules`, and `shap_top_drivers`.
- `DoctorPrecautionInput`: Allows physicians to attach clinical notes to specific visits.

---

### 5.4 REST API Endpoints (`main.py`)

#### 1. `POST /patient/predict`
- **Description**: Runs lifestyle-based assessment for patients.
- **Query Parameters**: `include_plot` (bool, default `True`) - Whether to render and return Base64 SHAP plot.
- **Request Body**: `PatientSelfInput`
- **Response**: `PatientPredictionResult`
- **Side Effect**: Automatically creates or updates the patient record and saves a visit entry in `clinic_records.db`.

#### 2. `POST /doctor/predict`
- **Description**: Runs clinical biomarker CDSS for physicians with LIME rules and SHAP top drivers.
- **Request Body**: `DoctorClinicalInput`
- **Response**: `DoctorPredictionResult`
- **Side Effect**: Saves visit record in `clinic_records.db`.

#### 3. `GET /patients/{patient_id}/history`
- **Description**: Retrieves all past visits, timestamps, predictions, and model types for a given patient.
- **Response**: `{"patient_id": str, "visits": [...]}`

#### 4. `GET /patients/{patient_id}/visits/{visit_id}`
- **Description**: Retrieves full diagnostic and XAI report for a specific visit, including attached doctor precautions.

#### 5. `POST /patients/{patient_id}/precautions`
- **Description**: Adds a clinical note/precaution from a doctor to a patient's visit.
- **Request Body**: `DoctorPrecautionInput` (`visit_id`, `target_feature`, `text`).

#### 6. `GET /health`
- **Description**: Health check endpoint returning `{"status": "ok"}`.

---

## 6. Frontend Architecture & UI Structure

### 6.1 Technology Stack
- **Framework**: Next.js 13.5.1 (App Router, Client Components where interactivity is needed)
- **Language**: TypeScript 5.2
- **Styling**: Vanilla Tailwind CSS 3.3 with `@tailwindcss/animate`
- **Component Primitives**: Radix UI (Dialog, DropdownMenu, Tabs, Select, Tooltip, Progress, Popover, etc.)
- **Icons**: Lucide React
- **Charting**: Recharts 2.12
- **Notifications**: Sonner & Custom Toast Hooks

---

### 6.2 Directory Structure
```
project/
├── app/
│   ├── (app)/                   # Authenticated Application Shell
│   │   ├── about/               # About page (Model specs, clinical validation)
│   │   ├── dashboard/           # Doctor Clinical Analytics Dashboard
│   │   ├── explainable-ai/      # Interactive XAI Visualizer (SHAP & LIME)
│   │   ├── layout.tsx           # Sub-layout wrapping AppShell
│   │   ├── patient-dashboard/   # Patient Health & Progress Dashboard
│   │   ├── patients/            # Patient Registry & Medical Records
│   │   ├── prediction/          # Dual-Mode Risk Assessment Portal
│   │   ├── profile/             # User Profile & Role Switcher
│   │   └── recommendations/     # Clinical & Lifestyle Interventions
│   ├── (auth)/ or login/        # Authentication pages
│   │   ├── login/page.tsx       # Login with demo accounts (Doctor / Patient)
│   │   └── register/page.tsx    # Register new account with role selection
│   ├── globals.css              # Design tokens, variables & typography
│   ├── layout.tsx               # Root HTML layout with providers
│   └── page.tsx                 # Public Landing Page with interactive preview
├── components/
│   ├── layout/                  # Navigation & Frame components
│   │   ├── app-shell.tsx        # Shell wrapping Sidebar + Topbar + Content
│   │   ├── page-header.tsx      # Standardized page title & breadcrumbs
│   │   ├── sidebar.tsx          # Dynamic role-filtered navigation
│   │   └── topbar.tsx           # Search, notifications, profile menu
│   ├── shared/                  # Reusable UI elements
│   │   ├── circular-progress.tsx# Custom SVG circular risk gauge
│   │   └── risk-badge.tsx       # Color-coded risk tier badges
│   └── ui/                      # 30+ Radix UI-styled atomic components
├── hooks/
│   ├── use-auth.ts              # Session, RBAC, demo users, login/logout
│   ├── use-predictions.ts       # History management, persistence & sync
│   └── use-toast.ts             # Toast dispatching hook
└── lib/
    ├── data/                    # Static clinical baselines & mock datasets
    ├── supabaseClient.ts        # Supabase client integration
    ├── types.ts                 # Central domain TypeScript interfaces
    └── utils.ts                 # Classname merge utility (clsx + twMerge)
```

---

### 6.3 Pages & Routing

#### 1. Public Landing Page (`app/page.tsx`)
- High-converting modern medical landing page.
- Features: Hero section with CTA, platform highlights, clinical statistics, interactive dual-pathway feature showcase, architecture overview, and FAQ.

#### 2. Risk Assessment Portal (`app/(app)/prediction/page.tsx`)
The centerpiece of the application. Includes:
- **Tabbed Interface**: Instantly switch between "Patient Self-Assessment" and "Doctor Clinical CDSS" tabs (or auto-locked depending on active role).
- **Patient Form**: Collects lifestyle habits, automatically computes BMI, validates ranges.
- **Doctor Form**: Collects laboratory biomarkers (HbA1c, glucose, blood pressure, BMI).
- **Interactive Multi-Step Loading**: Step-by-step progress feedback while computing predictions and SHAP plots.
- **Results Display**:
  - Probability gauges with risk tier badges.
  - SHAP Waterfall Plot display (or interactive factor impact bars).
  - LIME rule breakdown cards explaining which biomarker thresholds drove the diagnostic decision.
  - Personalized action recommendations.

#### 3. Doctor Clinical Dashboard (`app/(app)/dashboard/page.tsx`)
- Designed specifically for medical staff.
- Metrics cards: Total Patients Screened, High-Risk Cases, Average Diagnostic Confidence, Intervention Rate.
- Visual charts: Patient risk breakdown, clinical trends over time, recent patient visit queue with quick-action links.

#### 4. Patient Health Dashboard (`app/(app)/patient-dashboard/page.tsx`)
- Designed for patient clarity without medical jargon.
- Highlights current risk status, recent change in risk score, recommended lifestyle goals (nutrition, activity, sleep), and appointment reminders.

#### 5. Explainable AI Explorer (`app/(app)/explainable-ai/page.tsx`)
- Dedicated educational and interactive tool demonstrating how SHAP and LIME work.
- Allows clinicians to explore global feature importance, compare local vs. global explanations, and understand feature weights.

#### 6. Patient Registry (`app/(app)/patients/page.tsx`)
- Searchable, filterable patient table.
- Filter by risk level (High, Medium, Low) and diagnosis.
- Click any patient to view visit logs, past biomarker trends, and physician notes.

#### 7. Clinical Recommendations (`app/(app)/recommendations/page.tsx`)
- Categorized action plans:
  - Nutritional guidelines (Glycemic index management, sodium restriction, Mediterranean diet).
  - Physical exercise protocols (Aerobic targets, resistance training safety).
  - Pharmacological & clinical monitoring advice for physicians.

---

### 6.4 Key UI Components & Shared Layouts

- **`AppShell` (`components/layout/app-shell.tsx`)**: Wraps all authenticated pages. Manages mobile responsiveness, sidebar collapse state, and topbar integration.
- **`Sidebar` (`components/layout/sidebar.tsx`)**: Intelligently renders navigation items based on the user's role:
  - Doctors see: Clinical Dashboard, Assessments, Patient Directory, Explainable AI, Recommendations.
  - Patients see: My Health Dashboard, Self-Assessment, My Recommendations, About.
- **`CircularProgress` (`components/shared/circular-progress.tsx`)**: Animated SVG progress ring showing percentage risk with smooth color transitions (Green $\to$ Yellow $\to$ Red).
- **`RiskBadge` (`components/shared/risk-badge.tsx`)**: Standardized badge component applying semantic colors and icons based on the risk level (`Low`, `Medium`, `High`, `Diabetic`, `Non-Diabetic`).

---

### 6.5 State Management & Custom Hooks

- **`useAuth` (`hooks/use-auth.ts`)**:
  - Stores current session in `localStorage` under `med7_auth_session`.
  - Provides pre-configured accounts for instant zero-friction testing.
  - Handles user registration, profile updates, and active role switching (`doctor` vs. `patient`).
- **`usePredictions` (`hooks/use-predictions.ts`)**:
  - Manages historical predictions in `localStorage` under `med7_predictions`.
  - Normalizes results between the Patient and Doctor models.
  - Automatically correlates visits with patient IDs.
- **`useToast` (`hooks/use-toast.ts`)**:
  - Provides lightweight notification popups for saved records, validation alerts, and system notices.

---

## 7. Authentication & Role-Based Access Control (RBAC)

Med7 implements explicit Role-Based Access Control to maintain patient privacy and clinical rigor:

| Feature / Page | Doctor Role | Patient Role |
| :--- | :---: | :---: |
| **Public Landing Page** (`/`) |  |  |
| **Doctor Clinical Dashboard** (`/dashboard`) |  Full Access |  Redirected to Patient Dashboard |
| **Patient Health Dashboard** (`/patient-dashboard`) |  Accessible |  Primary View |
| **Patient Self-Assessment Form** (`/prediction`) |  Accessible |  Primary View |
| **Doctor CDSS Lab Assessment Form** (`/prediction`) |  Full Access | 🔒 Locked (Requires Doctor Privileges) |
| **Patient Directory & Full History** (`/patients`) |  Full Access | 🔒 Hidden |
| **Explainable AI Deep-Dive** (`/explainable-ai`) |  Full Access |  Read-Only Educational |
| **Clinical Precautions Input** |  Can write & save | 🔒 Read-only |

### Built-in Test Credentials:

| Role | Email | Password | Access Scope |
| :--- | :--- | :--- | :--- |
| **Doctor** | `doctor@med7.com` | `doctor123` | Full clinical access, CDSS, patient registry |
| **Patient** | `patient@med7.com` | `patient123` | Personal dashboard, lifestyle assessment |

---

## 8. Setup, Execution & Environment Configuration

### Prerequisites
- **Node.js**: v18.0.0 or higher (v20+ recommended)
- **Python**: v3.10 or v3.11 with pip

---

### Backend Setup & Execution

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. (Recommended) Create and activate a Python virtual environment:
   ```powershell
   python -m venv .venv
   .venv\Scripts\Activate.ps1
   ```
3. Install backend dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Start the FastAPI server:
   ```bash
   python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
   ```
   - Server will be live at: `http://127.0.0.1:8000`
   - Interactive Swagger API Documentation: `http://127.0.0.1:8000/docs`

---

### Frontend Setup & Execution

1. In the project root directory, install dependencies:
   ```bash
   npm install
   ```
2. (Optional) Configure environment variables in `.env.local`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```
   *(If not set, it defaults automatically to `http://localhost:8000`)*
3. Run the Next.js development server:
   ```bash
   npm run dev
   ```
   - Frontend will be live at: `http://localhost:3000`

---

## 9. Developer Guide & Common Troubleshooting

### 1. Matplotlib Thread-Safety in FastAPI
**Issue**: When generating SHAP waterfall plots concurrently, Matplotlib can raise GUI or thread collision errors.  
**Solution**: Med7 uses `matplotlib.use("Agg")` at the very top of `backend/main.py` and protects every figure generation with a Python `threading.Lock()` (`_plt_lock`).

### 2. Port Conflicts
- If port `8000` is already in use by another service:
  ```bash
  python -m uvicorn main:app --port 8001
  ```
  Then set `NEXT_PUBLIC_API_URL=http://localhost:8001` in your frontend `.env.local`.
- If port `3000` is in use, Next.js will automatically suggest `http://localhost:3001`.

### 3. Missing Scikit-Learn / XGBoost Symbols
- If you retrain models, ensure your runtime matches `scikit-learn==1.6.1` and `xgboost>=2.0.0` to prevent unpickling discrepancies.

### 4. Database Reset
- The SQLite database is stored at `backend/clinic_records.db`. To reset all patient visit records to a clean slate, delete this file and restart the backend server; `database.py:init_db()` will automatically re-create the tables.

---

*Med7 – Engineered for clinical transparency, diagnostic excellence, and actionable patient empowerment.*
