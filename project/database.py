"""
database.py
Database manager for user authentication and storing interview transcripts, scores, and feedbacks.
Utilizes SQLite for persistent local relational storage.
"""

import sqlite3
import hashlib
from datetime import datetime
from config import DB_PATH

def get_connection():
    """Returns a connection to the SQLite database."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initializes the database schema if it doesn't already exist."""
    conn = get_connection()
    cursor = conn.cursor()

    # Create Users Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        full_name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # Create Interview History Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS interviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        job_role TEXT NOT NULL,
        programming_lang TEXT NOT NULL,
        exp_level TEXT NOT NULL,
        difficulty TEXT NOT NULL,
        overall_score REAL,
        technical_score REAL,
        hr_score REAL,
        date_played DATETIME DEFAULT CURRENT_TIMESTAMP,
        transcript TEXT,
        feedback TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
    """)

    conn.commit()
    conn.close()

def hash_password(password: str) -> str:
    """Helper to hash a password with SHA-256."""
    return hashlib.sha256(password.encode()).hexdigest()

def register_user(username, password, full_name, email):
    """Registers a new user in the system."""
    conn = get_connection()
    cursor = conn.cursor()
    pwd_hash = hash_password(password)
    try:
        cursor.execute(
            "INSERT INTO users (username, password_hash, full_name, email) VALUES (?, ?, ?, ?)",
            (username, pwd_hash, full_name, email)
        )
        conn.commit()
        return True
    except sqlite3.IntegrityError:
        return False
    finally:
        conn.close()

def authenticate_user(username, password):
    """Authenticates a user and returns user info if successful."""
    conn = get_connection()
    cursor = conn.cursor()
    pwd_hash = hash_password(password)
    cursor.execute(
        "SELECT id, username, full_name, email FROM users WHERE username = ? AND password_hash = ?",
        (username, pwd_hash)
    )
    user = cursor.fetchone()
    conn.close()
    if user:
        return {
            "id": user["id"],
            "username": user["username"],
            "full_name": user["full_name"],
            "email": user["email"]
        }
    return None

def save_interview(user_id, job_role, programming_lang, exp_level, difficulty, overall_score, tech_score, hr_score, transcript, feedback):
    """Saves a finished interview session into history."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO interviews 
        (user_id, job_role, programming_lang, exp_level, difficulty, overall_score, technical_score, hr_score, transcript, feedback)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (user_id, job_role, programming_lang, exp_level, difficulty, overall_score, tech_score, hr_score, transcript, feedback))
    conn.commit()
    conn.close()

def get_user_interviews(user_id):
    """Retrieves all interview histories for a user."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT * FROM interviews WHERE user_id = ? ORDER BY date_played DESC
    """, (user_id,))
    rows = cursor.fetchall()
    conn.close()
    
    interviews = []
    for r in rows:
        interviews.append({
            "id": r["id"],
            "job_role": r["job_role"],
            "programming_lang": r["programming_lang"],
            "exp_level": r["exp_level"],
            "difficulty": r["difficulty"],
            "overall_score": r["overall_score"],
            "technical_score": r["technical_score"],
            "hr_score": r["hr_score"],
            "date_played": r["date_played"],
            "transcript": r["transcript"],
            "feedback": r["feedback"]
        })
    return interviews

# Initialize database on import/first run
init_db()
