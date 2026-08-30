import sqlite3
from pathlib import Path
from datetime import datetime, timezone
from flask import g
from werkzeug.security import generate_password_hash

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
            created_at TEXT NOT NULL,
            is_admin INTEGER NOT NULL DEFAULT 0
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

    row = conn.execute("SELECT id FROM users WHERE username = ?", ("admin",)).fetchone()
    if row is None:
        created_at = datetime.now(timezone.utc).isoformat()
        conn.execute(
            "INSERT INTO users (username, password_hash, created_at, is_admin) VALUES (?, ?, ?, 1)",
            ("admin", generate_password_hash("admin"), created_at),
        )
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
        "SELECT id, username, password_hash, created_at, is_admin FROM users WHERE username = ?",
        (username,),
    ).fetchone()
    return dict(row) if row else None


def find_user_by_id(user_id: int) -> dict | None:
    db = get_db()
    row = db.execute(
        "SELECT id, username, created_at, is_admin FROM users WHERE id = ?",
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


def list_all_users() -> list[dict]:
    db = get_db()
    rows = db.execute(
        "SELECT id, username, created_at, is_admin FROM users ORDER BY created_at ASC",
    ).fetchall()
    return [dict(row) for row in rows]


def count_admins() -> int:
    db = get_db()
    row = db.execute("SELECT COUNT(*) AS c FROM users WHERE is_admin = 1").fetchone()
    return row["c"]


def delete_user(user_id: int) -> None:
    db = get_db()
    db.execute("DELETE FROM game_scores WHERE user_id = ?", (user_id,))
    db.execute("DELETE FROM users WHERE id = ?", (user_id,))
    db.commit()


def get_all_scores_with_username() -> list[dict]:
    db = get_db()
    rows = db.execute(
        """
        SELECT game_scores.id, game_scores.user_id, users.username, game_scores.score,
               game_scores.result, game_scores.played_at
        FROM game_scores
        JOIN users ON users.id = game_scores.user_id
        ORDER BY game_scores.played_at DESC
        """,
    ).fetchall()
    return [dict(row) for row in rows]
