'use client';

import {
  Target,
  Brain,
  ShieldCheck,
  Eye,
  Lightbulb,
  BarChart3,
  GitBranch,
  Cpu,
  Database,
  Code2,
  Layers,
  CheckCircle2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PageHeader } from '@/components/layout/page-header';

const objectives = [
  { icon: Target, title: 'Dual-Path Prediction', description: 'Dual ML pathways tailored for patient lifestyle self-triage and doctor biomarker-based diagnosis.' },
  { icon: ShieldCheck, title: 'Classify Risk Categories', description: 'Categorize individuals into Low, Moderate/Medium, and High risk tiers for targeted clinical care.' },
  { icon: Eye, title: 'Understandable AI Explanations', description: 'Eliminate black-box decisions through transparent TreeSHAP attributions and LIME local rules.' },
  { icon: Brain, title: 'Dual XAI: SHAP & LIME', description: 'SHAP computes feature attributions and waterfall steps; LIME extracts human-readable decision rules.' },
  { icon: Lightbulb, title: 'Personalized Lifestyle Action', description: 'Generate counterfactual lifestyle action plans showing score reductions for modifiable habits.' },
];

const techStack = [
  { icon: Cpu, name: 'FastAPI Backend', desc: 'High-performance Python ASGI server' },
  { icon: Code2, name: 'XGBoost & Scikit-learn', desc: 'Trained gradient boosted risk models' },
  { icon: Brain, name: 'SHAP (TreeSHAP)', desc: 'Additive feature attribution & waterfall plots' },
  { icon: Eye, name: 'LIME Engine', desc: 'Local surrogate clinical boundary rules' },
  { icon: Database, name: 'SQLite DB', desc: 'Patient registry, visits, and doctor precautions' },
  { icon: GitBranch, name: 'Next.js 13 & TypeScript', desc: 'Modern React App Router frontend' },
  { icon: BarChart3, name: 'Recharts', desc: 'Interactive clinical data visualizations' },
  { icon: Layers, name: 'Tailwind CSS', desc: 'Accessible, responsive healthcare UI' },
];

export default function AboutPage() {
  return (
    <div className="p-4 md:p-6 lg:p-8">
      <PageHeader
        title="About the Project"
        description="Explainable AI-Based Diabetes Prediction for Clinical Decision Support"
      />

      <div className="mx-auto max-w-4xl space-y-6">
        {/* Problem Statement */}
        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Problem Statement</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Traditional machine learning systems often provide predictions without explaining the reasons behind them. This lack of transparency makes it difficult for healthcare professionals to trust and act on AI-generated insights. This project demonstrates how Explainable AI (XAI) techniques can improve transparency and interpretability in diabetes prediction systems, enabling clinicians to understand the contributing factors behind each prediction.
            </p>
          </CardContent>
        </Card>

        {/* Objectives */}
        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Objectives</CardTitle>
            <CardDescription>What this project aims to achieve</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              {objectives.map((obj) => {
                const Icon = obj.icon;
                return (
                  <div key={obj.title} className="flex gap-3 rounded-lg border border-border bg-secondary/30 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{obj.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{obj.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Technology Stack */}
        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Technology Stack</CardTitle>
            <CardDescription>Tools and technologies used in this project</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {techStack.map((t) => {
                const Icon = t.icon;
                return (
                  <div key={t.name} className="flex items-center gap-3 rounded-lg border border-border bg-secondary/30 p-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                      <Icon className="h-4.5 w-4.5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Dual ML Architecture */}
        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Dual-Model Architecture</CardTitle>
            <CardDescription>Tailored clinical & lifestyle pathways</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Med7 operates on a <strong className="text-foreground">dual-model ML architecture</strong> served via high-performance FastAPI backend:
            </p>
            <div className="space-y-3">
              {[
                { label: 'Patient Self-Assessment (XGBoost)', desc: 'Trained on CDC BRFSS lifestyle surveys. Takes non-invasive inputs (physical activity, fruit/veg intake, BMI, smoking, blood pressure). Outputs risk tier, SHAP waterfall plot, and counterfactual advice showing score reduction per habit.' },
                { label: 'Doctor Clinical CDSS (Gradient Boosting)', desc: 'Trained on clinical laboratory records. Considers fasting blood glucose, HbA1c %, BMI, age, and hypertension. Computes medical-grade classification with dual SHAP top drivers and LIME boundary decision rules.' },
                { label: 'Local Interpretable Explanations (LIME)', desc: 'Surrogate interpretable models that approximate the complex ensemble locally around the patient vector to yield transparent boolean rules (e.g. HbA1c > 6.5).' },
                { label: 'TreeSHAP Additive Consistency', desc: 'Game-theoretic attribution that fairly calculates each factor’s marginal risk contribution compared to the baseline population expectation.' },
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-3 rounded-lg border border-border bg-secondary/30 p-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
              <p className="text-sm font-semibold text-foreground">Risk Tiers & Decision Boundaries</p>
              <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                <li><strong className="text-success">Low Risk (0–39%):</strong> Routine lifestyle maintenance, wellness triage</li>
                <li><strong className="text-warning">Moderate Risk (40–59%):</strong> Preventive interventions, lifestyle modifications</li>
                <li><strong className="text-destructive">High Risk (≥60%):</strong> Immediate clinical consultation, diagnostic lab confirmation</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Clinical Decision Support Pipeline */}
        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Clinical Workflow Integration</CardTitle>
            <CardDescription>End-to-end data pipeline from evaluation to persistence</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              How clinical and patient evaluations flow through the system:
            </p>
            <div className="space-y-3">
              {[
                { step: '1', title: 'Input Collection', desc: 'Patients report lifestyle flags; clinicians enter laboratory biomarkers with strict input validation.' },
                { step: '2', title: 'Model Inference', desc: 'FastAPI invokes the respective pipeline in Python, evaluating the pre-trained models with zero black-box opacity.' },
                { step: '3', title: 'XAI Attribution', desc: 'SHAP calculates waterfall attribution vectors while LIME extracts human-readable boundary rules.' },
                { step: '4', title: 'Database Persistence', desc: 'SQLite stores patient visit histories, predictions, model probabilities, and doctor clinical precautions.' },
              ].map((item) => (
                <div key={item.step} className="flex gap-3 rounded-lg border border-border bg-secondary/30 p-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {item.step}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
