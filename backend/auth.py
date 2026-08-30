import os

import jwt
from datetime import datetime, timedelta, timezone
from functools import wraps
from flask import request, jsonify, g

JWT_SECRET = os.environ.get("JWT_SECRET", "treasure-game-secret-key-change-in-production")
JWT_ALGORITHM = "HS256"
JWT_EXPIRY_HOURS = 24


def create_token(user_id: int, username: str) -> str:
    payload = {
        "sub": str(user_id),
        "username": username,
        "iat": datetime.now(timezone.utc),
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRY_HOURS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def decode_token(token: str) -> dict:
    return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])


def require_auth(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return jsonify({"error": "未授權"}), 401
        token = auth_header[len("Bearer "):]
        try:
            payload = decode_token(token)
        except jwt.InvalidTokenError:
            return jsonify({"error": "Token 無效或已過期"}), 401
        g.user_id = int(payload["sub"])
        g.username = payload["username"]
        return f(*args, **kwargs)
    return decorated


def require_admin(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        from database import find_user_by_id

        user = find_user_by_id(g.user_id)
        if not user or not user["is_admin"]:
            return jsonify({"error": "需要管理者權限"}), 403
        return f(*args, **kwargs)
    return decorated
