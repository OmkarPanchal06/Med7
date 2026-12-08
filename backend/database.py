"""
SQLite persistence for the Med7 XAI platform.
Tracks patient visits from both the patient self-assessment model
and the doctor clinical model, plus doctor precautions.
"""

import sqlite3
import json
import os
from datetime import datetime, timezone

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'clinic_records.db')


def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_conn()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS patients (
            patient_id TEXT PRIMARY KEY, name TEXT, created_at TEXT
        )
    """)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS visits (
            visit_id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id TEXT, timestamp TEXT, input_json TEXT,
            prediction INTEGER, probability REAL, report_json TEXT,
            model_type TEXT DEFAULT 'unknown',
            FOREIGN KEY (patient_id) REFERENCES patients (patient_id)
        )
    """)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS doctor_precautions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id TEXT, visit_id INTEGER, target_feature TEXT,
            text TEXT, created_at TEXT
        )
    """)
    conn.commit()

    # Seed initial demo patients if the table is completely empty on fresh start
    existing_count = conn.execute("SELECT COUNT(*) FROM patients").fetchone()[0]
    if existing_count == 0:
        now = datetime.now(timezone.utc).isoformat()
        demo_patients = [
            ("PT-1001", "John Doe", now),
            ("PT-1002", "Jane Smith", now),
            ("PT-1003", "Robert Johnson", now),
            ("PT-1004", "Emily Davis", now),
            ("PT-1005", "Michael Brown", now),
        ]
        conn.executemany(
            "INSERT INTO patients (patient_id, name, created_at) VALUES (?, ?, ?)",
            demo_patients
        )
        conn.commit()

    conn.close()


def upsert_patient(patient_id: str, name: str = None):
    conn = get_conn()
    existing = conn.execute("SELECT 1 FROM patients WHERE patient_id = ?", (patient_id,)).fetchone()
    if not existing:
        conn.execute(
            "INSERT INTO patients (patient_id, name, created_at) VALUES (?, ?, ?)",
            (patient_id, name, datetime.now(timezone.utc).isoformat())
        )
        conn.commit()
    conn.close()


def save_visit(patient_id, input_dict, prediction, probability, report, model_type="unknown"):
    conn = get_conn()
    cur = conn.execute(
        "INSERT INTO visits (patient_id, timestamp, input_json, prediction, probability, report_json, model_type) "
        "VALUES (?, ?, ?, ?, ?, ?, ?)",
        (patient_id, datetime.now(timezone.utc).isoformat(), json.dumps(input_dict),
         prediction, probability, json.dumps(report), model_type)
    )
    conn.commit()
    visit_id = cur.lastrowid
    conn.close()
    return visit_id


def get_patient_history(patient_id):
    conn = get_conn()
    rows = conn.execute(
        "SELECT * FROM visits WHERE patient_id = ? ORDER BY timestamp ASC", (patient_id,)
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def get_previous_visit(patient_id):
    history = get_patient_history(patient_id)
    return history[-1] if history else None


def add_doctor_precaution(patient_id, visit_id, target_feature, text):
    conn = get_conn()
    conn.execute(
        "INSERT INTO doctor_precautions (patient_id, visit_id, target_feature, text, created_at) "
        "VALUES (?, ?, ?, ?, ?)",
        (patient_id, visit_id, target_feature, text, datetime.now(timezone.utc).isoformat())
    )
    conn.commit()
    conn.close()


def get_doctor_precautions(patient_id, visit_id=None):
    conn = get_conn()
    if visit_id:
        rows = conn.execute(
            "SELECT * FROM doctor_precautions WHERE patient_id = ? AND visit_id = ?",
            (patient_id, visit_id)
        ).fetchall()
    else:
        rows = conn.execute(
            "SELECT * FROM doctor_precautions WHERE patient_id = ?", (patient_id,)
        ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def get_all_patients():
    conn = get_conn()
    rows = conn.execute("""
        SELECT p.patient_id, p.name, p.created_at,
               v.prediction, v.probability, v.model_type, v.timestamp as last_visit, v.input_json
        FROM patients p
        LEFT JOIN visits v ON v.visit_id = (
            SELECT visit_id FROM visits WHERE patient_id = p.patient_id ORDER BY timestamp DESC LIMIT 1
        )
        ORDER BY COALESCE(v.timestamp, p.created_at) DESC
    """).fetchall()
    conn.close()
    return [dict(r) for r in rows]

