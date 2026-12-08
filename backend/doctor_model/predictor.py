import os
import joblib
import numpy as np
import pandas as pd
import lime
import lime.lime_tabular
import shap

class DiabetesCDSSPredictor:
    """
    Clinical Decision Support System (CDSS) Predictor.
    Loads trained pipeline and computes real-time predictions with LIME & SHAP explanations.
    """
    def __init__(self, artifacts_dir=None):
        if artifacts_dir is None:
            artifacts_dir = os.path.join(os.path.dirname(__file__), "artifacts")
            
        pipeline_path = os.path.join(artifacts_dir, "model_pipeline.joblib")
        sample_path = os.path.join(artifacts_dir, "training_sample_raw.joblib")
        
        if not os.path.exists(pipeline_path) or not os.path.exists(sample_path):
            raise FileNotFoundError(
                f"Artifacts missing in '{artifacts_dir}'. Run train.py first to generate model artifacts."
            )
            
        self.pipeline = joblib.load(pipeline_path)
        self.background_sample = joblib.load(sample_path)
        
        self.preprocessor = self.pipeline.named_steps['preprocessor']
        self.classifier = self.pipeline.named_steps['classifier']
        
        num_features = ['age', 'bmi', 'HbA1c_level', 'blood_glucose_level']
        cat_features = ['gender', 'smoking_history']
        binary_features = ['hypertension', 'heart_disease']
        
        cat_encoded_names = list(
            self.preprocessor.named_transformers_['cat'].get_feature_names_out(cat_features)
        )
        self.feature_names = num_features + cat_encoded_names + binary_features
        
        # Prepare background baseline for explainers
        self.X_background_transformed = self.preprocessor.transform(self.background_sample)
        
        # Initialize LIME Explainer with quartile discretization
        self.lime_explainer = lime.lime_tabular.LimeTabularExplainer(
            training_data=np.array(self.X_background_transformed),
            feature_names=self.feature_names,
            class_names=['Healthy', 'Diabetic'],
            mode='classification',
            discretize_continuous=True,
            discretizer='quartile',
            random_state=42
        )
        
        # Initialize SHAP TreeExplainer
        self.shap_explainer = shap.TreeExplainer(self.classifier)

    def predict(self, patient_data, num_drivers=5):
        """
        Args:
            patient_data: dict or single-row DataFrame containing raw biomarkers:
                          gender, age, hypertension, heart_disease, smoking_history,
                          bmi, HbA1c_level, blood_glucose_level.
            num_drivers: Number of top contributing factors to return.
        Returns:
            dict containing prediction flag, probabilities, LIME decision rules, and SHAP drivers.
        """
        if isinstance(patient_data, dict):
            df_patient = pd.DataFrame([patient_data])
        else:
            df_patient = patient_data.copy()
            
        pred = int(self.pipeline.predict(df_patient)[0])
        probabilities = self.pipeline.predict_proba(df_patient)[0]
        transformed_vector = self.preprocessor.transform(df_patient)[0]
        
        # Generate LIME Rules
        lime_exp = self.lime_explainer.explain_instance(
            data_row=transformed_vector,
            predict_fn=self.classifier.predict_proba,
            num_features=num_drivers,
            num_samples=1000
        )
        lime_rules = [
            {
                "rule": rule,
                "weight": round(float(weight), 4),
                "clinical_impact": "Increases Diabetic Risk" if weight > 0 else "Lowers Diabetic Risk"
            }
            for rule, weight in lime_exp.as_list()
        ]
        
        # Generate SHAP Drivers (log-odds impact)
        shap_vals = self.shap_explainer.shap_values(transformed_vector.reshape(1, -1))[0]
        shap_contributions = [
            {
                "feature": self.feature_names[i],
                "shap_value": round(float(shap_vals[i]), 4),
                "clinical_impact": "Increases Diabetic Risk" if shap_vals[i] > 0 else "Lowers Diabetic Risk"
            }
            for i in range(len(self.feature_names))
        ]
        shap_contributions.sort(key=lambda x: abs(x["shap_value"]), reverse=True)
        
        return {
            "prediction": pred,
            "diagnosis": "Diabetic Risk Detected" if pred == 1 else "Healthy / Low Risk",
            "confidence_score": round(float(probabilities[pred]), 4),
            "probabilities": {
                "healthy": round(float(probabilities[0]), 4),
                "diabetic": round(float(probabilities[1]), 4)
            },
            "lime_explanation_rules": lime_rules,
            "shap_top_drivers": shap_contributions[:num_drivers]
        }
