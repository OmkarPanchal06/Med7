'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import {
  Users,
  AlertTriangle,
  AlertCircle,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  History,
  TrendingUp,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RiskBadge, PredictionBadge } from '@/components/shared/risk-badge';
import { PageHeader } from '@/components/layout/page-header';
import { dashboardStats, riskDistribution, monthlyTrend, recentPredictions } from '@/lib/data/dashboardData';
import { useAuth } from '@/hooks/use-auth';
import { usePredictions } from '@/hooks/use-predictions';
import { cn } from '@/lib/utils';

const statIcons = [Users, AlertTriangle, AlertCircle, ShieldCheck];

export default function DashboardPage() {
  const { profile } = useAuth();
  const { predictions } = usePredictions();

  // Compute realtime stats merged with historical baseline
  const dynamicStats = useMemo(() => {
    let newHigh = 0;
    let newMedium = 0;
    let newLow = 0;

    predictions.forEach((p) => {
      if (p.probability >= 0.6) newHigh++;
      else if (p.probability >= 0.4) newMedium++;
      else newLow++;
    });

    return [
      { ...dashboardStats[0], value: dashboardStats[0].value + predictions.length },
      { ...dashboardStats[1], value: dashboardStats[1].value + newHigh },
      { ...dashboardStats[2], value: dashboardStats[2].value + newMedium },
      { ...dashboardStats[3], value: dashboardStats[3].value + newLow },
    ];
  }, [predictions]);

  // Compute realtime risk distribution
  const dynamicRiskDistribution = useMemo(() => {
    let newHigh = 0;
    let newMedium = 0;
    let newLow = 0;

    predictions.forEach((p) => {
      if (p.probability >= 0.6) newHigh++;
      else if (p.probability >= 0.4) newMedium++;
      else newLow++;
    });

    return [
      { ...riskDistribution[0], value: riskDistribution[0].value + newLow },
      { ...riskDistribution[1], value: riskDistribution[1].value + newMedium },
      { ...riskDistribution[2], value: riskDistribution[2].value + newHigh },
    ];
  }, [predictions]);

  // Compute realtime monthly trend
  const dynamicMonthlyTrend = useMemo(() => {
    // Deep clone the baseline to avoid mutating static data
    const mergedTrend = monthlyTrend.map(item => ({ ...item }));
    
    predictions.forEach((p) => {
      // Find the month bucket (e.g. "Sep")
      const date = new Date(p.timestamp || new Date());
      const monthStr = date.toLocaleString('default', { month: 'short' });
      
      let bucket = mergedTrend.find((m) => m.month === monthStr);
      // If the bucket doesn't exist, append it
      if (!bucket) {
        bucket = { month: monthStr, predictions: 0, diabetic: 0, nonDiabetic: 0 };
        mergedTrend.push(bucket);
      }
      
      bucket.predictions += 1;
      if (p.prediction === 'Diabetic') {
        bucket.diabetic += 1;
      } else {
        bucket.nonDiabetic += 1;
      }
    });
    
    return mergedTrend;
  }, [predictions]);

  // Merge stored predictions with static recent predictions, live ones first
  const mergedRecent = useMemo(() => {
    return [
      ...predictions.slice(0, 5).map((p) => {
        let riskLvl = 'Low';
        if (p.probability >= 0.6) riskLvl = 'High';
        else if (p.probability >= 0.4) riskLvl = 'Medium';
        
        return {
          id: p.patientId || p.patient_id || 'PT-2000',
          age: p.input?.age ?? 40,
          glucose: p.input?.blood_glucose_level ?? p.input?.glucose ?? 110,
          bmi: p.input?.bmi ?? 24.5,
          prediction: (p.prediction === 'Diabetic' || (p.prediction as any) === 1) ? 'Diabetic' as const : 'Non-Diabetic' as const,
          riskLevel: riskLvl as 'Low' | 'Medium' | 'High',
        };
      }),
      ...recentPredictions,
    ].slice(0, 8);
  }, [predictions]);

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <PageHeader
        title={`Welcome back, ${profile.name}`}
        description="Here's an overview of your patient analytics and prediction activity"
      >
        <Link href="/prediction">
          <Button size="sm">
            <Activity className="mr-2 h-4 w-4" />
            New Prediction
          </Button>
        </Link>
        <Link href="/patients">
          <Button size="sm" variant="outline">
            <History className="mr-2 h-4 w-4" />
            View Patient History
          </Button>
        </Link>
      </PageHeader>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {dynamicStats.map((stat, i) => {
          const Icon = statIcons[i];
          const isUp = stat.trend === 'up';
          return (
            <Card key={stat.label} className="border-border shadow-sm transition-all hover:shadow-md">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                    <p className="mt-1 text-3xl font-bold tracking-tight text-foreground">
                      {stat.value.toLocaleString()}
                    </p>
                  </div>
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-lg',
                      i === 0 && 'bg-primary/10',
                      i === 1 && 'bg-destructive/10',
                      i === 2 && 'bg-warning/10',
                      i === 3 && 'bg-success/10'
                    )}
                  >
                    <Icon
                      className={cn(
                        'h-5 w-5',
                        i === 0 && 'text-primary',
                        i === 1 && 'text-destructive',
                        i === 2 && 'text-warning',
                        i === 3 && 'text-success'
                      )}
                    />
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-1.5 text-xs">
                  {isUp ? (
                    <ArrowUpRight className="h-3.5 w-3.5 text-success" />
                  ) : (
                    <ArrowDownRight className="h-3.5 w-3.5 text-destructive" />
                  )}
                  <span className={cn('font-medium', isUp ? 'text-success' : 'text-destructive')}>
                    {stat.change}
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Risk distribution */}
        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Diabetes Risk Distribution</CardTitle>
            <CardDescription>Patient breakdown by risk category</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dynamicRiskDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {dynamicRiskDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid hsl(214 32% 91%)',
                      fontSize: '13px',
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    wrapperStyle={{ fontSize: '13px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Monthly trend */}
        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Monthly Prediction Trend</CardTitle>
            <CardDescription>Predictions over the last 8 months</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dynamicMonthlyTrend}>
                  <defs>
                    <linearGradient id="colorPred" x1="0" y1="0" x2="0" y2="1">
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
                    fill="url(#colorPred)"
                    name="Total Predictions"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Diabetic vs Non-diabetic bar chart */}
      <Card className="mt-6 border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Diabetic vs Non-Diabetic Predictions</CardTitle>
          <CardDescription>Monthly comparison of prediction outcomes</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dynamicMonthlyTrend}>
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
                <Legend iconType="circle" wrapperStyle={{ fontSize: '13px' }} />
                <Bar dataKey="diabetic" fill="hsl(0 84% 60%)" name="Diabetic" radius={[4, 4, 0, 0]} />
                <Bar dataKey="nonDiabetic" fill="hsl(142 71% 45%)" name="Non-Diabetic" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Recent predictions */}
      <Card className="mt-6 border-border shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Recent Predictions</CardTitle>
              <CardDescription>Latest patient predictions across the system</CardDescription>
            </div>
            <Link href="/patients">
              <Button variant="ghost" size="sm">
                View All
                <TrendingUp className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Patient ID</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Age</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Glucose</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">BMI</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Prediction</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Risk Level</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground"></th>
                </tr>
              </thead>
              <tbody>
                {mergedRecent.map((p) => (
                  <tr key={p.id} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                    <td className="px-4 py-3 font-medium">
                      <Link href={`/patients/${p.id}`} className="text-primary hover:underline font-mono">
                        {p.id}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{p.age}</td>
                    <td className="px-4 py-3 text-muted-foreground">{p.glucose}</td>
                    <td className="px-4 py-3 text-muted-foreground">{p.bmi}</td>
                    <td className="px-4 py-3"><PredictionBadge prediction={p.prediction as 'Diabetic' | 'Non-Diabetic'} /></td>
                    <td className="px-4 py-3"><RiskBadge level={p.riskLevel as 'Low' | 'Medium' | 'High'} /></td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/patients/${p.id}`}>
                        <Button variant="ghost" size="sm">View</Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
