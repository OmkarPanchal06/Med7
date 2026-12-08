'use client';

import Link from 'next/link';
import {
  Brain,
  Activity,
  ShieldCheck,
  Lightbulb,
  ArrowRight,
  Stethoscope,
  BarChart3,
  GitBranch,
  Database,
  Cpu,
  LineChart,
  Eye,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const features = [
  {
    icon: Brain,
    title: 'AI-Based Prediction',
    description: 'Predict diabetes risk based on clinical parameters using an intelligent scoring system.',
  },
  {
    icon: Eye,
    title: 'Explainable AI',
    description: 'Understand why the AI generated a specific prediction using SHAP and LIME explanations.',
  },
  {
    icon: ShieldCheck,
    title: 'Risk Assessment',
    description: 'Categorize patients into Low, Medium, and High risk levels for targeted care.',
  },
  {
    icon: Lightbulb,
    title: 'Clinical Decision Support',
    description: 'Generate personalized lifestyle and healthcare recommendations for each patient.',
  },
];

const workflow = [
  { icon: Activity, step: '01', title: 'Input Clinical Data', description: 'Enter patient parameters such as glucose, BMI, blood pressure, and age.' },
  { icon: Cpu, step: '02', title: 'AI Analysis', description: 'The system processes the data through a weighted scoring model.' },
  { icon: Brain, step: '03', title: 'Prediction & Risk', description: 'Get a diabetic/non-diabetic prediction with a risk score and category.' },
  { icon: Eye, step: '04', title: 'Explainable Insights', description: 'View SHAP and LIME explanations to understand the contributing factors.' },
  { icon: Lightbulb, step: '05', title: 'Recommendations', description: 'Receive clinical recommendations tailored to the patient\u2019s risk level.' },
];

const techStack = [
  { icon: Cpu, name: 'FastAPI & XGBoost', desc: 'Dual ML prediction pipelines' },
  { icon: Eye, name: 'TreeSHAP & LIME', desc: 'Transparent local XAI explanations' },
  { icon: BarChart3, name: 'Recharts', desc: 'Interactive visual analytics' },
  { icon: GitBranch, name: 'TypeScript & Next.js', desc: 'Type-safe App Router frontend' },
  { icon: Database, name: 'SQLite Registry', desc: 'Clinical visit history & records' },
  { icon: LineChart, name: 'Tailwind CSS', desc: 'Modern responsive clinical UI' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-border bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Stethoscope className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-foreground">Med7</span>
              <span className="ml-1 text-xs font-medium text-muted-foreground">XAI</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm">Login</Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-accent/40 via-background to-background" />
        <div className="absolute right-0 top-0 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute left-0 top-40 h-72 w-72 rounded-full bg-chart-2/5 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 md:px-6 md:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="animate-slide-up">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse-soft" />
                Clinical Decision Support System
              </div>
              <h1 className="text-4xl font-bold leading-tight tracking-tight text-foreground md:text-5xl lg:text-6xl">
                Explainable AI for{' '}
                <span className="text-primary">Diabetes Prediction</span>
              </h1>
              <p className="mt-5 max-w-lg text-lg text-muted-foreground">
                An intelligent clinical decision support system that combines machine learning predictions with transparent and understandable AI explanations.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/register">
                  <Button size="lg" className="w-full sm:w-auto">
                    Get Started
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/login">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto">
                    Explore Dashboard
                  </Button>
                </Link>
              </div>
              <div className="mt-8 flex items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  Dual-Model AI CDSS
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                  SHAP & LIME XAI
                </div>
              </div>
            </div>

            {/* CSS-based visual */}
            <div className="relative animate-fade-in">
              <div className="mx-auto max-w-md">
                <div className="rounded-2xl border border-border bg-white p-6 shadow-xl">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-destructive/40" />
                      <div className="h-3 w-3 rounded-full bg-warning/40" />
                      <div className="h-3 w-3 rounded-full bg-success/40" />
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">AI Prediction Model</span>
                  </div>
                  <div className="space-y-3">
                    <div className="rounded-lg bg-secondary/50 p-3">
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="font-medium text-muted-foreground">Glucose Level</span>
                        <span className="font-semibold text-foreground">168 mg/dL</span>
                      </div>
                      <div className="h-2 rounded-full bg-secondary">
                        <div className="h-2 rounded-full bg-primary" style={{ width: '84%' }} />
                      </div>
                    </div>
                    <div className="rounded-lg bg-secondary/50 p-3">
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="font-medium text-muted-foreground">BMI</span>
                        <span className="font-semibold text-foreground">31.5</span>
                      </div>
                      <div className="h-2 rounded-full bg-secondary">
                        <div className="h-2 rounded-full bg-warning" style={{ width: '63%' }} />
                      </div>
                    </div>
                    <div className="rounded-lg bg-secondary/50 p-3">
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="font-medium text-muted-foreground">Age</span>
                        <span className="font-semibold text-foreground">45</span>
                      </div>
                      <div className="h-2 rounded-full bg-secondary">
                        <div className="h-2 rounded-full bg-chart-2" style={{ width: '45%' }} />
                      </div>
                    </div>
                    <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-medium text-muted-foreground">Prediction</p>
                          <p className="text-lg font-bold text-destructive">High Risk</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-medium text-muted-foreground">Risk Score</p>
                          <p className="text-lg font-bold text-foreground">82%</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="absolute -bottom-4 -right-4 rounded-xl border border-border bg-white p-3 shadow-lg">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-success/10">
                      <Brain className="h-4 w-4 text-success" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-foreground">AI Confidence</p>
                      <p className="text-xs text-muted-foreground">91.4%</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-border bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
              Key Features
            </h2>
            <p className="mt-3 text-muted-foreground">
              Everything you need for transparent, AI-driven diabetes risk assessment
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <Card key={f.title} className="group border-border shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5">
                  <CardContent className="p-6">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="h-6 w-6 text-primary group-hover:text-primary-foreground" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground">{f.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{f.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-t border-border py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
              How It Works
            </h2>
            <p className="mt-3 text-muted-foreground">
              From clinical data input to explainable prediction in five steps
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-5">
            {workflow.map((w) => {
              const Icon = w.icon;
              return (
                <div key={w.step} className="relative">
                  <Card className="h-full border-border shadow-sm">
                    <CardContent className="p-6">
                      <div className="mb-3 flex items-center justify-between">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                          <Icon className="h-5 w-5 text-primary" />
                        </div>
                        <span className="text-2xl font-bold text-secondary-foreground/40">{w.step}</span>
                      </div>
                      <h3 className="text-sm font-semibold text-foreground">{w.title}</h3>
                      <p className="mt-1.5 text-xs text-muted-foreground">{w.description}</p>
                    </CardContent>
                  </Card>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Technology */}
      <section className="border-t border-border bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
              Technology Stack
            </h2>
            <p className="mt-3 text-muted-foreground">
              Built with modern, industry-standard tools
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {techStack.map((t) => {
              const Icon = t.icon;
              return (
                <div key={t.name} className="flex items-center gap-4 rounded-xl border border-border bg-secondary/30 p-4 transition-colors hover:bg-secondary/60">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border py-20">
        <div className="mx-auto max-w-4xl px-4 md:px-6">
          <div className="rounded-2xl bg-primary p-8 text-center md:p-12">
            <h2 className="text-2xl font-bold text-primary-foreground md:text-3xl">
              Ready to explore the platform?
            </h2>
            <p className="mx-auto mt-3 max-w-md text-primary-foreground/80">
              Access the full dashboard and try the AI prediction system with demo data.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link href="/login">
                <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                  Try Demo Login
                </Button>
              </Link>
              <Link href="/register">
                <Button size="lg" className="w-full bg-primary-foreground text-primary hover:bg-primary-foreground/90 sm:w-auto">
                  Create Account
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Stethoscope className="h-4 w-4 text-white" />
              </div>
              <div>
                <span className="text-sm font-bold text-foreground">Med7 XAI</span>
                <span className="ml-1 text-xs text-muted-foreground">– Explainable AI for Diabetes Prediction</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              For educational and clinical decision support demonstration purposes only.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
