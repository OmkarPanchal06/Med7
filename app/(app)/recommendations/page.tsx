'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Stethoscope,
  Activity,
  Ban,
  Salad,
  Dumbbell,
  Scale,
  Heart,
  Calendar,
  AlertCircle,
  Lightbulb,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/layout/page-header';
import { RiskBadge } from '@/components/shared/risk-badge';
import { recommendationsByRisk, disclaimer } from '@/lib/data/recommendations';
import { usePredictions } from '@/hooks/use-predictions';
import type { RiskLevel } from '@/lib/types';
import { cn } from '@/lib/utils';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  stethoscope: Stethoscope,
  activity: Activity,
  ban: Ban,
  salad: Salad,
  dumbbell: Dumbbell,
  scale: Scale,
  heart: Heart,
  calendar: Calendar,
};

const riskTabs: { level: RiskLevel; color: string; bg: string }[] = [
  { level: 'High', color: 'text-destructive', bg: 'bg-destructive/10' },
  { level: 'Medium', color: 'text-warning', bg: 'bg-warning/10' },
  { level: 'Low', color: 'text-success', bg: 'bg-success/10' },
];

export default function RecommendationsPage() {
  const { latest } = usePredictions();
  const [activeRisk, setActiveRisk] = useState<RiskLevel>('High');

  // Default to the latest prediction's risk level when available
  useEffect(() => {
    if (latest) {
      setActiveRisk(latest.riskLevel);
    }
  }, [latest]);

  const recs = recommendationsByRisk[activeRisk];
  const activeTab = riskTabs.find((t) => t.level === activeRisk)!;

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <PageHeader
        title="Clinical Recommendations"
        description="Personalized healthcare guidance based on patient risk level"
      >
        <Link href="/prediction">
          <Button size="sm">
            <Activity className="mr-2 h-4 w-4" />
            New Prediction
          </Button>
        </Link>
      </PageHeader>

      {/* Latest prediction context */}
      {latest && (
        <Card className="mb-6 border-border shadow-sm">
          <CardContent className="p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <TrendingUp className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Based on your latest prediction</p>
                  <p className="text-xs text-muted-foreground">
                    Risk Score: {latest.riskScore}% · Confidence: {latest.modelConfidence}%
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Risk Level:</span>
                <RiskBadge level={latest.riskLevel} />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Risk selector */}
      <div className="mb-6 flex flex-wrap gap-2">
        {riskTabs.map((tab) => (
          <button
            key={tab.level}
            onClick={() => setActiveRisk(tab.level)}
            className={cn(
              'flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-all',
              activeRisk === tab.level
                ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                : 'border-border bg-card text-muted-foreground hover:bg-accent'
            )}
          >
            <span
              className={cn(
                'h-2 w-2 rounded-full',
                activeRisk === tab.level
                  ? 'bg-primary-foreground'
                  : tab.level === 'High'
                    ? 'bg-destructive'
                    : tab.level === 'Medium'
                      ? 'bg-warning'
                      : 'bg-success'
              )}
            />
            {tab.level} Risk
          </button>
        ))}
      </div>

      {/* Recommendations grid */}
      <div className="mb-6">
        <div className={cn('mb-4 flex items-center gap-3 rounded-lg border p-4', activeTab.bg)}>
          <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg bg-card shadow-sm')}>
            <Lightbulb className={cn('h-5 w-5', activeTab.color)} />
          </div>
          <div>
            <p className={cn('text-sm font-bold', activeTab.color)}>{activeRisk} Risk Recommendations</p>
            <p className="text-sm text-muted-foreground">
              {activeRisk === 'High' && 'Immediate action recommended — consult a healthcare professional.'}
              {activeRisk === 'Medium' && 'Proactive management — lifestyle adjustments and regular monitoring.'}
              {activeRisk === 'Low' && 'Maintain healthy habits — continue current lifestyle.'}
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {recs.map((rec, i) => {
            const Icon = iconMap[rec.icon] || Stethoscope;
            return (
              <Card key={i} className="border-border shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5">
                <CardContent className="p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg', activeTab.bg)}>
                      <Icon className={cn('h-5 w-5', activeTab.color)} />
                    </div>
                    <span className="text-xs font-bold text-muted-foreground">#{i + 1}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-foreground">{rec.title}</h3>
                  <p className="mt-1.5 text-xs text-muted-foreground">{rec.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="flex items-start gap-3 rounded-lg border border-warning/20 bg-warning/5 p-4">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
        <div>
          <p className="text-sm font-semibold text-foreground">Medical Disclaimer</p>
          <p className="mt-1 text-sm text-muted-foreground">{disclaimer}</p>
        </div>
      </div>
    </div>
  );
}
