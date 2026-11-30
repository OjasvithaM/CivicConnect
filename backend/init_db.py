"""
AI CivicSense - SQLite Database Initialization Script
Sets up tables: users, departments, reports, report_media, audit_logs, verification_records
"""

import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), 'civicsense.db')

def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # 1. Users Table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('citizen', 'admin', 'worker')),
        department TEXT,
        ward TEXT,
        phone TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    ''')

    # 2. Departments Table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS departments (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        code TEXT NOT NULL,
        lead_worker_name TEXT
    );
    ''')

    # 3. Reports Table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS reports (
        id TEXT PRIMARY KEY,
        case_id TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'submitted',
        priority_score INTEGER NOT NULL,
        priority_band TEXT NOT NULL,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        address TEXT NOT NULL,
        landmark TEXT,
        ward TEXT,
        reported_by_id TEXT NOT NULL,
        assigned_worker_id TEXT,
        assigned_worker_name TEXT,
        assigned_department TEXT,
        deadline TIMESTAMP,
        support_votes INTEGER DEFAULT 1,
        reopened_count INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (reported_by_id) REFERENCES users(id)
    );
    ''')

    # 4. Report Media Table (Before and After Photos)
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS report_media (
        id TEXT PRIMARY KEY,
        report_id TEXT NOT NULL,
        before_photo_url TEXT NOT NULL,
        before_photo_caption TEXT,
        after_photo_url TEXT,
        after_photo_caption TEXT,
        after_submitted_at TIMESTAMP,
        worker_notes TEXT,
        FOREIGN KEY (report_id) REFERENCES reports(id)
    );
    ''')

    # 5. Verification Records Table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS verification_records (
        id TEXT PRIMARY KEY,
        report_id TEXT NOT NULL,
        status TEXT NOT NULL,
        verified_by TEXT,
        verified_by_role TEXT,
        verified_at TIMESTAMP,
        feedback TEXT,
        rating INTEGER,
        FOREIGN KEY (report_id) REFERENCES reports(id)
    );
    ''')

    # 6. Audit Logs Table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS audit_logs (
        id TEXT PRIMARY KEY,
        report_id TEXT NOT NULL,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        actor_role TEXT NOT NULL,
        actor_name TEXT NOT NULL,
        action TEXT NOT NULL,
        previous_state TEXT,
        new_state TEXT,
        notes TEXT,
        FOREIGN KEY (report_id) REFERENCES reports(id)
    );
    ''')

    conn.commit()
    conn.close()
    print(f"Database initialized successfully at {DB_PATH}")

if __name__ == '__main__':
    init_db()
