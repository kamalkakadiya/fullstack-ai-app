"""Sentiment analysis endpoint (Experiment 6)."""

from __future__ import annotations

from flask import Blueprint, jsonify, request

from db import db_manager
from models.schemas import serialize_prediction, utc_now_iso
from services.sentiment_service import analyze_sentiment

sentiment_bp = Blueprint("sentiment", __name__)


@sentiment_bp.post("/api/sentiment")
def predict_sentiment():
    data = request.get_json(silent=True) or {}
    text = (data.get("text") or "").strip()
    if not text:
        return jsonify({"error": "text is required"}), 400

    if len(text) > 5000:
        return jsonify({"error": "text must be 5000 characters or fewer"}), 400

    analysis = analyze_sentiment(text)
    doc = {
        "type": "sentiment",
        "text": analysis["text"],
        "label": analysis["label"],
        "score": analysis["score"],
        "details": analysis["details"],
        "created_at": utc_now_iso(),
    }
    result = db_manager.predictions.insert_one(doc)
    doc["_id"] = result.inserted_id
    return jsonify(serialize_prediction(doc)), 200
