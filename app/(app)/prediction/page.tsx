'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertCircle,
  Brain,
  Lightbulb,
  RotateCcw,
  CheckCircle2,
  User,
  Users,
  Stethoscope,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  ShieldCheck,
  Loader2,
  Lock,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CircularProgress } from '@/components/shared/circular-progress';
import { PageHeader } from '@/components/layout/page-header';
import { usePredictions } from '@/hooks/use-predictions';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';
import type {
  PatientSelfInput,
  PatientPredictionResult,
  DoctorClinicalInput,
  DoctorPredictionResult,
  ModelType,
} from '@/lib/types';


// ───────────────── defaults ─────────────────

const defaultPatientInput: PatientSelfInput = {
  patient_name: '', patient_id: '',
  age_years: 0, sex: 0, height_cm: 0, weight_kg: 0,
  HighBP: 0, HighChol: 0, Smoker: 0, Stroke: 0,
  HeartDiseaseorAttack: 0, PhysActivity: 0,
  Fruits: 0, Veggies: 0, HvyAlcoholConsump: 0, AnyHealthcare: 0,
};

const defaultDoctorInput: DoctorClinicalInput = {
  patient_name: '', patient_id: '',
  gender: '', age: 0, hypertension: 0, heart_disease: 0,
  smoking_history: '', bmi: 0, HbA1c_level: 0, blood_glucose_level: 0,
};


// ───────────────── loading messages ─────────────────

const loadingMessages: Record<ModelType, string[]> = {
  patient: [
    'Validating lifestyle inputs...',
    'Running XGBoost risk model...',
    'Computing SHAP explanations...',
    'Generating personalized plan...',
  ],
  doctor: [
    'Validating clinical parameters...',
    'Running Gradient Boosting model...',
    'Computing SHAP + LIME explanations...',
    'Preparing clinical decision support...',
  ],
};

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';


// ═════════════════════════════════════════════════════
//  Main page component
// ═════════════════════════════════════════════════════
export default function PredictionPage() {
  const { profile, isPatient, isDoctor } = useAuth();
  const { savePrediction } = usePredictions();
  const [activeTab, setActiveTab] = useState<ModelType>(isDoctor ? 'doctor' : 'patient');

  // patient state
  const [patientInput, setPatientInput] = useState<PatientSelfInput>({ ...defaultPatientInput });
  const [patientResult, setPatientResult] = useState<PatientPredictionResult | null>(null);

  // doctor state
  const [doctorInput, setDoctorInput] = useState<DoctorClinicalInput>({ ...defaultDoctorInput });
  const [doctorResult, setDoctorResult] = useState<DoctorPredictionResult | null>(null);

  // shared UI state
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);

  // Enforce role-based tab selection and fill user details
  useEffect(() => {
    if (isDoctor) {
      setActiveTab('doctor');
      setDoctorInput((prev) => ({
        ...prev,
        patient_name: prev.patient_name || 'Clinical Evaluation',
        patient_id: prev.patient_id || 'PT-3001',
      }));
    } else {
      setActiveTab('patient');
      setPatientInput((prev) => ({
        ...prev,
        patient_name: prev.patient_name || profile?.name || 'Self Assessment',
        patient_id: prev.patient_id || 'PT-MYSELF',
      }));
    }
  }, [isDoctor, isPatient, profile]);


  // ── handlers ──────────────────────────────────────

  const handlePatientChange = (key: keyof PatientSelfInput, value: string) => {
    if (key === 'patient_name' || key === 'patient_id') {
      setPatientInput(prev => ({ ...prev, [key]: value }));
    } else {
      const num = parseFloat(value);
      setPatientInput(prev => ({ ...prev, [key]: isNaN(num) ? 0 : num }));
    }
    if (errors[key]) setErrors(prev => { const n = { ...prev }; delete n[key]; return n; });
  };

  const handleDoctorChange = (key: keyof DoctorClinicalInput, value: string) => {
    if (key === 'patient_name' || key === 'patient_id' || key === 'gender' || key === 'smoking_history') {
      setDoctorInput(prev => ({ ...prev, [key]: value }));
    } else {
      const num = parseFloat(value);
      setDoctorInput(prev => ({ ...prev, [key]: isNaN(num) ? 0 : num }));
    }
    if (errors[key]) setErrors(prev => { const n = { ...prev }; delete n[key]; return n; });
  };


  // ── validation ────────────────────────────────────

  const validatePatient = (): boolean => {
    const e: Record<string, string> = {};
    if (!patientInput.patient_name.trim()) e.patient_name = 'Patient name is required';
    if (!patientInput.patient_id.trim()) e.patient_id = 'Patient ID is required';
    if (patientInput.age_years < 18) e.age_years = 'Age must be 18-120';
    if (patientInput.height_cm < 120) e.height_cm = 'Height must be 120-230 cm';
    if (patientInput.weight_kg < 25) e.weight_kg = 'Weight must be 25-300 kg';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateDoctor = (): boolean => {
    const e: Record<string, string> = {};
    if (!doctorInput.patient_name.trim()) e.patient_name = 'Patient name is required';
    if (!doctorInput.patient_id.trim()) e.patient_id = 'Patient ID is required';
    if (!doctorInput.gender) e.gender = 'Gender is required';
    if (doctorInput.age <= 0) e.age = 'Valid age is required';
    if (!doctorInput.smoking_history) e.smoking_history = 'Smoking history is required';
    if (doctorInput.bmi <= 0) e.bmi = 'Valid BMI is required';
    if (doctorInput.HbA1c_level <= 0) e.HbA1c_level = 'Valid HbA1c is required';
    if (doctorInput.blood_glucose_level <= 0) e.blood_glucose_level = 'Valid blood glucose is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };


  // ── submit ────────────────────────────────────────

  const handleAnalyze = async () => {
    const isPatient = activeTab === 'patient';
    if (isPatient ? !validatePatient() : !validateDoctor()) return;

    setLoading(true);
    setLoadingStep(0);
    if (isPatient) setPatientResult(null); else setDoctorResult(null);

    const stepInterval = setInterval(() => {
      setLoadingStep(prev => Math.min(prev + 1, loadingMessages[activeTab].length - 1));
    }, 600);

    try {
      const url = isPatient ? `${API_BASE}/patient/predict?include_plot=true` : `${API_BASE}/doctor/predict`;
      const body = isPatient ? patientInput : doctorInput;
      const userRole = profile?.userType || (isPatient ? 'patient' : 'doctor');

      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Role': userRole,
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const detail = await res.json().catch(() => null);
        throw new Error(detail?.detail || 'Prediction failed');
      }

      const data = await res.json();
      if (isPatient) {
        setPatientResult(data);
        savePrediction(data, patientInput, 'patient');
      } else {
        setDoctorResult(data);
        savePrediction(data, doctorInput, 'doctor');
      }
    } catch (err: any) {
      setErrors({ _api: err.message || 'Failed to connect to backend.' });
    } finally {
      clearInterval(stepInterval);
      setLoading(false);
    }
  };

  const handleReset = () => {
    if (activeTab === 'patient') {
      setPatientInput({ ...defaultPatientInput });
      setPatientResult(null);
    } else {
      setDoctorInput({ ...defaultDoctorInput });
      setDoctorResult(null);
    }
    setErrors({});
  };


  // ═════════════════════════════════════════════════
  //  RESULT views
  // ═════════════════════════════════════════════════

  if (patientResult && activeTab === 'patient') {
    const riskPct = Math.round(patientResult.risk_score * 100);
    const tierColor = patientResult.tier === 'HIGH' ? 'text-destructive' : patientResult.tier === 'MODERATE' ? 'text-yellow-600' : 'text-success';

    return (
      <div className="p-4 md:p-6 lg:p-8">
        <PageHeader title="Patient Self-Assessment Result" description="AI-generated risk assessment based on your lifestyle data" />

        <div className="grid gap-6 lg:grid-cols-3">
          {/* main card */}
          <Card className="border-border shadow-sm lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2"><User className="h-5 w-5 text-primary" />Risk Assessment</CardTitle>
              <CardDescription>Based on self-reported lifestyle parameters</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center gap-6 md:flex-row md:items-center md:gap-10">
                <CircularProgress value={riskPct} label="Risk Score" />
                <div className="flex-1 space-y-4">
                  <div className="rounded-lg border border-border bg-secondary/30 p-4">
                    <p className="text-xs font-medium text-muted-foreground">Risk Tier</p>
                    <p className={`mt-1 text-2xl font-bold ${tierColor}`}>{patientResult.tier}</p>
                  </div>
                  <div className="rounded-lg border border-border bg-secondary/30 p-4">
                    <p className="text-xs font-medium text-muted-foreground">Probability</p>
                    <p className="mt-1 text-lg font-bold text-foreground">{riskPct}%</p>
                  </div>
                </div>
              </div>

              {/* notes */}
              {patientResult.notes.length > 0 && (
                <div className="mt-4 rounded-lg border border-yellow-200 bg-yellow-50 p-3">
                  {patientResult.notes.map((n, i) => <p key={i} className="text-xs text-yellow-800">{n}</p>)}
                </div>
              )}

              {/* SHAP factors */}
              <div className="mt-6">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2"><Brain className="h-4 w-4 text-primary" />Top Risk Factors (SHAP)</h3>
                <div className="space-y-2">
                  {patientResult.factors.map((f, i) => (
                    <div key={i} className="flex items-center justify-between rounded-lg border border-border bg-secondary/20 px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        {f.direction === 'raises'
                          ? <ArrowUpRight className="h-4 w-4 text-destructive" />
                          : <ArrowDownRight className="h-4 w-4 text-success" />}
                        <span className="text-sm font-medium">{f.name}</span>
                        <span className="text-xs text-muted-foreground">({f.value})</span>
                      </div>
                      <span className={`text-sm font-semibold ${f.impact > 0 ? 'text-destructive' : 'text-success'}`}>
                        {f.impact > 0 ? '+' : ''}{f.impact.toFixed(3)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* SHAP plot */}
              {patientResult.shap_plot_png_base64 && (
                <div className="mt-6">
                  <h3 className="text-sm font-semibold mb-3">SHAP Waterfall Plot</h3>
                  <img
                    src={`data:image/png;base64,${patientResult.shap_plot_png_base64}`}
                    alt="SHAP waterfall explanation"
                    className="w-full rounded-lg border border-border"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* sidebar */}
          <div className="flex flex-col gap-6">
            <Card className="border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2"><Lightbulb className="h-5 w-5 text-yellow-500" />Personalized Plan</CardTitle>
                <CardDescription>Lifestyle recommendations</CardDescription>
              </CardHeader>
              <CardContent>
                {patientResult.recommendations.length > 0 ? (
                  <ul className="space-y-4">
                    {patientResult.recommendations.map((rec, i) => (
                      <li key={i} className="rounded-lg border border-border bg-secondary/20 p-3">
                        <p className="text-sm font-semibold text-foreground">{rec.title}</p>
                        <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                          <TrendingUp className="h-3 w-3" />
                          Score {riskPct}% → {Math.round(rec.score_after * 100)}%
                        </div>
                        {rec.diet && <p className="mt-2 text-xs text-muted-foreground"><strong>Diet:</strong> {rec.diet}</p>}
                        {rec.exercise && <p className="mt-1 text-xs text-muted-foreground"><strong>Exercise:</strong> {rec.exercise}</p>}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">No modifiable lifestyle factors found — maintain your healthy habits!</p>
                )}
              </CardContent>
            </Card>

            <Card className="border-border shadow-sm">
              <CardContent className="pt-6 space-y-3">
                <Link href="/explainable-ai" className="block w-full">
                  <Button className="w-full">
                    <Brain className="mr-2 h-4 w-4" />
                    View In-Depth XAI Analysis
                  </Button>
                </Link>
                <Link href="/recommendations" className="block w-full">
                  <Button variant="outline" className="w-full">
                    <Lightbulb className="mr-2 h-4 w-4" />
                    Personalized Recommendations
                  </Button>
                </Link>
                <Button onClick={handleReset} variant="ghost" className="w-full">
                  <RotateCcw className="mr-2 h-4 w-4" />
                  New Assessment
                </Button>
              </CardContent>
            </Card>

            <div className="rounded-lg border border-border bg-secondary/30 p-3">
              <p className="text-xs text-muted-foreground italic">{patientResult.disclaimer}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (doctorResult && activeTab === 'doctor') {
    const confPct = Math.round(doctorResult.confidence_score * 100);
    const isDiabetic = doctorResult.prediction === 1;

    return (
      <div className="p-4 md:p-6 lg:p-8">
        <PageHeader title="Clinical CDSS Result" description="AI-powered clinical decision support with SHAP + LIME" />

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="border-border shadow-sm lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2"><Stethoscope className="h-5 w-5 text-primary" />Clinical Prediction</CardTitle>
              <CardDescription>Based on laboratory biomarkers</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center gap-6 md:flex-row md:items-center md:gap-10">
                <CircularProgress value={Math.round(doctorResult.probabilities.diabetic * 100)} label="Diabetic Prob." />
                <div className="flex-1 space-y-4">
                  <div className={`rounded-lg border p-4 ${isDiabetic ? 'border-destructive/30 bg-destructive/5' : 'border-success/30 bg-success/5'}`}>
                    <p className="text-xs font-medium text-muted-foreground">Diagnosis</p>
                    <p className={`mt-1 text-xl font-bold ${isDiabetic ? 'text-destructive' : 'text-success'}`}>{doctorResult.diagnosis}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg border border-border bg-secondary/30 p-4">
                      <p className="text-xs font-medium text-muted-foreground">Confidence</p>
                      <p className="mt-1 text-lg font-bold text-foreground">{confPct}%</p>
                    </div>
                    <div className="rounded-lg border border-border bg-secondary/30 p-4">
                      <p className="text-xs font-medium text-muted-foreground">Healthy Prob.</p>
                      <p className="mt-1 text-lg font-bold text-foreground">{Math.round(doctorResult.probabilities.healthy * 100)}%</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* SHAP drivers */}
              <div className="mt-6">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2"><Brain className="h-4 w-4 text-primary" />SHAP Top Drivers</h3>
                <div className="space-y-2">
                  {doctorResult.shap_top_drivers.map((d, i) => (
                    <div key={i} className="flex items-center justify-between rounded-lg border border-border bg-secondary/20 px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        {d.shap_value > 0
                          ? <ArrowUpRight className="h-4 w-4 text-destructive" />
                          : <ArrowDownRight className="h-4 w-4 text-success" />}
                        <span className="text-sm font-medium capitalize">{d.feature.replace(/_/g, ' ')}</span>
                      </div>
                      <div className="text-right">
                        <span className={`text-sm font-semibold ${d.shap_value > 0 ? 'text-destructive' : 'text-success'}`}>
                          {d.shap_value > 0 ? '+' : ''}{d.shap_value.toFixed(4)}
                        </span>
                        <p className="text-xs text-muted-foreground">{d.clinical_impact}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* LIME rules */}
              <div className="mt-6">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" />LIME Decision Rules</h3>
                <div className="space-y-2">
                  {doctorResult.lime_explanation_rules.map((r, i) => (
                    <div key={i} className="flex items-center justify-between rounded-lg border border-border bg-secondary/20 px-4 py-2.5">
                      <span className="text-sm font-mono">{r.rule}</span>
                      <div className="text-right">
                        <span className={`text-sm font-semibold ${r.weight > 0 ? 'text-destructive' : 'text-success'}`}>
                          {r.weight > 0 ? '+' : ''}{r.weight.toFixed(4)}
                        </span>
                        <p className="text-xs text-muted-foreground">{r.clinical_impact}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-6">
            <Card className="border-border shadow-sm">
              <CardContent className="pt-6 space-y-3">
                <Link href="/explainable-ai" className="block w-full">
                  <Button className="w-full">
                    <Brain className="mr-2 h-4 w-4" />
                    View Full SHAP + LIME Analysis
                  </Button>
                </Link>
                <Link href="/patients" className="block w-full">
                  <Button variant="outline" className="w-full">
                    <Users className="mr-2 h-4 w-4" />
                    View in Patient Registry
                  </Button>
                </Link>
                <Button onClick={handleReset} variant="ghost" className="w-full">
                  <RotateCcw className="mr-2 h-4 w-4" />
                  New Clinical Assessment
                </Button>
              </CardContent>
            </Card>
            <div className="rounded-lg border border-border bg-secondary/30 p-3">
              <p className="text-xs text-muted-foreground italic">Decision-support only, not a diagnosis or medical advice.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }


  // ═════════════════════════════════════════════════
  //  INPUT FORM (tabbed)
  // ═════════════════════════════════════════════════
  const msgs = loadingMessages[activeTab];

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <PageHeader
        title={
          isPatient
            ? "Patient Self-Assessment"
            : "Clinical Decision Support System (CDSS)"
        }
        description={
          isPatient
            ? "AI-powered lifestyle & health survey risk evaluation (XGBoost + TreeSHAP)"
            : "AI-powered clinical biomarker diagnosis & decision rules (GradientBoosting + SHAP + LIME)"
        }
      />

      <div className="mx-auto max-w-4xl">
        {/* Role Enforcement Badge */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border p-3.5 bg-secondary/30">
          <div className="flex items-center gap-3 text-xs">
            {isPatient ? (
              <>
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-success/20 text-success">
                  <User className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">
                    Role: Patient ({profile?.name || 'Self-Assessment'})
                  </p>
                  <p className="text-muted-foreground">
                    Authorized to access <strong>Patient Self-Assessment Model</strong> only.
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-primary">
                  <Stethoscope className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">
                    Role: Healthcare Professional ({profile?.name || 'Clinician'})
                  </p>
                  <p className="text-muted-foreground">
                    Authorized to access <strong>Doctor Clinical CDSS Model</strong> only.
                  </p>
                </div>
              </>
            )}
          </div>
          <div className="flex items-center gap-1.5 self-start sm:self-auto rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <Lock className="h-3.5 w-3.5 text-primary" />
            Role-Based Access Enforced
          </div>
        </div>

        <Tabs
          value={activeTab}
          onValueChange={(v) => {
            // Prevent unauthorized role access
            if (isPatient && v !== 'patient') return;
            if (isDoctor && v !== 'doctor') return;
            setActiveTab(v as ModelType);
            setErrors({});
          }}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger
              value="patient"
              disabled={isDoctor}
              className={cn(
                "flex items-center justify-center gap-2",
                isDoctor && "opacity-50 cursor-not-allowed pointer-events-none"
              )}
            >
              <User className="h-4 w-4" />
              Patient Model
              {isDoctor && (
                <span className="ml-1 inline-flex items-center text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                  <Lock className="h-2.5 w-2.5 mr-0.5" /> Doctor Restricted
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="doctor"
              disabled={isPatient}
              className={cn(
                "flex items-center justify-center gap-2",
                isPatient && "opacity-50 cursor-not-allowed pointer-events-none"
              )}
            >
              <Stethoscope className="h-4 w-4" />
              Doctor CDSS Model
              {isPatient && (
                <span className="ml-1 inline-flex items-center text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                  <Lock className="h-2.5 w-2.5 mr-0.5" /> Patient Restricted
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          {/* ── loading overlay ── */}
          {loading && (
            <Card className="border-border shadow-sm">
              <CardContent>
                <div className="flex flex-col items-center justify-center gap-6 py-16">
                  <div className="relative">
                    <div className="h-16 w-16 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
                    <Activity className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 text-primary" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-foreground">{msgs[loadingStep]}</p>
                    <p className="mt-1 text-xs text-muted-foreground">This may take a moment</p>
                  </div>
                  <div className="flex gap-1.5">
                    {msgs.map((_, i) => (
                      <div key={i} className={`h-1.5 w-8 rounded-full transition-colors ${i <= loadingStep ? 'bg-primary' : 'bg-secondary'}`} />
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* ── error banner ── */}
          {!loading && Object.keys(errors).length > 0 && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {errors._api || 'Please correct the errors below before proceeding.'}
            </div>
          )}


          {/* ═══════════ PATIENT TAB ═══════════ */}
          {!loading && (
            <TabsContent value="patient">
              <Card className="border-border shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Lifestyle Parameters</CardTitle>
                  <CardDescription>Self-reported health data — no lab work required</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-5 sm:grid-cols-2">
                    {/* patient name */}
                    <div className="space-y-2">
                      <Label>Patient Name</Label>
                      <Input placeholder="John Doe" value={patientInput.patient_name} onChange={e => handlePatientChange('patient_name', e.target.value)} className={errors.patient_name ? 'border-destructive' : ''} />
                      {errors.patient_name && <p className="text-xs text-destructive">{errors.patient_name}</p>}
                    </div>
                    {/* patient id */}
                    <div className="space-y-2">
                      <Label>Patient ID</Label>
                      <Input placeholder="PT-12345" value={patientInput.patient_id} onChange={e => handlePatientChange('patient_id', e.target.value)} className={errors.patient_id ? 'border-destructive' : ''} />
                      {errors.patient_id && <p className="text-xs text-destructive">{errors.patient_id}</p>}
                    </div>
                    {/* age */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between"><Label>Age</Label><span className="text-xs text-muted-foreground">years</span></div>
                      <Input type="number" min={18} max={120} placeholder="45" value={patientInput.age_years || ''} onChange={e => handlePatientChange('age_years', e.target.value)} className={errors.age_years ? 'border-destructive' : ''} />
                      {errors.age_years && <p className="text-xs text-destructive">{errors.age_years}</p>}
                    </div>
                    {/* sex */}
                    <div className="space-y-2">
                      <Label>Sex</Label>
                      <Select value={patientInput.sex.toString()} onValueChange={v => handlePatientChange('sex', v)}>
                        <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0">Female</SelectItem>
                          <SelectItem value="1">Male</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {/* height */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between"><Label>Height</Label><span className="text-xs text-muted-foreground">cm</span></div>
                      <Input type="number" min={120} max={230} placeholder="170" value={patientInput.height_cm || ''} onChange={e => handlePatientChange('height_cm', e.target.value)} className={errors.height_cm ? 'border-destructive' : ''} />
                      {errors.height_cm && <p className="text-xs text-destructive">{errors.height_cm}</p>}
                    </div>
                    {/* weight */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between"><Label>Weight</Label><span className="text-xs text-muted-foreground">kg</span></div>
                      <Input type="number" min={25} max={300} placeholder="75" value={patientInput.weight_kg || ''} onChange={e => handlePatientChange('weight_kg', e.target.value)} className={errors.weight_kg ? 'border-destructive' : ''} />
                      {errors.weight_kg && <p className="text-xs text-destructive">{errors.weight_kg}</p>}
                    </div>
                  </div>

                  {/* binary flags */}
                  <h4 className="mt-6 mb-3 text-sm font-semibold text-foreground">Health & Lifestyle Flags</h4>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {([
                      ['HighBP', 'High Blood Pressure'],
                      ['HighChol', 'High Cholesterol'],
                      ['Smoker', 'Smoker'],
                      ['Stroke', 'Stroke History'],
                      ['HeartDiseaseorAttack', 'Heart Disease / Attack'],
                      ['PhysActivity', 'Physically Active'],
                      ['Fruits', 'Eats Fruit Daily'],
                      ['Veggies', 'Eats Vegetables Daily'],
                      ['HvyAlcoholConsump', 'Heavy Alcohol Use'],
                      ['AnyHealthcare', 'Has Healthcare Access'],
                    ] as [keyof PatientSelfInput, string][]).map(([key, label]) => (
                      <div key={key} className="space-y-1.5">
                        <Label className="text-xs">{label}</Label>
                        <Select value={(patientInput[key] as number).toString()} onValueChange={v => handlePatientChange(key, v)}>
                          <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="0">No</SelectItem>
                            <SelectItem value="1">Yes</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    ))}
                  </div>

                  {/* actions */}
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <Button onClick={handleAnalyze} size="lg" className="flex-1"><Activity className="mr-2 h-4 w-4" />Assess My Risk</Button>
                    <Button onClick={handleReset} variant="outline" size="lg"><RotateCcw className="mr-2 h-4 w-4" />Clear</Button>
                  </div>

                  <div className="mt-4 flex items-start gap-2 rounded-lg border border-border bg-secondary/30 p-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    <p className="text-xs text-muted-foreground">
                      This assessment uses an XGBoost model with SHAP explanations. No lab work needed — just your health and lifestyle information. Results are for informational purposes only.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}


          {/* ═══════════ DOCTOR TAB ═══════════ */}
          {!loading && (
            <TabsContent value="doctor">
              <Card className="border-border shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Clinical Parameters</CardTitle>
                  <CardDescription>Laboratory biomarkers for clinical-grade prediction</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-5 sm:grid-cols-2">
                    {/* patient name */}
                    <div className="space-y-2">
                      <Label>Patient Name</Label>
                      <Input placeholder="John Doe" value={doctorInput.patient_name} onChange={e => handleDoctorChange('patient_name', e.target.value)} className={errors.patient_name ? 'border-destructive' : ''} />
                      {errors.patient_name && <p className="text-xs text-destructive">{errors.patient_name}</p>}
                    </div>
                    {/* patient id */}
                    <div className="space-y-2">
                      <Label>Patient ID</Label>
                      <Input placeholder="PT-12345" value={doctorInput.patient_id} onChange={e => handleDoctorChange('patient_id', e.target.value)} className={errors.patient_id ? 'border-destructive' : ''} />
                      {errors.patient_id && <p className="text-xs text-destructive">{errors.patient_id}</p>}
                    </div>
                    {/* gender */}
                    <div className="space-y-2">
                      <Label>Gender</Label>
                      <Select value={doctorInput.gender} onValueChange={v => handleDoctorChange('gender', v)}>
                        <SelectTrigger className={errors.gender ? 'border-destructive' : ''}><SelectValue placeholder="Select Gender" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Female">Female</SelectItem>
                          <SelectItem value="Male">Male</SelectItem>
                        </SelectContent>
                      </Select>
                      {errors.gender && <p className="text-xs text-destructive">{errors.gender}</p>}
                    </div>
                    {/* age */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between"><Label>Age</Label><span className="text-xs text-muted-foreground">years</span></div>
                      <Input type="number" min={0} max={120} placeholder="45" value={doctorInput.age || ''} onChange={e => handleDoctorChange('age', e.target.value)} className={errors.age ? 'border-destructive' : ''} />
                      {errors.age && <p className="text-xs text-destructive">{errors.age}</p>}
                    </div>
                    {/* hypertension */}
                    <div className="space-y-2">
                      <Label>Hypertension</Label>
                      <Select value={doctorInput.hypertension.toString()} onValueChange={v => handleDoctorChange('hypertension', v)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0">No</SelectItem>
                          <SelectItem value="1">Yes</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {/* heart disease */}
                    <div className="space-y-2">
                      <Label>Heart Disease</Label>
                      <Select value={doctorInput.heart_disease.toString()} onValueChange={v => handleDoctorChange('heart_disease', v)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0">No</SelectItem>
                          <SelectItem value="1">Yes</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {/* smoking history */}
                    <div className="space-y-2">
                      <Label>Smoking History</Label>
                      <Select value={doctorInput.smoking_history} onValueChange={v => handleDoctorChange('smoking_history', v)}>
                        <SelectTrigger className={errors.smoking_history ? 'border-destructive' : ''}><SelectValue placeholder="Select History" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="never">Never</SelectItem>
                          <SelectItem value="former">Former</SelectItem>
                          <SelectItem value="current">Current</SelectItem>
                        </SelectContent>
                      </Select>
                      {errors.smoking_history && <p className="text-xs text-destructive">{errors.smoking_history}</p>}
                    </div>
                    {/* bmi */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between"><Label>BMI</Label><span className="text-xs text-muted-foreground">kg/m²</span></div>
                      <Input type="number" step="0.1" placeholder="25.5" value={doctorInput.bmi || ''} onChange={e => handleDoctorChange('bmi', e.target.value)} className={errors.bmi ? 'border-destructive' : ''} />
                      {errors.bmi && <p className="text-xs text-destructive">{errors.bmi}</p>}
                    </div>
                    {/* HbA1c */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between"><Label>HbA1c Level</Label><span className="text-xs text-muted-foreground">%</span></div>
                      <Input type="number" step="0.1" placeholder="5.5" value={doctorInput.HbA1c_level || ''} onChange={e => handleDoctorChange('HbA1c_level', e.target.value)} className={errors.HbA1c_level ? 'border-destructive' : ''} />
                      {errors.HbA1c_level && <p className="text-xs text-destructive">{errors.HbA1c_level}</p>}
                    </div>
                    {/* blood glucose */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between"><Label>Blood Glucose Level</Label><span className="text-xs text-muted-foreground">mg/dL</span></div>
                      <Input type="number" step="1" placeholder="120" value={doctorInput.blood_glucose_level || ''} onChange={e => handleDoctorChange('blood_glucose_level', e.target.value)} className={errors.blood_glucose_level ? 'border-destructive' : ''} />
                      {errors.blood_glucose_level && <p className="text-xs text-destructive">{errors.blood_glucose_level}</p>}
                    </div>
                  </div>

                  {/* actions */}
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <Button onClick={handleAnalyze} size="lg" className="flex-1"><Activity className="mr-2 h-4 w-4" />Run Clinical Analysis</Button>
                    <Button onClick={handleReset} variant="outline" size="lg"><RotateCcw className="mr-2 h-4 w-4" />Clear</Button>
                  </div>

                  <div className="mt-4 flex items-start gap-2 rounded-lg border border-border bg-secondary/30 p-3">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    <p className="text-xs text-muted-foreground">
                      This assessment uses a Gradient Boosting classifier with dual explainability (SHAP + LIME). Requires clinical lab data. Results are for clinical decision support only.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  );
}
