"""MongoDB CRUD endpoints for prediction history."""

from __future__ import annotations

from flask import Blueprint, jsonify, request

from db import db_manager
from models.schemas import build_id_filter, serialize_prediction, utc_now_iso

predictions_bp = Blueprint("predictions", __name__)


@predictions_bp.get("/api/predictions")
def list_predictions():
    pred_type = request.args.get("type", "").strip().lower()
    query = {"type": pred_type} if pred_type in {"sentiment", "image"} else {}

    cursor = db_manager.predictions.find(query).sort("created_at", -1)
    items = [serialize_prediction(doc) for doc in cursor]
    return jsonify({"items": items, "total": len(items)})


@predictions_bp.post("/api/predictions")
def create_prediction():
    data = request.get_json(silent=True) or {}
    label = (data.get("label") or "").strip()
    pred_type = (data.get("type") or "sentiment").strip().lower()
    text = (data.get("text") or "").strip()

    if not label:
        return jsonify({"error": "label is required"}), 400

    score_raw = data.get("score", 0.0)
    try:
        score = float(score_raw)
    except (TypeError, ValueError):
        return jsonify({"error": "score must be a number"}), 400

    doc = {
        "type": pred_type,
        "text": text,
        "label": label,
        "score": round(score, 4),
        "created_at": utc_now_iso(),
    }
    result = db_manager.predictions.insert_one(doc)
    doc["_id"] = result.inserted_id
    return jsonify(serialize_prediction(doc)), 201


@predictions_bp.put("/api/predictions/<record_id>")
def update_prediction(record_id: str):
    data = request.get_json(silent=True) or {}
    updates: dict[str, object] = {}

    if "label" in data:
        new_label = str(data["label"]).strip()
        if not new_label:
            return jsonify({"error": "label cannot be empty"}), 400
        updates["label"] = new_label

    if "text" in data:
        updates["text"] = str(data["text"]).strip()

    if not updates:
        return jsonify({"error": "No valid fields provided for update"}), 400

    updates["updated_at"] = utc_now_iso()
    query = build_id_filter(record_id)
    result = db_manager.predictions.update_one(query, {"$set": updates})
    if result.matched_count == 0:
        return jsonify({"error": "Prediction not found"}), 404

    updated_doc = db_manager.predictions.find_one(query)
    return jsonify(serialize_prediction(updated_doc))


@predictions_bp.delete("/api/predictions/<record_id>")
def delete_prediction(record_id: str):
    result = db_manager.predictions.delete_one(build_id_filter(record_id))
    if result.deleted_count == 0:
        return jsonify({"error": "Prediction not found"}), 404
    return jsonify({"deleted": True, "id": record_id})
