"""
AI CivicSense - Relational Database Models (SQLite)
Third-Semester Computer Science Engineering Societal Project
"""

import sqlite3
import os
import math

DB_PATH = os.path.join(os.path.dirname(__file__), 'civicsense.db')

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def haversine_distance_meters(lat1, lon1, lat2, lon2):
    R = 6371000  # radius in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = math.sin(delta_phi / 2.0) ** 2 + \
        math.cos(phi1) * math.cos(phi2) * \
        math.sin(delta_lambda / 2.0) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return int(R * c)
