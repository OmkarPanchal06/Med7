import type { Recommendation, RiskLevel } from '@/lib/types';

export const recommendationsByRisk: Record<RiskLevel, Recommendation[]> = {
  High: [
    { title: 'Consult a Healthcare Professional', description: 'Schedule an appointment with your physician or endocrinologist as soon as possible for a comprehensive evaluation.', icon: 'stethoscope' },
    { title: 'Monitor Blood Glucose Regularly', description: 'Check your blood glucose levels daily and maintain a log to track patterns and fluctuations.', icon: 'activity' },
    { title: 'Reduce Sugar and Processed Food Intake', description: 'Eliminate refined sugars, sugary beverages, and highly processed foods from your daily diet.', icon: 'ban' },
    { title: 'Follow a Balanced Diabetic-Friendly Diet', description: 'Adopt a diet rich in whole grains, lean proteins, vegetables, and healthy fats with controlled portions.', icon: 'salad' },
    { title: 'Perform Regular Physical Activity', description: 'Engage in at least 30 minutes of moderate exercise such as brisk walking, swimming, or cycling, 5 days a week.', icon: 'dumbbell' },
    { title: 'Maintain a Healthy Body Weight', description: 'Work towards achieving and sustaining a BMI within the healthy range through diet and exercise.', icon: 'scale' },
  ],
  Medium: [
    { title: 'Monitor Glucose Levels Periodically', description: 'Check your blood glucose every few weeks and keep a record for your healthcare provider.', icon: 'activity' },
    { title: 'Improve Diet Quality', description: 'Reduce intake of refined carbohydrates and increase consumption of fiber-rich whole foods.', icon: 'salad' },
    { title: 'Increase Physical Activity', description: 'Aim for at least 150 minutes of moderate-intensity exercise per week to improve insulin sensitivity.', icon: 'dumbbell' },
    { title: 'Maintain Healthy BMI', description: 'Track your weight regularly and make lifestyle adjustments to stay within a healthy BMI range.', icon: 'scale' },
    { title: 'Schedule Regular Health Checkups', description: 'Visit your healthcare provider every 3–6 months for routine screening and risk reassessment.', icon: 'stethoscope' },
  ],
  Low: [
    { title: 'Maintain a Healthy Lifestyle', description: 'Continue your current healthy habits including balanced nutrition and regular physical activity.', icon: 'heart' },
    { title: 'Continue Regular Exercise', description: 'Sustain at least 150 minutes of moderate exercise weekly to preserve your low-risk status.', icon: 'dumbbell' },
    { title: 'Follow a Balanced Diet', description: 'Keep eating a variety of whole grains, lean proteins, fruits, and vegetables in appropriate portions.', icon: 'salad' },
    { title: 'Monitor Health Parameters During Routine Checkups', description: 'Include blood glucose and BMI checks in your annual physical examination.', icon: 'activity' },
  ],
};

export const disclaimer =
  'This application is intended for educational and clinical decision support demonstration purposes only. It does not replace professional medical diagnosis.';
