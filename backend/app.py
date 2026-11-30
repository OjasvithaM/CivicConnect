"""
AI CivicSense - Flask REST Backend
Third-Semester Computer Science Engineering Societal Project
"""

import os
import sqlite3
import datetime
from flask import Flask, request, jsonify, session
from werkzeug.security import generate_password_hash, check_password_hash
from models import get_db_connection, haversine_distance_meters

app = Flask(__name__)
app.secret_key = os.environ.get('SECRET_KEY', 'ai_civicsense_dev_secret_key_2026')

# ----------------- Pure Algorithmic Logic -----------------

CATEGORY_KEYWORDS = {
    'pothole': ['pothole', 'potholes', 'road', 'crater', 'asphalt', 'tar', 'pit', 'uneven', 'accident', 'skid'],
    'garbage': ['garbage', 'trash', 'waste', 'dump', 'dumping', 'litter', 'smell', 'stench', 'debris', 'plastic'],
    'drainage': ['drain', 'drainage', 'gutter', 'waterlog', 'waterlogging', 'flooding', 'sewage', 'clogged'],
    'streetlight': ['streetlight', 'street light', 'lamp', 'dark', 'bulb', 'pole', 'illumination', 'night'],
    'water_leakage': ['water leak', 'leakage', 'pipe burst', 'pipeline', 'drinking water', 'spill', 'bwssb'],
    'public_infra': ['footpath', 'pavement', 'bench', 'railing', 'manhole', 'bus stop', 'shelter', 'divider'],
}

def classify_issue_baseline(text):
    lower = text.lower()
    best_cat = 'pothole'
    best_score = 0
    matched = []

    for cat, words in CATEGORY_KEYWORDS.items():
        found = [w for w in words if w in lower]
        if len(found) > best_score:
            best_score = len(found)
            best_cat = cat
            matched = found

    confidence = 0.40 if best_score == 0 else min(0.95, 0.45 + best_score * 0.15)
    return best_cat, round(confidence, 2), matched

def calculate_priority_score(category, description, support_votes=1, recurrence_count=0):
    lower = description.lower()
    safety = 15 if category in ['pothole', 'water_leakage', 'drainage'] else 10
    danger_words = ['accident', 'skid', 'fall', 'deep', 'live wire', 'open manhole', 'hazard', 'severe', 'hospital']
    if any(w in lower for w in danger_words):
        safety = min(25, safety + 8)

    severity = 16 if any(w in lower for w in danger_words) else 10
    support = min(15, 3 + support_votes * 2)
    aging = 5  # fresh
    recurrence = min(15, 2 + recurrence_count * 5)
    facility = 10 if any(w in lower for w in ['school', 'hospital', 'metro', 'bus stand']) else 3

    total = min(100, safety + severity + support + aging + recurrence + facility)
    band = 'low'
    if total >= 80: band = 'critical'
    elif total >= 60: band = 'high'
    elif total >= 35: band = 'medium'

    return total, band

# ----------------- API Endpoints -----------------

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'service': 'AI CivicSense Backend',
        'timestamp': datetime.datetime.utcnow().isoformat()
    })

@app.route('/api/reports', methods=['GET'])
def get_reports():
    conn = get_db_connection()
    reports = conn.execute('SELECT * FROM reports ORDER BY created_at DESC').fetchall()
    result = [dict(r) for r in reports]
    conn.close()
    return jsonify(result)

@app.route('/api/reports/<case_id>', methods=['GET'])
def get_report_by_case_id(case_id):
    conn = get_db_connection()
    report = conn.execute('SELECT * FROM reports WHERE case_id = ? OR id = ?', (case_id, case_id)).fetchone()
    if not report:
        conn.close()
        return jsonify({'error': 'Report not found'}), 404

    media = conn.execute('SELECT * FROM report_media WHERE report_id = ?', (report['id'],)).fetchall()
    audits = conn.execute('SELECT * FROM audit_logs WHERE report_id = ? ORDER BY timestamp DESC', (report['id'],)).fetchall()

    data = dict(report)
    data['media'] = [dict(m) for m in media]
    data['audit_logs'] = [dict(a) for a in audits]

    conn.close()
    return jsonify(data)

@app.route('/api/reports', methods=['POST'])
def create_report():
    data = request.json or {}
    title = data.get('title', '').strip()
    description = data.get('description', '').strip()
    lat = float(data.get('latitude', 12.9716))
    lng = float(data.get('longitude', 77.6412))
    address = data.get('address', 'Bengaluru, Karnataka')
    before_photo = data.get('before_photo_url', '')

    if not title or not description or not before_photo:
        return jsonify({'error': 'Missing required fields: title, description, or photo'}), 400

    suggested_cat, conf, keywords = classify_issue_baseline(title + ' ' + description)
    category = data.get('category') or suggested_cat

    # Check recurrence near coordinates
    conn = get_db_connection()
    existing = conn.execute('SELECT latitude, longitude FROM reports').fetchall()
    near_count = sum(1 for r in existing if haversine_distance_meters(lat, lng, r['latitude'], r['longitude']) < 150)

    score, band = calculate_priority_score(category, description, support_votes=1, recurrence_count=near_count)

    rep_id = f"rep-{int(datetime.datetime.utcnow().timestamp())}"
    year = datetime.datetime.utcnow().year
    case_id = f"CS-{year}-BLR-{int(datetime.datetime.utcnow().timestamp()) % 10000:04d}"

    conn.execute('''
        INSERT INTO reports (id, case_id, title, description, category, status, priority_score, priority_band,
                             latitude, longitude, address, reported_by_id)
        VALUES (?, ?, ?, ?, ?, 'submitted', ?, ?, ?, ?, ?, ?)
    ''', (rep_id, case_id, title, description, category, score, band, lat, lng, address, data.get('reported_by_id', 'citizen-1')))

    conn.execute('''
        INSERT INTO report_media (id, report_id, before_photo_url, before_photo_caption)
        VALUES (?, ?, ?, ?)
    ''', (f"media-{rep_id}", rep_id, before_photo, data.get('before_photo_caption', 'Initial report')))

    conn.execute('''
        INSERT INTO audit_logs (id, report_id, actor_role, actor_name, action, notes)
        VALUES (?, ?, 'citizen', ?, 'REPORT_SUBMITTED', ?)
    ''', (f"log-{rep_id}", rep_id, data.get('reporter_name', 'Citizen'), f"Case created with priority {score}/100 [{band}]"))

    conn.commit()
    conn.close()

    return jsonify({'case_id': case_id, 'id': rep_id, 'priority_score': score, 'priority_band': band}), 201

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
