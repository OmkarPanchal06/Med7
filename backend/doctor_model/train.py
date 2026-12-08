import os
import joblib
import pandas as pd
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import MinMaxScaler, OneHotEncoder
from sklearn.ensemble import GradientBoostingClassifier

def train_and_export_pipeline(data_path="diabetes_prediction_dataset.csv", output_dir=None):
    if output_dir is None:
        output_dir = os.path.join(os.path.dirname(__file__), "artifacts")
    os.makedirs(output_dir, exist_ok=True)
    
    # 1. Ingest Data
    df = pd.read_csv(data_path)
    
    # 2. Preprocess & Clean
    df = df.drop_duplicates()
    df = df[(df['smoking_history'] != 'No Info') & (df['gender'] != 'Other')].copy()
    df['smoking_history'] = df['smoking_history'].replace({'not current': 'former', 'ever': 'former'})
    
    # 3. Random Undersampling for Balanced Class Distribution
    df_0 = df[df['diabetes'] == 0]
    df_1 = df[df['diabetes'] == 1]
    df_balanced = pd.concat([
        df_0.sample(n=len(df_1), random_state=42), 
        df_1
    ]).sample(frac=1, random_state=42).reset_index(drop=True)
    
    X = df_balanced.drop('diabetes', axis=1)
    y = df_balanced['diabetes']
    
    # 4. Pipeline Column Definitions
    num_features = ['age', 'bmi', 'HbA1c_level', 'blood_glucose_level']
    cat_features = ['gender', 'smoking_history']
    binary_features = ['hypertension', 'heart_disease']
    
    preprocessor = ColumnTransformer(
        transformers=[
            ('num', MinMaxScaler(), num_features),
            ('cat', OneHotEncoder(drop='first', sparse_output=False, handle_unknown='ignore'), cat_features),
            ('pass', 'passthrough', binary_features)
        ]
    )
    
    pipeline = Pipeline(steps=[
        ('preprocessor', preprocessor),
        ('classifier', GradientBoostingClassifier(random_state=42))
    ])
    
    print("Fitting Gradient Boosting Pipeline...")
    pipeline.fit(X, y)
    
    # 5. Persist artifacts
    pipeline_path = os.path.join(output_dir, "model_pipeline.joblib")
    sample_path = os.path.join(output_dir, "training_sample_raw.joblib")
    
    joblib.dump(pipeline, pipeline_path)
    # Save a background sample to calibrate LIME/SHAP without saving the full CSV
    joblib.dump(X.sample(n=min(1000, len(X)), random_state=42), sample_path)
    
    print(f"Pipeline saved to: {pipeline_path}")
    print(f"Background sample saved to: {sample_path}")
    return pipeline

if __name__ == "__main__":
    train_and_export_pipeline()
