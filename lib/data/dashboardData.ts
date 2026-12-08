import type { DashboardStat } from '@/lib/types';

export const dashboardStats: DashboardStat[] = [
  { label: 'Total Patients', value: 1248, change: '+12% this month', trend: 'up' },
  { label: 'High Risk Patients', value: 186, change: '+8% this month', trend: 'up' },
  { label: 'Medium Risk Patients', value: 342, change: '+3% this month', trend: 'up' },
  { label: 'Low Risk Patients', value: 720, change: '-2% this month', trend: 'down' },
];

export const riskDistribution = [
  { name: 'Low Risk', value: 720, color: 'hsl(142 71% 45%)' },
  { name: 'Medium Risk', value: 342, color: 'hsl(38 92% 50%)' },
  { name: 'High Risk', value: 186, color: 'hsl(0 84% 60%)' },
];

export const monthlyTrend = [
  { month: 'Jan', predictions: 145, diabetic: 42, nonDiabetic: 103 },
  { month: 'Feb', predictions: 168, diabetic: 51, nonDiabetic: 117 },
  { month: 'Mar', predictions: 192, diabetic: 58, nonDiabetic: 134 },
  { month: 'Apr', predictions: 178, diabetic: 49, nonDiabetic: 129 },
  { month: 'May', predictions: 215, diabetic: 67, nonDiabetic: 148 },
  { month: 'Jun', predictions: 234, diabetic: 72, nonDiabetic: 162 },
  { month: 'Jul', predictions: 256, diabetic: 81, nonDiabetic: 175 },
  { month: 'Aug', predictions: 278, diabetic: 88, nonDiabetic: 190 },
];

export const recentPredictions = [
  {
    id: 'PT-1001',
    age: 45,
    glucose: 168,
    bmi: 31.5,
    prediction: 'Diabetic',
    riskLevel: 'High',
  },
  {
    id: 'PT-1002',
    age: 29,
    glucose: 110,
    bmi: 24.2,
    prediction: 'Non-Diabetic',
    riskLevel: 'Low',
  },
  {
    id: 'PT-1003',
    age: 52,
    glucose: 145,
    bmi: 29.8,
    prediction: 'Diabetic',
    riskLevel: 'Medium',
  },
  {
    id: 'PT-1004',
    age: 38,
    glucose: 132,
    bmi: 27.1,
    prediction: 'Non-Diabetic',
    riskLevel: 'Low',
  },
  {
    id: 'PT-1005',
    age: 61,
    glucose: 180,
    bmi: 34.6,
    prediction: 'Diabetic',
    riskLevel: 'High',
  },
];
