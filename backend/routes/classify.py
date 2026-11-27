"""Image classification endpoint (Experiment 8)."""

from __future__ import annotations

import os

from flask import Blueprint, jsonify, request

from db import db_manager
from models.schemas import serialize_prediction, utc_now_iso
from services.image_service import ImageValidationError, classify_image_bytes

classify_bp = Blueprint("classify", __name__)


@classify_bp.post("/api/classify")
def classify_image():
    uploaded_file = request.files.get("image")
    if uploaded_file is None or not uploaded_file.filename:
        return jsonify({"error": "image is required"}), 400

    max_mb = float(os.getenv("MAX_IMAGE_SIZE_MB", "5"))
    max_bytes = int(max_mb * 1024 * 1024)
    raw_bytes = uploaded_file.read(max_bytes + 1)

    try:
        prediction = classify_image_bytes(raw_bytes, max_size_bytes=max_bytes)
    except ImageValidationError as exc:
        return jsonify({"error": str(exc)}), 400

    doc = {
        "type": "image",
        "text": f"Image ({prediction['metadata']['width']}x{prediction['metadata']['height']} {prediction['metadata']['format']})",
        "label": prediction["label"],
        "score": prediction["confidence"],
        "confidence": prediction["confidence"],
        "metadata": prediction["metadata"],
        "created_at": utc_now_iso(),
    }
    result = db_manager.predictions.insert_one(doc)
    doc["_id"] = result.inserted_id
    return jsonify(serialize_prediction(doc)), 200
