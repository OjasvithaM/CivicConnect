"""
AI CivicSense - SQLite Database Seed Script
Populates demo users, departments, and historical civic cases with civic memory links
"""

import sqlite3
import os
import datetime

DB_PATH = os.path.join(os.path.dirname(__file__), 'civicsense.db')

def seed():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # Clear existing
    cursor.execute("DELETE FROM audit_logs")
    cursor.execute("DELETE FROM verification_records")
    cursor.execute("DELETE FROM report_media")
    cursor.execute("DELETE FROM reports")
    cursor.execute("DELETE FROM departments")
    cursor.execute("DELETE FROM users")

    # Insert Users
    users = [
        ('user-citizen-1', 'Priya Sharma', 'priya.sharma@example.com', 'pbkdf2:sha256:...', 'citizen', None, 'Ward 112 (Indiranagar)', '+91 98450 12345'),
        ('user-admin-1', 'Commissioner K. Rao', 'admin.bbmp@civicsense.gov.in', 'pbkdf2:sha256:...', 'admin', 'Central Operations', None, '+91 80 2222 1100'),
        ('user-worker-1', 'Ramesh Kumar', 'ramesh.works@bbmp.gov.in', 'pbkdf2:sha256:...', 'worker', 'Road Infrastructure Division', None, '+91 94481 99881'),
    ]
    cursor.executemany("INSERT INTO users (id, name, email, password_hash, role, department, ward, phone) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", users)

    # Insert Departments
    departments = [
        ('dept-roads', 'Road Infrastructure & Quality Control', 'BBMP-RIQC', 'Ramesh Kumar'),
        ('dept-swd', 'Stormwater Drains & Flood Mitigation', 'BBMP-SWD', 'Venkatesh Murthy'),
        ('dept-swm', 'Solid Waste Management', 'BBMP-SWM', 'Anil Gowda'),
        ('dept-elec', 'Street Lighting & Illumination', 'BBMP-ELEC', 'Manjunath Swamy'),
    ]
    cursor.executemany("INSERT INTO departments (id, name, code, lead_worker_name) VALUES (?, ?, ?, ?)", departments)

    # Insert Reports
    reports = [
        ('rep-0101', 'CS-2026-BLR-0101', 'Severe Recurring Pothole Crater on 100ft Road', 'Deep dangerous crater causing bike skids near 12th main junction.', 'pothole', 'submitted', 88, 'critical', 12.9716, 77.6412, '100 Feet Rd, Indiranagar, Bengaluru', 'Near Metro Pillar 142', 'Ward 112', 'user-citizen-1', None, None, None, 14, 2),
        ('rep-0102', 'CS-2026-BLR-0102', 'BWSSB Pipeline Rupture Flooding Arterial Road', 'Drinking water pipe burst eroding ballast and pavement.', 'water_leakage', 'awaiting_verification', 82, 'critical', 12.9352, 77.6245, '80 Feet Rd, 4th Block, Koramangala', 'Near Sony World Signal', 'Ward 151', 'user-citizen-1', 'user-worker-1', 'Ramesh Kumar', 'Road Infrastructure', 8, 0),
        ('rep-0105', 'CS-2026-BLR-0105', 'Illegal Construction Debris & Garbage Cleaned', 'Heaped mixed waste cleared and disinfected.', 'garbage', 'verified_resolved', 71, 'high', 12.9818, 77.6015, 'Queens Rd, Shivaji Nagar, Bengaluru', 'Opposite Railway Gate', 'Ward 92', 'user-citizen-1', 'worker-swm-1', 'Anil Gowda', 'Solid Waste Management', 18, 0),
    ]
    cursor.executemany('''
        INSERT INTO reports (id, case_id, title, description, category, status, priority_score, priority_band,
                             latitude, longitude, address, landmark, ward, reported_by_id, assigned_worker_id,
                             assigned_worker_name, assigned_department, support_votes, reopened_count)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ''', reports)

    conn.commit()
    conn.close()
    print("Database seeded with sample demonstration records successfully.")

if __name__ == '__main__':
    seed()
