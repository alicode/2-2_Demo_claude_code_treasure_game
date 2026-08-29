import os

from flask import Flask, jsonify, request, g
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash

from database import init_db, close_db, create_user, find_user_by_username, find_user_by_id, save_game_score, get_scores_by_user_id
from auth import create_token, require_auth

app = Flask(__name__)

allowed_origins = ["http://localhost:3000"]
extra_origins = os.environ.get("CORS_ORIGINS", "")
if extra_origins:
    allowed_origins.extend(origin.strip() for origin in extra_origins.split(",") if origin.strip())

CORS(app, resources={
    r"/api/*": {
        "origins": allowed_origins,
        "methods": ["GET", "POST", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"],
    }
})

app.teardown_appcontext(close_db)

with app.app_context():
    init_db()


@app.post("/api/register")
def register():
    data = request.get_json(silent=True) or {}
    username = (data.get("username") or "").strip()
    password = data.get("password") or ""

    if not username:
        return jsonify({"error": "用戶名不能為空"}), 400
    if len(password) < 4:
        return jsonify({"error": "密碼至少需要4個字元"}), 400

    if find_user_by_username(username):
        return jsonify({"error": "用戶名已被使用"}), 400

    password_hash = generate_password_hash(password)
    try:
        user_id = create_user(username, password_hash)
    except Exception:
        return jsonify({"error": "註冊失敗，請再試一次"}), 500

    user = find_user_by_id(user_id)
    token = create_token(user_id, username)
    return jsonify({"token": token, "user": user}), 201


@app.post("/api/login")
def login():
    data = request.get_json(silent=True) or {}
    username = (data.get("username") or "").strip()
    password = data.get("password") or ""

    user_row = find_user_by_username(username)
    if not user_row:
        return jsonify({"error": "用戶名不存在"}), 401
    if not check_password_hash(user_row["password_hash"], password):
        return jsonify({"error": "密碼錯誤"}), 401

    user = {"id": user_row["id"], "username": user_row["username"], "created_at": user_row["created_at"]}
    token = create_token(user_row["id"], user_row["username"])
    return jsonify({"token": token, "user": user}), 200


@app.get("/api/me")
@require_auth
def me():
    user = find_user_by_id(g.user_id)
    if not user:
        return jsonify({"error": "用戶不存在"}), 404
    return jsonify(user), 200


@app.post("/api/scores")
@require_auth
def add_score():
    data = request.get_json(silent=True) or {}
    score = data.get("score")
    result = data.get("result")

    if score is None or not isinstance(score, int):
        return jsonify({"error": "score 必須為整數"}), 400
    if result not in ("win", "loss", "tie"):
        return jsonify({"error": "result 必須是 win/loss/tie"}), 400

    score_id = save_game_score(g.user_id, score, result)
    return jsonify({"id": score_id, "message": "分數已儲存"}), 201


@app.get("/api/scores")
@require_auth
def get_scores():
    scores = get_scores_by_user_id(g.user_id)
    return jsonify({"scores": scores}), 200


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
