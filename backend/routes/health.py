"""Health check endpoint."""

from flask import Blueprint, jsonify

from db import db_manager

health_bp = Blueprint("health", __name__)


@health_bp.get("/api/health")
def health():
    return jsonify({
        "status": "ok",
        "message": "Flask API is running",
        "database": db_manager.status(),
    })
