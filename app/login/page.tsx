'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Stethoscope, Mail, Lock, ArrowRight, AlertCircle, UserCircle, KeyRound, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAuth, DEMO_ACCOUNTS } from '@/hooks/use-auth';
import type { UserRole } from '@/lib/types';
import { cn } from '@/lib/utils';

export default function LoginPage() {
  const isDev = process.env.NODE_ENV === 'development';
  const isDemoMode = isDev || process.env.NEXT_PUBLIC_DEMO_MODE === 'true';
  const [userType, setUserType] = useState<UserRole>('doctor');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleFillDemo = (type: UserRole) => {
    if (!isDemoMode) return;
    setUserType(type);
    setError('');
    if (type === 'doctor') {
      setEmail(DEMO_ACCOUNTS['doctor@med7.com'].email);
      setPassword(DEMO_ACCOUNTS['doctor@med7.com'].password);
    } else {
      setEmail(DEMO_ACCOUNTS['patient@med7.com'].email);
      setPassword(DEMO_ACCOUNTS['patient@med7.com'].password);
    }
  };

  const handleDirectDemoLogin = async (type: UserRole) => {
    if (!isDemoMode) return;
    setLoading(true);
    setError('');
    const target = type === 'doctor' ? DEMO_ACCOUNTS['doctor@med7.com'] : DEMO_ACCOUNTS['patient@med7.com'];
    const res = await login(target.email, target.password, type);
    setLoading(false);
    if (res.success) {
      router.push(type === 'patient' ? '/patient-dashboard' : '/dashboard');
    } else {
      setError(res.error || 'Failed to log in with demo account.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    const res = await login(email, password, userType);
    setLoading(false);

    if (!res.success) {
      setError(res.error || 'Invalid credentials.');
    } else {
      const destination = res.profile?.userType === 'patient' ? '/patient-dashboard' : '/dashboard';
      router.push(destination);
    }
  };

  const switchUserType = (type: UserRole) => {
    setUserType(type);
    setError('');
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Left decorative branding panel */}
      <div className="relative hidden w-1/2 flex-col justify-between bg-primary p-12 lg:flex">
        <div className="absolute inset-0 bg-gradient-to-br from-primary to-primary/80" />
        <div className="absolute right-0 top-0 h-96 w-96 rounded-full bg-white/5 blur-3xl" />
        <div className="relative">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white">
              <Stethoscope className="h-5 w-5 text-primary" />
            </div>
            <span className="text-lg font-bold text-white">Med7 XAI</span>
          </Link>
        </div>
        <div className="relative">
          <h2 className="text-3xl font-bold leading-tight text-white">
            Explainable AI for<br />Diabetes Prediction
          </h2>
          <p className="mt-4 max-w-md text-white/80">
            An intelligent clinical decision support system serving both patients and clinicians with transparent SHAP and LIME explanations.
          </p>
          <div className="mt-8 space-y-3">
            {[
              'Dual ML architecture (Patient & Doctor models)',
              'SHAP waterfall plots & LIME decision rules',
              'Personalized diet & lifestyle action plans',
            ].map((t) => (
              <div key={t} className="flex items-center gap-2 text-white/90">
                <div className="h-1.5 w-1.5 rounded-full bg-white/60" />
                <span className="text-sm">{t}</span>
              </div>
            ))}
          </div>
        </div>
        {isDemoMode && (
          <div className="relative text-xs text-white/60">
            Demo Mode · Static credentials enabled for instant access.
          </div>
        )}
      </div>

      {/* Right form panel */}
      <div className="flex w-full flex-col items-center justify-center px-4 py-8 lg:w-1/2">
        <div className="w-full max-w-md">
          {/* Visible Demo Banner */}
          {isDemoMode && (
            <div className="mb-4 flex items-center gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs font-medium text-amber-800 dark:text-amber-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>Demo project. Do not enter real medical data.</span>
            </div>
          )}

          <div className="mb-6 lg:hidden">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                <Stethoscope className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-bold text-foreground">Med7 XAI</span>
            </Link>
          </div>

          {/* Quick Demo Access Card */}
          {isDemoMode && (
            <div className="mb-6 rounded-xl border border-primary/20 bg-primary/5 p-4 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                <Sparkles className="h-4 w-4" />
                Static Demo Accounts
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Click any role below to prefill or sign in immediately:
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleFillDemo('doctor')}
                  className={cn(
                    'flex flex-col items-start rounded-lg border p-2.5 text-left text-xs transition-all',
                    userType === 'doctor'
                      ? 'border-primary bg-primary/10 shadow-sm'
                      : 'border-border bg-card hover:border-primary/40'
                  )}
                >
                  <span className="font-semibold text-foreground flex items-center gap-1">
                    <Stethoscope className="h-3.5 w-3.5 text-primary" /> Doctor
                  </span>
                  <span className="mt-1 font-mono text-[11px] text-muted-foreground">doctor@med7.com</span>
                  <span className="font-mono text-[11px] text-muted-foreground">doctor123</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleFillDemo('patient')}
                  className={cn(
                    'flex flex-col items-start rounded-lg border p-2.5 text-left text-xs transition-all',
                    userType === 'patient'
                      ? 'border-primary bg-primary/10 shadow-sm'
                      : 'border-border bg-card hover:border-primary/40'
                  )}
                >
                  <span className="font-semibold text-foreground flex items-center gap-1">
                    <UserCircle className="h-3.5 w-3.5 text-primary" /> Patient
                  </span>
                  <span className="mt-1 font-mono text-[11px] text-muted-foreground">patient@med7.com</span>
                  <span className="font-mono text-[11px] text-muted-foreground">patient123</span>
                </button>
              </div>

              <div className="mt-3 flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => handleDirectDemoLogin('doctor')}
                  disabled={loading}
                >
                  1-Click as Doctor
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => handleDirectDemoLogin('patient')}
                  disabled={loading}
                >
                  1-Click as Patient
                </Button>
              </div>
            </div>
          )}

          {/* User type toggle */}
          <div className="mb-4 grid grid-cols-2 gap-2 rounded-lg border border-border bg-secondary/30 p-1">
            <button
              onClick={() => switchUserType('doctor')}
              className={cn(
                'flex items-center justify-center gap-2 rounded-md py-2.5 text-sm font-medium transition-all',
                userType === 'doctor'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Stethoscope className="h-4 w-4" />
              Doctor Portal
            </button>
            <button
              onClick={() => switchUserType('patient')}
              className={cn(
                'flex items-center justify-center gap-2 rounded-md py-2.5 text-sm font-medium transition-all',
                userType === 'patient'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <UserCircle className="h-4 w-4" />
              Patient Portal
            </button>
          </div>

          <Card className="border-border shadow-lg">
            <CardHeader className="space-y-1">
              <CardTitle className="text-2xl flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-primary" />
                {userType === 'doctor' ? 'Doctor Sign In' : 'Patient Sign In'}
              </CardTitle>
              <CardDescription>
                Enter your demo credentials or custom account
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {error}
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email">Email or User ID</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="email"
                      type="text"
                      placeholder="you@example.com"
                      className="pl-9 font-mono text-sm"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="Enter your password"
                      className="pl-9 font-mono text-sm"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                      Signing in...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      Sign In
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  )}
                </Button>
              </form>

              <p className="mt-6 text-center text-sm text-muted-foreground">
                Want to register a new profile?{' '}
                <Link href="/register" className="font-medium text-primary hover:underline">
                  Register here
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
