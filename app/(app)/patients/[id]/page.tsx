'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  UserCircle,
  Activity,
  Brain,
  Lightbulb,
  Droplet,
  HeartPulse,
  Scale,
  Ruler,
  Syringe,
  Calendar,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RiskBadge, PredictionBadge } from '@/components/shared/risk-badge';
import { CircularProgress } from '@/components/shared/circular-progress';
import { getPatientById } from '@/lib/data/patients';
import { shapFeatures } from '@/lib/data/shapData';
import { limeFeatures } from '@/lib/data/limeData';
import { recommendationsByRisk } from '@/lib/data/recommendations';
import { usePredictions } from '@/hooks/use-predictions';
import { cn } from '@/lib/utils';
import type { LimeFeature, ShapFeature, Patient } from '@/lib/types';

const contributionColors: Record<LimeFeature['contribution'], string> = {
  'Strong Positive': 'bg-destructive',
  'Positive': 'bg-destructive/70',
  'Moderate Positive': 'bg-warning',
  'Slight Positive': 'bg-warning/60',
  'Minor': 'bg-primary/40',
  'Negative': 'bg-success',
};

const contributionWidths: Record<LimeFeature['contribution'], string> = {
  'Strong Positive': 'w-full',
  'Positive': 'w-4/5',
  'Moderate Positive': 'w-3/5',
  'Slight Positive': 'w-2/5',
  'Minor': 'w-1/5',
  'Negative': 'w-1/4',
};

interface PageProps {
  params: { id: string };
}

export default function PatientDetailsPage({ params }: PageProps) {
  const id = params?.id;
  const { predictions } = usePredictions();

  // Find patient from static data or from local storage predictions
  const { patient, customShap, customLime, customInput } = useMemo(() => {
    const staticMatch = getPatientById(id);
    if (staticMatch) {
      return {
        patient: staticMatch,
        customShap: null,
        customLime: null,
        customInput: null,
      };
    }

    const predMatch = predictions.find(
      (p) => p.patientId?.toLowerCase() === id?.toLowerCase() || p.patient_id?.toLowerCase() === id?.toLowerCase()
    );

    if (predMatch) {
      const dynamicPatient: Patient = {
        id: predMatch.patientId,
        name: predMatch.patientName || `Patient (${predMatch.patientId})`,
        age: predMatch.input?.age ?? 45,
        gender: predMatch.input?.gender || 'N/A',
        pregnancies: predMatch.input?.pregnancies ?? 0,
        glucose: predMatch.input?.blood_glucose_level ?? predMatch.input?.glucose ?? 110,
        bloodPressure: predMatch.input?.bloodPressure ?? 75,
        skinThickness: predMatch.input?.skinThickness ?? 20,
        insulin: predMatch.input?.insulin ?? 80,
        bmi: predMatch.input?.bmi ?? 24.5,
        diabetesPedigreeFunction: predMatch.input?.diabetesPedigreeFunction ?? 0.3,
        prediction: (predMatch.prediction === 'Diabetic' || (predMatch.prediction as any) === 1) ? 'Diabetic' : 'Non-Diabetic',
        riskScore: predMatch.riskScore,
        riskLevel: predMatch.riskLevel,
        modelConfidence: predMatch.modelConfidence,
        date: predMatch.timestamp ? predMatch.timestamp.split('T')[0] : new Date().toISOString().split('T')[0],
      };
      return {
        patient: dynamicPatient,
        customShap: predMatch.shapValues && predMatch.shapValues.length > 0 ? predMatch.shapValues : null,
        customLime: predMatch.limeFeatures && predMatch.limeFeatures.length > 0 ? predMatch.limeFeatures : null,
        customInput: predMatch.input,
      };
    }

    return { patient: null, customShap: null, customLime: null, customInput: null };
  }, [id, predictions]);

  if (!patient) {
    return (
      <div className="p-4 md:p-6 lg:p-8">
        <Link href="/patients">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Patient History
          </Button>
        </Link>
        <Card className="border-border shadow-sm p-8 text-center max-w-lg mx-auto">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary mx-auto mb-3">
            <UserCircle className="h-6 w-6 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Patient Record Not Found</h2>
          <p className="text-sm text-muted-foreground mt-2">
            No patient record with ID &ldquo;{id}&rdquo; was found in the local registry or recent predictions.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/patients">
              <Button variant="outline">View Patient History</Button>
            </Link>
            <Link href="/prediction">
              <Button>Run New Prediction</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const recs = recommendationsByRisk[patient.riskLevel] || recommendationsByRisk.Low;
  const activeShap: ShapFeature[] = customShap || shapFeatures;
  const activeLime: LimeFeature[] = customLime || limeFeatures;

  const clinicalFields = [
    { key: 'glucose', label: 'Blood Glucose', value: customInput?.blood_glucose_level ?? patient.glucose, icon: Droplet, unit: 'mg/dL' },
    { key: 'bmi', label: 'Body Mass Index', value: customInput?.bmi ?? patient.bmi, icon: Scale, unit: 'kg/m²' },
    { key: 'age', label: 'Age', value: customInput?.age ?? patient.age, icon: Calendar, unit: 'years' },
    { key: 'bloodPressure', label: 'Blood Pressure', value: customInput?.bloodPressure ?? patient.bloodPressure, icon: HeartPulse, unit: 'mmHg' },
    { key: 'hba1c', label: 'HbA1c Level', value: customInput?.HbA1c_level ?? (patient.riskLevel === 'High' ? '7.2' : '5.4'), icon: Droplet, unit: '%' },
    { key: 'insulin', label: 'Insulin', value: customInput?.insulin ?? patient.insulin, icon: Syringe, unit: 'mu U/ml' },
    { key: 'skinThickness', label: 'Skin Thickness', value: patient.skinThickness, icon: Ruler, unit: 'mm' },
    { key: 'diabetesPedigree', label: 'Diabetes Pedigree', value: patient.diabetesPedigreeFunction, icon: TrendingUp, unit: '' },
  ];

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link href="/patients">
            <Button variant="ghost" size="sm" className="mb-2">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Patient History
            </Button>
          </Link>
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
              <UserCircle className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">{patient.name}</h1>
              <p className="text-sm text-muted-foreground">{patient.id} · {patient.gender} · {patient.age} years old</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/prediction">
            <Button size="sm">
              <Activity className="mr-2 h-4 w-4" />
              Re-evaluate Patient
            </Button>
          </Link>
          <Link href="/explainable-ai">
            <Button size="sm" variant="outline">
              <Brain className="mr-2 h-4 w-4" />
              Open in XAI Hub
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Patient Info */}
        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Patient Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: 'Patient ID', value: patient.id },
              { label: 'Name', value: patient.name },
              { label: 'Age', value: `${patient.age} years` },
              { label: 'Gender', value: patient.gender },
              { label: 'Assessment Date', value: patient.date },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between border-b border-border pb-2 last:border-0">
                <span className="text-sm text-muted-foreground">{item.label}</span>
                <span className="text-sm font-medium text-foreground">{item.value}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Prediction Summary */}
        <Card className="border-border shadow-sm lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Prediction Summary</CardTitle>
            <CardDescription>AI-generated risk assessment and confidence</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center gap-6 md:flex-row md:gap-8">
              <CircularProgress value={patient.riskScore} label="Risk Score" />
              <div className="flex-1 space-y-3 w-full">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-border bg-secondary/30 p-4">
                    <p className="text-xs font-medium text-muted-foreground">Prediction</p>
                    <div className="mt-1.5"><PredictionBadge prediction={patient.prediction} /></div>
                  </div>
                  <div className="rounded-lg border border-border bg-secondary/30 p-4">
                    <p className="text-xs font-medium text-muted-foreground">Risk Category</p>
                    <div className="mt-1.5"><RiskBadge level={patient.riskLevel} /></div>
                  </div>
                </div>
                <div className="rounded-lg border border-border bg-secondary/30 p-4">
                  <p className="text-xs font-medium text-muted-foreground">Model Confidence</p>
                  <p className="mt-1 text-lg font-bold text-foreground">{patient.modelConfidence}%</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Clinical Parameters */}
      <Card className="mt-6 border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Clinical Parameters</CardTitle>
          <CardDescription>Input values used for this patient&apos;s evaluation</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {clinicalFields.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.key} className="rounded-lg border border-border bg-secondary/30 p-4">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">{f.label}</span>
                  </div>
                  <p className="mt-2 text-xl font-bold text-foreground">
                    {f.value !== undefined ? f.value : '—'}
                    {f.unit && f.value !== undefined && <span className="ml-1 text-xs font-normal text-muted-foreground">{f.unit}</span>}
                  </p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* SHAP Preview */}
      <Card className="mt-6 border-border shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                SHAP Explanation Preview
              </CardTitle>
              <CardDescription>Feature contributions for {patient.name}</CardDescription>
            </div>
            <Link href="/explainable-ai">
              <Button variant="ghost" size="sm">View Full XAI</Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activeShap} layout="vertical" margin={{ left: 20, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 32% 91%)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 12 }} stroke="hsl(215 16% 47%)" tickFormatter={(v) => Number(v).toFixed(2)} />
                <YAxis type="category" dataKey="feature" tick={{ fontSize: 11 }} stroke="hsl(215 16% 47%)" width={130} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid hsl(214 32% 91%)', fontSize: '13px' }} formatter={(v: number) => [Number(v).toFixed(3), 'SHAP Value']} />
                <ReferenceLine x={0} stroke="hsl(215 16% 47%)" />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {activeShap.map((entry, i) => (
                    <Cell key={i} fill={entry.value >= 0 ? 'hsl(0 84% 60%)' : 'hsl(142 71% 45%)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* LIME Preview */}
      <Card className="mt-6 border-border shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" />
                LIME Explanation Preview
              </CardTitle>
              <CardDescription>Local feature contribution rules</CardDescription>
            </div>
            <Link href="/explainable-ai">
              <Button variant="ghost" size="sm">View Full XAI</Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activeLime.map((lf, idx) => (
              <div key={lf.feature || idx} className="rounded-lg border border-border bg-secondary/30 p-3">
                <p className="text-sm font-semibold text-foreground">{lf.feature}</p>
                <p className="text-xs text-muted-foreground">{lf.condition}</p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div className={cn('h-full rounded-full', contributionColors[lf.contribution] || 'bg-primary', contributionWidths[lf.contribution] || 'w-1/2')} />
                </div>
                <p className="mt-1 text-xs font-medium text-muted-foreground">{lf.contribution}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Clinical Recommendations */}
      <Card className="mt-6 border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-primary" />
            Clinical Recommendations
          </CardTitle>
          <CardDescription>Tailored for {patient.riskLevel} risk level</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2">
            {recs.map((rec, i) => (
              <div key={i} className="flex gap-3 rounded-lg border border-border bg-secondary/30 p-3">
                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {i + 1}
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{rec.title}</p>
                  <p className="text-xs text-muted-foreground">{rec.description}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}