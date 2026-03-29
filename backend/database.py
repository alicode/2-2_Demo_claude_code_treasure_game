import sqlite3
from pathlib import Path
from datetime import datetime, timezone
from flask import g

DB_PATH = Path(__file__).parent / "treasure_game.db"


def get_db() -> sqlite3.Connection:
    if "db" not in g:
        conn = sqlite3.connect(str(DB_PATH))
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON")
        g.db = conn
    return g.db


def close_db(e=None):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db():
    conn = sqlite3.connect(str(DB_PATH))
    conn.execute("PRAGMA foreign_keys = ON")
    conn.executescript("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS game_scores (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            score INTEGER NOT NULL,
            result TEXT NOT NULL,
            played_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id)
        );
    """)
    conn.commit()
    conn.close()


def create_user(username: str, password_hash: str) -> int:
    db = get_db()
    created_at = datetime.now(timezone.utc).isoformat()
    cursor = db.execute(
        "INSERT INTO users (username, password_hash, created_at) VALUES (?, ?, ?)",
        (username, password_hash, created_at),
    )
    db.commit()
    return cursor.lastrowid


def find_user_by_username(username: str) -> dict | None:
    db = get_db()
    row = db.execute(
        "SELECT id, username, password_hash, created_at FROM users WHERE username = ?",
        (username,),
    ).fetchone()
    return dict(row) if row else None


def find_user_by_id(user_id: int) -> dict | None:
    db = get_db()
    row = db.execute(
        "SELECT id, username, created_at FROM users WHERE id = ?",
        (user_id,),
    ).fetchone()
    return dict(row) if row else None


def save_game_score(user_id: int, score: int, result: str) -> int:
    db = get_db()
    played_at = datetime.now(timezone.utc).isoformat()
    cursor = db.execute(
        "INSERT INTO game_scores (user_id, score, result, played_at) VALUES (?, ?, ?, ?)",
        (user_id, score, result, played_at),
    )
    db.commit()
    return cursor.lastrowid


def get_scores_by_user_id(user_id: int) -> list[dict]:
    db = get_db()
    rows = db.execute(
        "SELECT id, user_id, score, result, played_at FROM game_scores WHERE user_id = ? ORDER BY played_at DESC",
        (user_id,),
    ).fetchall()
    return [dict(row) for row in rows]
