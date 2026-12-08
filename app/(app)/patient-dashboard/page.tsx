'use client';

import Link from 'next/link';
import {
  Activity,
  Brain,
  Lightbulb,
  HeartPulse,
  TrendingUp,
  Calendar,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RiskBadge, PredictionBadge } from '@/components/shared/risk-badge';
import { CircularProgress } from '@/components/shared/circular-progress';
import { PageHeader } from '@/components/layout/page-header';
import { useAuth } from '@/hooks/use-auth';
import { usePredictions } from '@/hooks/use-predictions';
import { patients } from '@/lib/data/patients';
import { monthlyTrend } from '@/lib/data/dashboardData';
import { recommendationsByRisk } from '@/lib/data/recommendations';
import { cn } from '@/lib/utils';
import type { Recommendation, RiskLevel } from '@/lib/types';

// The patient dashboard uses the first static patient as the "current patient" demo
const currentPatient = patients[0];

export default function PatientDashboardPage() {
  const { profile } = useAuth();
  const { latest, predictions } = usePredictions();

  // Use the latest prediction if available, otherwise fall back to the demo patient
  const displayPrediction = latest || {
    prediction: currentPatient.prediction as 'Diabetic' | 'Non-Diabetic',
    riskScore: currentPatient.riskScore,
    riskLevel: currentPatient.riskLevel,
    modelConfidence: currentPatient.modelConfidence,
    shapValues: [],
    limeFeatures: [],
    explanation: 'View your AI explanation for more details.',
  };

  const currentRiskLevel = (displayPrediction.riskLevel as RiskLevel) || 'Low';
  const recs = recommendationsByRisk[currentRiskLevel] || recommendationsByRisk.Low;
  const recentCount = predictions.length;

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <PageHeader
        title={`Hello, ${profile.name}`}
        description="Your personal health dashboard and diabetes risk overview"
      >
        <Link href="/prediction">
          <Button size="sm">
            <Activity className="mr-2 h-4 w-4" />
            New Risk Assessment
          </Button>
        </Link>
      </PageHeader>

      {/* Risk summary card */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="border-border shadow-sm lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <HeartPulse className="h-5 w-5 text-primary" />
              Your Latest Risk Assessment
            </CardTitle>
            <CardDescription>
              {latest
                ? 'Based on your most recent prediction'
                : 'Demo data — make a prediction to see your real results'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center gap-6 md:flex-row md:gap-10">
              <CircularProgress value={displayPrediction.riskScore} label="Risk Score" />
              <div className="flex-1 space-y-3 w-full">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-border bg-secondary/30 p-4">
                    <p className="text-xs font-medium text-muted-foreground">Prediction</p>
                    <div className="mt-1.5"><PredictionBadge prediction={displayPrediction.prediction} /></div>
                  </div>
                  <div className="rounded-lg border border-border bg-secondary/30 p-4">
                    <p className="text-xs font-medium text-muted-foreground">Risk Category</p>
                    <div className="mt-1.5"><RiskBadge level={displayPrediction.riskLevel} /></div>
                  </div>
                </div>
                <div className="rounded-lg border border-border bg-secondary/30 p-4">
                  <p className="text-xs font-medium text-muted-foreground">Model Confidence</p>
                  <p className="mt-1 text-lg font-bold text-foreground">{displayPrediction.modelConfidence}%</p>
                </div>
                {latest && (
                  <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
                    <p className="text-xs text-muted-foreground">{displayPrediction.explanation}</p>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick actions */}
        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
            <CardDescription>Explore your health insights</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/prediction" className="block">
              <Button variant="outline" className="w-full justify-start">
                <Activity className="mr-2 h-4 w-4" />
                Take Risk Assessment
              </Button>
            </Link>
            <Link href="/explainable-ai" className="block">
              <Button variant="outline" className="w-full justify-start">
                <Brain className="mr-2 h-4 w-4" />
                View AI Explanation
              </Button>
            </Link>
            <Link href="/recommendations" className="block">
              <Button variant="outline" className="w-full justify-start">
                <Lightbulb className="mr-2 h-4 w-4" />
                My Recommendations
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Stat cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Card className="border-border shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Assessments Taken</p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-foreground">{recentCount}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Current Risk Level</p>
                <div className="mt-1.5"><RiskBadge level={displayPrediction.riskLevel} /></div>
              </div>
              <div
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-lg',
                  displayPrediction.riskLevel === 'High'
                    ? 'bg-destructive/10'
                    : displayPrediction.riskLevel === 'Medium'
                      ? 'bg-warning/10'
                      : 'bg-success/10'
                )}
              >
                <TrendingUp
                  className={cn(
                    'h-5 w-5',
                    displayPrediction.riskLevel === 'High'
                      ? 'text-destructive'
                      : displayPrediction.riskLevel === 'Medium'
                        ? 'text-warning'
                        : 'text-success'
                  )}
                />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Model Confidence</p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-foreground">{displayPrediction.modelConfidence}%</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Brain className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Prediction history */}
      {predictions.length > 0 && (
        <Card className="mt-6 border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">My Assessment History</CardTitle>
            <CardDescription>Your recent diabetes risk assessments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Model</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">BMI</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Prediction</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Risk Score</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Risk Level</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground"></th>
                  </tr>
                </thead>
                <tbody>
                  {predictions.slice(0, 5).map((p) => (
                    <tr key={p.timestamp} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                      <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{p.timestamp.split('T')[0]}</td>
                      <td className="px-4 py-3 text-muted-foreground text-xs capitalize">{p.modelType || 'Patient'}</td>
                      <td className="px-4 py-3 text-muted-foreground">{p.input?.bmi || '—'}</td>
                      <td className="px-4 py-3"><PredictionBadge prediction={p.prediction} /></td>
                      <td className="px-4 py-3 font-medium text-foreground">{p.riskScore}%</td>
                      <td className="px-4 py-3"><RiskBadge level={p.riskLevel} /></td>
                      <td className="px-4 py-3 text-right">
                        <Link href="/explainable-ai">
                          <Button variant="ghost" size="sm">
                            <Brain className="mr-1.5 h-3.5 w-3.5" />
                            View XAI
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Monthly trend */}
      <Card className="mt-6 border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Assessment Activity Trend</CardTitle>
          <CardDescription>Monthly prediction activity across the platform</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrend}>
                <defs>
                  <linearGradient id="colorPatientPred" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(211 100% 36%)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(211 100% 36%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214 32% 91%)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="hsl(215 16% 47%)" />
                <YAxis tick={{ fontSize: 12 }} stroke="hsl(215 16% 47%)" />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid hsl(214 32% 91%)',
                    fontSize: '13px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="predictions"
                  stroke="hsl(211 100% 36%)"
                  strokeWidth={2}
                  fill="url(#colorPatientPred)"
                  name="Total Predictions"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Quick recommendations preview */}
      <Card className="mt-6 border-border shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-primary" />
                Recommendations For You
              </CardTitle>
              <CardDescription>Based on your {displayPrediction.riskLevel} risk level</CardDescription>
            </div>
            <Link href="/recommendations">
              <Button variant="ghost" size="sm">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2">
            {recs.slice(0, 4).map((rec: Recommendation, i: number) => (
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

      {/* Medical disclaimer */}
      <div className="mt-6 flex items-start gap-3 rounded-lg border border-warning/20 bg-warning/5 p-4">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
        <div>
          <p className="text-sm font-semibold text-foreground">Medical Disclaimer</p>
          <p className="mt-1 text-sm text-muted-foreground">
            This application is intended for educational and clinical decision support demonstration purposes only. It does not replace professional medical diagnosis.
          </p>
        </div>
      </div>
    </div>
  );
}
