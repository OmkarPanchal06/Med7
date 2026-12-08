import type {
  PatientInput,
  PredictionResult,
  RiskLevel,
  ShapFeature,
  LimeFeature,
} from '@/lib/types';

/**
 * Simulates an AI diabetes prediction using a weighted scoring system.
 * This is NOT a real ML model — it uses predefined clinical heuristics to
 * produce a realistic, consistent risk score and explanation.
 *
 * To connect a real ML model later, replace the body of this function with
 * an API call to your backend (e.g. POST /api/predict) and map the response
 * to the same PredictionResult interface. The UI will not need to change.
 */
export function calculateDiabetesRisk(input: PatientInput): PredictionResult {
  let score = 0;
  const glucose = input.blood_glucose_level ?? input.glucose ?? 100;
  const bmi = input.bmi ?? 24;
  const age = input.age ?? 40;
  const dpf = input.diabetesPedigreeFunction ?? 0.3;
  const bp = input.bloodPressure ?? 80;
  const insulin = input.insulin ?? 80;
  const pregnancies = input.pregnancies ?? 0;
  const skinThickness = input.skinThickness ?? 20;

  // --- Glucose: strongest contributor (0–40 points) ---
  if (glucose >= 180) score += 40;
  else if (glucose >= 140) score += 30;
  else if (glucose >= 120) score += 18;
  else if (glucose >= 100) score += 8;
  else score += 2;

  // --- BMI (0–20 points) ---
  if (bmi >= 35) score += 20;
  else if (bmi >= 30) score += 15;
  else if (bmi >= 27) score += 10;
  else if (bmi >= 25) score += 5;
  else score += 0;

  // --- Age (0–15 points) ---
  if (age >= 55) score += 15;
  else if (age >= 45) score += 12;
  else if (age >= 35) score += 7;
  else if (age >= 25) score += 3;
  else score += 0;

  // --- Diabetes Pedigree Function (0–12 points) ---
  if (dpf >= 0.8) score += 12;
  else if (dpf >= 0.5) score += 8;
  else if (dpf >= 0.3) score += 4;
  else score += 1;

  // --- Blood Pressure (0–8 points) ---
  if (bp >= 90) score += 8;
  else if (bp >= 80) score += 5;
  else if (bp >= 70) score += 2;
  else score += 0;

  // --- Insulin (0–5 points) ---
  if (insulin >= 200) score += 5;
  else if (insulin >= 120) score += 3;
  else if (insulin >= 80) score += 1;
  else score += 0;

  // Clamp to 0–100
  score = Math.min(100, Math.max(0, score));

  const riskScore = Math.round(score);
  const prediction = riskScore >= 50 ? 'Diabetic' : 'Non-Diabetic';
  const riskLevel: RiskLevel =
    riskScore >= 70 ? 'High' : riskScore >= 40 ? 'Medium' : 'Low';

  // Simulated model confidence between 85% and 96%
  const modelConfidence = parseFloat(
    (85 + Math.random() * 11).toFixed(1)
  );

  // Build SHAP-like feature contributions proportional to each factor's impact
  const shapValues: ShapFeature[] = [
    { feature: 'Glucose', value: roundDec(glucoseShap(glucose)), description: 'Strongest contributor to increased diabetes risk.' },
    { feature: 'BMI', value: roundDec(bmiShap(bmi)), description: 'Indicates increased metabolic risk.' },
    { feature: 'Age', value: roundDec(ageShap(age)), description: 'Higher age contributed moderately to the prediction.' },
    { feature: 'Diabetes Pedigree Function', value: roundDec(dpfShap(dpf)), description: 'Family history contributed to increased risk.' },
    { feature: 'Blood Pressure', value: roundDec(bpShap(bp)), description: 'Elevated blood pressure added minor risk.' },
    { feature: 'Insulin', value: roundDec(insulinShap(insulin)), description: 'Insulin level had a small positive contribution.' },
    { feature: 'Pregnancies', value: roundDec(pregShap(pregnancies)), description: 'Number of pregnancies had minimal impact.' },
    { feature: 'Skin Thickness', value: roundDec(skinShap(skinThickness)), description: 'Skin thickness had negligible contribution.' },
  ];

  // Build LIME-like feature contributions
  const limeFeatures: LimeFeature[] = [
    {
      feature: 'Glucose',
      condition: glucose > 140 ? 'Glucose > 140' : 'Glucose ≤ 140',
      contribution: glucose > 140 ? 'Strong Positive' : glucose > 120 ? 'Moderate Positive' : 'Negative',
      weight: roundDec(glucoseShap(glucose)),
    },
    {
      feature: 'BMI',
      condition: bmi > 30 ? 'BMI > 30' : 'BMI ≤ 30',
      contribution: bmi > 30 ? 'Positive' : bmi > 25 ? 'Slight Positive' : 'Negative',
      weight: roundDec(bmiShap(bmi)),
    },
    {
      feature: 'Age',
      condition: age > 45 ? 'Age > 45' : 'Age ≤ 45',
      contribution: age > 45 ? 'Moderate Positive' : age > 35 ? 'Slight Positive' : 'Minor',
      weight: roundDec(ageShap(age)),
    },
    {
      feature: 'Blood Pressure',
      condition: bp > 80 ? 'BP > 80' : 'BP ≤ 80',
      contribution: bp > 80 ? 'Slight Positive' : 'Minor',
      weight: roundDec(bpShap(bp)),
    },
    {
      feature: 'Insulin',
      condition: insulin > 120 ? 'Insulin > 120' : 'Insulin ≤ 120',
      contribution: insulin > 120 ? 'Minor' : 'Minor',
      weight: roundDec(insulinShap(insulin)),
    },
  ];

  // Build a human-readable explanation
  const factors: string[] = [];
  if (glucose >= 140) factors.push('elevated glucose levels');
  if (bmi >= 30) factors.push('high BMI');
  if (age >= 45) factors.push('age');
  if (dpf >= 0.5) factors.push('diabetes pedigree function');
  if (bp >= 90) factors.push('high blood pressure');

  const explanation =
    factors.length > 0
      ? `The prediction was primarily influenced by ${factors.join(', ')}.`
      : 'The prediction was influenced by a combination of moderate clinical parameters.';

  return {
    prediction,
    riskScore,
    riskLevel,
    modelConfidence,
    explanation,
    shapValues,
    limeFeatures,
  };
}

// --- Per-feature SHAP-like contribution helpers ---
function glucoseShap(g: number) {
  if (g >= 180) return 0.42;
  if (g >= 140) return 0.32;
  if (g >= 120) return 0.18;
  if (g >= 100) return 0.08;
  return 0.02;
}
function bmiShap(b: number) {
  if (b >= 35) return 0.24;
  if (b >= 30) return 0.21;
  if (b >= 27) return 0.14;
  if (b >= 25) return 0.08;
  return 0.02;
}
function ageShap(a: number) {
  if (a >= 55) return 0.15;
  if (a >= 45) return 0.12;
  if (a >= 35) return 0.07;
  if (a >= 25) return 0.03;
  return 0.01;
}
function dpfShap(d: number) {
  if (d >= 0.8) return 0.12;
  if (d >= 0.5) return 0.1;
  if (d >= 0.3) return 0.05;
  return 0.01;
}
function bpShap(bp: number) {
  if (bp >= 90) return 0.06;
  if (bp >= 80) return 0.04;
  if (bp >= 70) return 0.02;
  return 0.0;
}
function insulinShap(i: number) {
  if (i >= 200) return 0.04;
  if (i >= 120) return 0.03;
  if (i >= 80) return 0.01;
  return 0.0;
}
function pregShap(p: number) {
  if (p >= 5) return 0.03;
  if (p >= 3) return 0.02;
  if (p >= 1) return 0.01;
  return 0.0;
}
function skinShap(s: number) {
  if (s >= 35) return 0.02;
  if (s >= 25) return 0.01;
  return 0.0;
}

function roundDec(n: number) {
  return Math.round(n * 100) / 100;
}
