'use client';

import { useState, useEffect, useCallback } from 'react';
import type {
  RiskLevel,
  PredictionLabel,
  PatientInput,
  PatientSelfInput,
  DoctorClinicalInput,
  PatientPredictionResult,
  DoctorPredictionResult,
  ShapFeature,
  LimeFeature,
  ModelType,
} from '@/lib/types';

const PRED_KEY = 'med7_predictions';

export interface StoredPrediction {
  patientId: string;
  patient_id?: string;
  patientName?: string;
  modelType: ModelType;
  timestamp: string;
  prediction: PredictionLabel;
  riskScore: number;
  probability: number;
  riskLevel: RiskLevel;
  modelConfidence: number;
  explanation?: string;
  shapValues?: ShapFeature[];
  limeFeatures?: LimeFeature[];
  rawPatientResult?: PatientPredictionResult;
  rawDoctorResult?: DoctorPredictionResult;
  input: PatientInput;
}

export function usePredictions() {
  const [predictions, setPredictions] = useState<StoredPrediction[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    try {
      const stored = localStorage.getItem(PRED_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as StoredPrediction[];
        const withIds = parsed.map((p, i) => ({
          ...p,
          patientId: p.patientId || p.patient_id || `PT-${2000 + i}`,
          patient_id: p.patientId || p.patient_id || `PT-${2000 + i}`,
        }));
        setPredictions(withIds);
      }
    } catch {
      setPredictions([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const savePrediction = useCallback(
    (
      pred: any,
      input: PatientSelfInput | DoctorClinicalInput | PatientInput,
      modelType: ModelType = 'patient'
    ): StoredPrediction => {
      let riskScore = 0;
      let probability = 0;
      let prediction: PredictionLabel = 'Non-Diabetic';
      let riskLevel: RiskLevel = 'Low';
      let modelConfidence = 90;
      let shapValues: ShapFeature[] = [];
      let limeFeatures: LimeFeature[] = [];
      let explanation = '';

      if (modelType === 'patient' && 'risk_score' in pred) {
        const pRes = pred as PatientPredictionResult;
        probability = pRes.risk_score;
        riskScore = Math.round(pRes.risk_score * 100);
        prediction = pRes.tier === 'HIGH' ? 'Diabetic' : 'Non-Diabetic';
        riskLevel = pRes.tier === 'HIGH' ? 'High' : pRes.tier === 'MODERATE' ? 'Medium' : 'Low';
        modelConfidence = Math.round(Math.max(pRes.risk_score, 1 - pRes.risk_score) * 100);
        shapValues = pRes.factors.map((f) => ({
          feature: f.name,
          value: f.impact,
          description: `${f.value} (${f.direction} risk)`,
        }));
        explanation = pRes.report_markdown;
      } else if (modelType === 'doctor' && 'diagnosis' in pred) {
        const dRes = pred as DoctorPredictionResult;
        probability = dRes.probabilities.diabetic;
        riskScore = Math.round(dRes.probabilities.diabetic * 100);
        prediction = dRes.prediction === 1 ? 'Diabetic' : 'Non-Diabetic';
        riskLevel = dRes.probabilities.diabetic >= 0.6 ? 'High' : dRes.probabilities.diabetic >= 0.3 ? 'Medium' : 'Low';
        modelConfidence = Math.round(dRes.confidence_score * 100);
        shapValues = dRes.shap_top_drivers.map((d) => ({
          feature: d.feature.replace(/_/g, ' '),
          value: d.shap_value,
          description: d.clinical_impact,
        }));
        limeFeatures = dRes.lime_explanation_rules.map((r) => ({
          feature: r.rule,
          condition: r.rule,
          contribution: (r.weight > 0 ? (r.weight > 0.3 ? 'Strong Positive' : 'Positive') : 'Negative') as LimeFeature['contribution'],
          weight: r.weight,
        }));
        explanation = dRes.diagnosis;
      } else {
        // legacy / fallback
        probability = pred.riskScore ? pred.riskScore / 100 : pred.probability || 0;
        riskScore = pred.riskScore || Math.round(probability * 100);
        prediction = pred.prediction || (riskScore >= 50 ? 'Diabetic' : 'Non-Diabetic');
        riskLevel = pred.riskLevel || (riskScore >= 70 ? 'High' : riskScore >= 40 ? 'Medium' : 'Low');
        modelConfidence = pred.modelConfidence || 90;
        shapValues = pred.shapValues || [];
        limeFeatures = pred.limeFeatures || [];
        explanation = pred.explanation || '';
      }

      const pId = input.patient_id || `PT-${2000 + Math.floor(Math.random() * 9000)}`;
      const normalizedInput: PatientInput = {
        patient_name: input.patient_name || '',
        patient_id: pId,
        age: 'age_years' in input ? input.age_years : input.age,
        gender: 'sex' in input ? (input.sex === 1 ? 'Male' : 'Female') : (input as any).gender || 'Unknown',
        bmi: 'bmi' in input ? input.bmi : (('weight_kg' in input && 'height_cm' in input && input.height_cm > 0) ? Math.round((input.weight_kg / Math.pow(input.height_cm / 100, 2)) * 10) / 10 : 25),
        blood_glucose_level: 'blood_glucose_level' in input ? input.blood_glucose_level : undefined,
        HbA1c_level: 'HbA1c_level' in input ? input.HbA1c_level : undefined,
        hypertension: 'hypertension' in input ? input.hypertension : ('HighBP' in input ? input.HighBP : 0),
        heart_disease: 'heart_disease' in input ? input.heart_disease : ('HeartDiseaseorAttack' in input ? input.HeartDiseaseorAttack : 0),
        smoking_history: 'smoking_history' in input ? input.smoking_history : ('Smoker' in input ? (input.Smoker ? 'current' : 'never') : 'never'),
        glucose: 'blood_glucose_level' in input ? input.blood_glucose_level : undefined,
      };

      const entry: StoredPrediction = {
        patientId: pId,
        patient_id: pId,
        patientName: input.patient_name,
        modelType,
        timestamp: new Date().toISOString(),
        prediction,
        riskScore,
        probability,
        riskLevel,
        modelConfidence,
        explanation,
        shapValues,
        limeFeatures,
        rawPatientResult: modelType === 'patient' ? (pred as PatientPredictionResult) : undefined,
        rawDoctorResult: modelType === 'doctor' ? (pred as DoctorPredictionResult) : undefined,
        input: normalizedInput,
      };

      setPredictions((prev) => {
        const updated = [entry, ...prev].slice(0, 50);
        localStorage.setItem(PRED_KEY, JSON.stringify(updated));
        return updated;
      });
      return entry;
    },
    []
  );

  const clearPredictions = useCallback(() => {
    localStorage.removeItem(PRED_KEY);
    setPredictions([]);
  }, []);

  const latest = predictions[0] || null;

  return { predictions, latest, loading, savePrediction, clearPredictions, reload: load };
}
