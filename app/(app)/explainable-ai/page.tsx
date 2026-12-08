'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Brain,
  Info,
  TrendingUp,
  TrendingDown,
  Activity,
  User,
  Stethoscope,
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
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/layout/page-header';
import { shapFeatures } from '@/lib/data/shapData';
import { limeFeatures, limePrediction } from '@/lib/data/limeData';
import { usePredictions } from '@/hooks/use-predictions';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';
import type { LimeFeature, ShapFeature } from '@/lib/types';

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

export default function ExplainableAIPage() {
  const { isPatient, isDoctor, profile } = useAuth();
  const { latest, predictions } = usePredictions();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Filter prediction history by active user role
  const rolePredictions = useMemo(() => {
    if (isPatient) {
      return predictions.filter((p) => p.modelType === 'patient');
    }
    if (isDoctor) {
      return predictions.filter((p) => p.modelType === 'doctor');
    }
    return predictions;
  }, [predictions, isPatient, isDoctor]);

  // Determine which prediction to show: selected, latest role-matched, or null
  const selected = useMemo(() => {
    if (selectedId) {
      return rolePredictions.find((p) => p.timestamp === selectedId) || null;
    }
    return rolePredictions[0] || null;
  }, [selectedId, rolePredictions]);

  const isLive = !!selected;
  const isPatientModel = selected?.modelType === 'patient';
  const isDoctorModel = selected?.modelType === 'doctor';

  const shapData: ShapFeature[] =
    selected?.shapValues && selected.shapValues.length > 0
      ? selected.shapValues
      : shapFeatures;

  const limeData: LimeFeature[] =
    selected?.limeFeatures && selected.limeFeatures.length > 0
      ? selected.limeFeatures
      : limeFeatures;

  const predictionLabel = selected?.prediction || limePrediction.prediction;
  const probability = selected?.riskScore !== undefined ? selected.riskScore : limePrediction.probability;

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <PageHeader
        title="Explainable AI (XAI)"
        description="Dual-model explanation engine using SHAP and LIME for transparent clinical and self-assessment decisions"
      >
        <Link href="/prediction">
          <Button size="sm">
            <Activity className="mr-2 h-4 w-4" />
            New Assessment
          </Button>
        </Link>
      </PageHeader>

      {/* Data source indicator & Model badge */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          className={cn(
            'flex items-start gap-3 rounded-lg border p-4 flex-1',
            isLive
              ? 'border-success/20 bg-success/5'
              : 'border-primary/20 bg-primary/5'
          )}
        >
          {isLive ? (
            <>
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-success/20 text-success">
                {isPatientModel ? (
                  <User className="h-4 w-4" />
                ) : (
                  <Stethoscope className="h-4 w-4" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-foreground">
                    {isPatientModel
                      ? 'Patient Self-Assessment (XGBoost + TreeSHAP)'
                      : 'Doctor Clinical CDSS (Gradient Boosting + SHAP + LIME)'}
                  </p>
                  <span className="rounded-full bg-success/20 px-2 py-0.5 text-[10px] font-semibold text-success uppercase">
                    Live Model Output
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Patient ID: <span className="font-mono text-foreground">{selected.patientId}</span> ·
                  Diagnosis: <span className="font-semibold text-foreground">{selected.prediction}</span> ·
                  Risk Score: <span className="font-semibold text-foreground">{probability}%</span>
                </p>
              </div>
            </>
          ) : (
            <>
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold text-foreground">Simulated XAI Explanation for Demonstration</p>
                <p className="text-sm text-muted-foreground">
                  No live predictions recorded yet. The visualizations below use baseline reference data.{' '}
                  <Link href="/prediction" className="font-medium text-primary hover:underline">
                    Run an assessment
                  </Link>{' '}
                  to generate live SHAP & LIME explanations.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Prediction history selector */}
        {rolePredictions.length > 0 && (
          <select
            value={selectedId || rolePredictions[0]?.timestamp || ''}
            onChange={(e) => setSelectedId(e.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value={rolePredictions[0]?.timestamp || ''}>Latest: {rolePredictions[0]?.modelType === 'patient' ? 'Patient Model' : 'Doctor Model'} ({rolePredictions[0]?.riskScore}%)</option>
            {rolePredictions.slice(1).map((p, i) => (
              <option key={p.timestamp} value={p.timestamp}>
                #{rolePredictions.length - i - 1} · {p.modelType === 'patient' ? 'Patient' : 'Doctor'} · {p.prediction} ({p.riskScore}%)
              </option>
            ))}
          </select>
        )}
      </div>

      <Tabs defaultValue="shap" className="w-full">
        <TabsList className="mb-6 grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="shap" className="flex items-center gap-2">
            <Brain className="h-4 w-4" />
            SHAP Attribution
          </TabsTrigger>
          <TabsTrigger value="lime" className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" />
            LIME Decision Rules
          </TabsTrigger>
        </TabsList>

        {/* SHAP Tab */}
        <TabsContent value="shap" className="animate-fade-in space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="border-border shadow-sm lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg">SHAP Feature Contributions</CardTitle>
                <CardDescription>
                  {isPatientModel
                    ? 'Shapley values for self-reported lifestyle & biometric inputs'
                    : 'Shapley values for clinical biomarkers and patient history'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={shapData}
                      layout="vertical"
                      margin={{ left: 20, right: 20, top: 10, bottom: 10 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                      <XAxis
                        type="number"
                        tick={{ fontSize: 12 }}
                        stroke="hsl(var(--muted-foreground))"
                        tickFormatter={(v) => Number(v).toFixed(2)}
                      />
                      <YAxis
                        type="category"
                        dataKey="feature"
                        tick={{ fontSize: 12 }}
                        stroke="hsl(var(--muted-foreground))"
                        width={140}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '8px',
                          border: '1px solid hsl(var(--border))',
                          backgroundColor: 'hsl(var(--card))',
                          fontSize: '13px',
                        }}
                        formatter={(value: any) => [Number(value).toFixed(3), 'SHAP Value']}
                      />
                      <ReferenceLine x={0} stroke="hsl(var(--muted-foreground))" strokeWidth={1} />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                        {shapData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={entry.value >= 0 ? 'hsl(0 84% 60%)' : 'hsl(142 71% 45%)'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-4 flex items-center gap-6 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded bg-destructive" />
                    <span className="text-muted-foreground">Positive: increases diabetes risk</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded bg-success" />
                    <span className="text-muted-foreground">Negative: protective factor</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Interpreting SHAP</CardTitle>
                <CardDescription>Methodology & mathematical foundation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-3">
                  <TrendingUp className="h-5 w-5 shrink-0 text-destructive" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">Risk Drivers (+)</p>
                    <p className="text-xs text-muted-foreground">Features that push the prediction towards diabetes risk. Larger magnitude reflects greater risk amplification.</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <TrendingDown className="h-5 w-5 shrink-0 text-success" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">Protective Factors (−)</p>
                    <p className="text-xs text-muted-foreground">Features that push the prediction towards healthy status (e.g. physical activity, healthy diet, optimal BMI).</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Brain className="h-5 w-5 shrink-0 text-primary" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">TreeSHAP Additive Consistency</p>
                    <p className="text-xs text-muted-foreground">Guarantees that individual contributions sum exactly to the difference between base expected value and final score.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Render Waterfall plot if available from patient model */}
          {selected?.rawPatientResult?.shap_plot_png_base64 && (
            <Card className="border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Generated SHAP Waterfall Plot</CardTitle>
                <CardDescription>Exact visual feature-by-feature walk from prior expectation to final score</CardDescription>
              </CardHeader>
              <CardContent>
                <img
                  src={`data:image/png;base64,${selected.rawPatientResult.shap_plot_png_base64}`}
                  alt="SHAP Waterfall Plot"
                  className="w-full max-w-4xl mx-auto rounded-lg border border-border shadow-sm"
                />
              </CardContent>
            </Card>
          )}

          {/* Key factors */}
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Top Influencing Factors</CardTitle>
              <CardDescription>
                {isLive
                  ? `Most significant features identified for patient ${selected.patientId}`
                  : 'Most significant contributors identified by the baseline model'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {shapData.slice(0, 4).map((item, i) => (
                  <div key={item.feature || i} className="flex gap-3 rounded-lg border border-border bg-secondary/30 p-4">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
                      {i + 1}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{item.feature}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{item.description}</p>
                      <p className={cn(
                        "mt-1 text-xs font-semibold",
                        item.value >= 0 ? "text-destructive" : "text-success"
                      )}>
                        SHAP: {item.value >= 0 ? '+' : ''}{Number(item.value).toFixed(3)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* LIME Tab */}
        <TabsContent value="lime" className="animate-fade-in space-y-6">
          {isPatientModel && (
            <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50/70 dark:border-blue-900 dark:bg-blue-950/30 p-4">
              <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-blue-900 dark:text-blue-200">
                  Patient Self-Assessment uses SHAP Tree Attribution
                </p>
                <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                  The Patient model is driven by XGBoost with TreeSHAP explanations. LIME clinical boundary rules are computed by the Doctor Clinical CDSS model with lab biomarkers.
                  Switch to a Doctor assessment in the dropdown above or run a Doctor assessment to view clinical LIME decision rules.
                </p>
              </div>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Assessment Summary</CardTitle>
                <CardDescription>
                  {isLive ? `Live prediction for ${selected.patientId}` : 'Demo clinical prediction'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div
                  className={cn(
                    'rounded-lg border p-4',
                    predictionLabel === 'Diabetic'
                      ? 'border-destructive/20 bg-destructive/5'
                      : 'border-success/20 bg-success/5'
                  )}
                >
                  <p className="text-xs font-medium text-muted-foreground">Prediction</p>
                  <p className={cn('mt-1 text-2xl font-bold', predictionLabel === 'Diabetic' ? 'text-destructive' : 'text-success')}>
                    {predictionLabel}
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-secondary/30 p-4">
                  <p className="text-xs font-medium text-muted-foreground">Probability / Risk Score</p>
                  <p className="mt-1 text-2xl font-bold text-foreground">{probability}%</p>
                </div>
                <div className="flex items-start gap-2 rounded-lg border border-border bg-secondary/30 p-3">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <p className="text-xs text-muted-foreground">
                    LIME (Local Interpretable Model-agnostic Explanations) builds a local surrogate linear model around this specific patient vector to extract readable clinical decision rules.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border shadow-sm lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg">LIME Local Decision Rules</CardTitle>
                <CardDescription>Conditions and clinical thresholds dictating model output</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {limeData.map((lf, idx) => (
                    <div key={lf.feature || idx} className="rounded-lg border border-border bg-secondary/30 p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-foreground">{lf.feature}</p>
                          <p className="text-xs text-muted-foreground">{lf.condition}</p>
                        </div>
                        <span
                          className={cn(
                            'rounded-full px-2.5 py-0.5 text-xs font-semibold',
                            lf.contribution.includes('Positive')
                              ? 'bg-destructive/10 text-destructive'
                              : lf.contribution === 'Negative'
                                ? 'bg-success/10 text-success'
                                : 'bg-primary/10 text-primary'
                          )}
                        >
                          {lf.contribution}
                        </span>
                      </div>
                      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-secondary">
                        <div
                          className={cn(
                            'h-full rounded-full transition-all',
                            contributionColors[lf.contribution],
                            contributionWidths[lf.contribution]
                          )}
                        />
                      </div>
                      <p className="mt-1.5 text-xs text-muted-foreground">
                        Rule Weight: {lf.weight >= 0 ? '+' : ''}{Number(lf.weight).toFixed(3)}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
