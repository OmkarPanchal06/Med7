import type { ShapFeature } from '@/lib/types';

export const shapFeatures: ShapFeature[] = [
  { feature: 'Glucose', value: 0.42, description: 'Strongest contributor to increased diabetes risk.' },
  { feature: 'BMI', value: 0.21, description: 'Indicates increased metabolic risk.' },
  { feature: 'Age', value: 0.12, description: 'Higher age contributed moderately to the prediction.' },
  { feature: 'Diabetes Pedigree Function', value: 0.1, description: 'Family history contributed to increased risk.' },
  { feature: 'Blood Pressure', value: 0.05, description: 'Elevated blood pressure added minor risk.' },
  { feature: 'Insulin', value: 0.03, description: 'Insulin level had a small positive contribution.' },
  { feature: 'Pregnancies', value: 0.02, description: 'Number of pregnancies had minimal impact.' },
  { feature: 'Skin Thickness', value: 0.01, description: 'Skin thickness had negligible contribution.' },
];

export const keyFactors = [
  {
    title: 'High Glucose Level',
    description: 'Strongest contributor to increased diabetes risk.',
  },
  {
    title: 'Elevated BMI',
    description: 'Indicates increased metabolic risk.',
  },
  {
    title: 'Age',
    description: 'Higher age contributed moderately to the prediction.',
  },
  {
    title: 'Family History',
    description: 'Diabetes pedigree function contributed to increased risk.',
  },
];
