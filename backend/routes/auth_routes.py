from flask import Blueprint, request, jsonify
from auth.auth import hash_password, verify_password, create_token
from database.operations import (
    create_user, get_user_by_email, email_exists, username_exists
)

auth_bp = Blueprint("auth", __name__)


@auth_bp.post("/signup")
def signup():
    data     = request.get_json() or {}
    username = (data.get("username") or "").strip()
    email    = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not all([username, email, password]):
        return jsonify({"error": "All fields are required."}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters."}), 400
    if username_exists(username):
        return jsonify({"error": "Username already taken."}), 409
    if email_exists(email):
        return jsonify({"error": "Email already registered."}), 409

    user = create_user(username, email, hash_password(password))
    if not user:
        return jsonify({"error": "Account creation failed."}), 500

    token = create_token(user["id"], user["email"])
    return jsonify({"token": token, "user": {"id": user["id"],
                                              "username": user["username"],
                                              "email": user["email"]}}), 201


@auth_bp.post("/login")
def login():
    data     = request.get_json() or {}
    email    = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not all([email, password]):
        return jsonify({"error": "Email and password are required."}), 400

    user = get_user_by_email(email)
    if not user or not verify_password(password, user["password_hash"]):
        return jsonify({"error": "Invalid email or password."}), 401

    token = create_token(user["id"], user["email"])
    return jsonify({"token": token, "user": {"id": user["id"],
                                              "username": user["username"],
                                              "email": user["email"]}}), 200
