import type { LimeFeature } from '@/lib/types';

export const limeFeatures: LimeFeature[] = [
  { feature: 'Glucose', condition: 'Glucose > 140', contribution: 'Strong Positive', weight: 0.42 },
  { feature: 'BMI', condition: 'BMI > 30', contribution: 'Positive', weight: 0.21 },
  { feature: 'Age', condition: 'Age > 45', contribution: 'Moderate Positive', weight: 0.12 },
  { feature: 'Blood Pressure', condition: 'BP > 80', contribution: 'Slight Positive', weight: 0.05 },
  { feature: 'Insulin', condition: 'Insulin > 120', contribution: 'Minor', weight: 0.03 },
];

export const limePrediction = {
  prediction: 'Diabetic',
  probability: 82,
};
