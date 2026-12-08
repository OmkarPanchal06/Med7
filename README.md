# Med7 – Explainable AI-Based Diabetes Prediction Platform

[![Next.js](https://img.shields.io/badge/Next.js-13.5-black?logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![XGBoost](https://img.shields.io/badge/XGBoost-2.0-eb4034)](https://xgboost.readthedocs.io/)
[![SHAP](https://img.shields.io/badge/XAI-SHAP%20%26%20LIME-blue)](https://shap.readthedocs.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2-3178C6?logo=typescript)](https://www.typescriptlang.org/)

> **Med7** is an Explainable AI (XAI) clinical decision support and lifestyle triage platform for Type 2 diabetes risk prediction. Every prediction is backed by transparent feature contribution breakdowns using **SHAP** and **LIME**.

---

## 📖 Complete Documentation
For an in-depth breakdown of every subsystem, algorithm, data schema, and API endpoint, please refer to:
👉 **[PROJECT_DOCUMENTATION.md](./PROJECT_DOCUMENTATION.md)**

---

## ⚡ Quick Start

### 1. Start the Backend API (FastAPI)
```bash
cd backend
python -m pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```
- API Base: `http://127.0.0.1:8000`
- Interactive Swagger Docs: `http://127.0.0.1:8000/docs`

### 2. Start the Frontend (Next.js)
```bash
# In the root directory:
npm install
npm run dev
```
- Web Application: `http://localhost:3000`

---

## 👥 Demo Login Credentials

| Role | Email | Password | Access Scope |
| :--- | :--- | :--- | :--- |
| **Doctor** | `doctor@med7.com` | `doctor123` | Full clinical access, CDSS, patient registry |
| **Patient** | `patient@med7.com` | `patient123` | Personal dashboard, lifestyle assessment |

---

## 🔬 Key Architectural Highlights
- **Dual Pathways**:
  - **Patient Self-Assessment**: Non-invasive lifestyle & survey risk triage with SHAP waterfall plots and lifestyle guidance.
  - **Doctor Clinical CDSS**: Laboratory biomarker diagnosis (HbA1c, fasting glucose, BMI) with LIME decision rules & top SHAP drivers.
- **Explainable AI (XAI)**:
  - Eliminates "black-box" decisions.
  - Generates patient-level explanations (protective factors vs. risk-raising factors).
- **Modern UI/UX**:
  - Built with Next.js 13, React 18, Tailwind CSS, Lucide icons, and Radix UI.
