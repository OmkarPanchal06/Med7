export type RiskLevel = 'Low' | 'Medium' | 'High';
export type PredictionLabel = 'Diabetic' | 'Non-Diabetic';
export type ModelType = 'patient' | 'doctor';

// ──────────────────────────────────────────────
//  Patient Model  (self-reported inputs)
// ──────────────────────────────────────────────

export interface PatientSelfInput {
  patient_name: string;
  patient_id: string;
  age_years: number;
  sex: number;              // 0 = female, 1 = male
  height_cm: number;
  weight_kg: number;
  HighBP: number;
  HighChol: number;
  Smoker: number;
  Stroke: number;
  HeartDiseaseorAttack: number;
  PhysActivity: number;
  Fruits: number;
  Veggies: number;
  HvyAlcoholConsump: number;
  AnyHealthcare: number;
}

export interface PatientFactor {
  name: string;
  value: string;
  impact: number;
  direction: string;        // "raises" | "lowers"
}

export interface PatientRecommendation {
  factor: string;
  title: string;
  diet: string | null;
  exercise: string | null;
  score_after: number;
}

export interface PatientPredictionResult {
  risk_score: number;
  tier: string;             // LOW | MODERATE | HIGH
  notes: string[];
  factors: PatientFactor[];
  recommendations: PatientRecommendation[];
  report_markdown: string;
  shap_plot_png_base64: string | null;
  disclaimer: string;
}


// ──────────────────────────────────────────────
//  Doctor Model  (clinical lab inputs)
// ──────────────────────────────────────────────

export interface DoctorClinicalInput {
  patient_name: string;
  patient_id: string;
  gender: string;            // "Male" | "Female"
  age: number;
  hypertension: number;
  heart_disease: number;
  smoking_history: string;   // "never" | "former" | "current" | etc.
  bmi: number;
  HbA1c_level: number;
  blood_glucose_level: number;
}

export interface LimeRule {
  rule: string;
  weight: number;
  clinical_impact: string;
}

export interface ShapDriver {
  feature: string;
  shap_value: number;
  clinical_impact: string;
}

export interface DoctorPredictionResult {
  prediction: number;        // 0 or 1
  diagnosis: string;
  confidence_score: number;
  probabilities: {
    healthy: number;
    diabetic: number;
  };
  lime_explanation_rules: LimeRule[];
  shap_top_drivers: ShapDriver[];
}


// ──────────────────────────────────────────────
//  Shared / legacy types
// ──────────────────────────────────────────────

export interface PatientInput {
  patient_name?: string;
  patient_id?: string;
  gender?: string;
  age: number;
  hypertension?: number;
  heart_disease?: number;
  smoking_history?: string;
  bmi: number;
  HbA1c_level?: number;
  blood_glucose_level?: number;
  // Legacy simulation fields
  pregnancies?: number;
  glucose?: number;
  bloodPressure?: number;
  skinThickness?: number;
  insulin?: number;
  diabetesPedigreeFunction?: number;
}

export interface Patient extends PatientInput {
  id: string;
  name: string;
  prediction: PredictionLabel;
  riskScore: number;
  riskLevel: RiskLevel;
  modelConfidence: number;
  date: string;
}

export interface LegacyPredictionResult {
  prediction: string;
  riskScore: number;
  riskLevel: RiskLevel;
  modelConfidence: number;
  explanation: string;
  shapValues: ShapFeature[];
  limeFeatures: LimeFeature[];
}

/** Union type for results coming from either model or stored */
export type PredictionResult = PatientPredictionResult | DoctorPredictionResult | LegacyPredictionResult;

export type UserRole = 'doctor' | 'patient';

export interface UserProfile {
  name: string;
  role: string;
  email: string;
  department: string;
  userType: UserRole;
}

export interface DashboardStat {
  label: string;
  value: number;
  change: string;
  trend: 'up' | 'down' | 'neutral';
}


// ──────────────────────────────────────────────
//  Demo / XAI visualization types
// ──────────────────────────────────────────────

/** SHAP feature for demo charts on the Explainable AI page */
export interface ShapFeature {
  feature: string;
  value: number;
  description: string;
}

/** LIME feature for demo charts on the Explainable AI page */
export interface LimeFeature {
  feature: string;
  condition: string;
  contribution: 'Strong Positive' | 'Positive' | 'Moderate Positive' | 'Slight Positive' | 'Minor' | 'Negative';
  weight: number;
}

/** Backward-compat alias used by legacy components */
export interface VisitReport {
  patient_id: string;
  visit_id: number;
  prediction: number;
  probability: number;
  threshold_used?: number;
  clinical_narrative?: string[];
  clinical_flags?: Record<string, string>;
  doctor_view_top_factors?: { feature: string; impact: number }[];
  lime_cross_check?: { condition: string; impact: number }[];
  explanation_agreement?: {
    shap_top_features: string[];
    lime_mentioned_features: string[];
    overlap: string[];
    agreement_ratio: number;
  };
  patient_explanation?: string[];
  recommendations?: { target_feature: string; severity: string; recommendation: string; source: string }[];
  temporal_comparison?: {
    has_previous: boolean;
    previous_visit_timestamp: string | null;
    probability_delta: number | null;
    direction: 'increased' | 'decreased' | 'stable' | null;
    most_changed_factors: { feature: string; shap_delta: number }[] | null;
  };
}

/** Recommendation type for UI and legacy components */
export interface Recommendation {
  title: string;
  description: string;
  icon: string;
  target_feature?: string;
  severity?: string;
  recommendation?: string;
  source?: string;
}
