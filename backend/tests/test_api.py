"""Backend API tests covering health, sentiment, image classification, stats, and CRUD."""

from __future__ import annotations

import io
import os
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
os.environ.setdefault("ALLOW_MEMORY_FALLBACK", "true")

from app import create_app  # noqa: E402


def _client():
    app = create_app()
    app.config["TESTING"] = True
    return app.test_client()


def test_health_endpoint():
    client = _client()
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.get_json()
    assert data["status"] == "ok"
    assert "database" in data


def test_sentiment_endpoint_validation_and_prediction():
    client = _client()
    bad = client.post("/api/sentiment", json={"text": "   "})
    assert bad.status_code == 400

    ok = client.post("/api/sentiment", json={"text": "The app is very fast and helpful!"})
    assert ok.status_code == 200
    payload = ok.get_json()
    assert payload["label"] == "positive"
    assert 0 < payload["score"] <= 1.0
    assert payload["id"]


def test_classify_image_endpoint():
    client = _client()
    missing = client.post("/api/classify", data={})
    assert missing.status_code == 400

    buf = io.BytesIO()
    img = Image.new("RGB", (64, 64), color=(30, 180, 90))
    img.save(buf, format="PNG")
    buf.seek(0)

    res = client.post(
        "/api/classify",
        data={"image": (buf, "sample.png")},
        content_type="multipart/form-data",
    )
    assert res.status_code == 200
    data = res.get_json()
    assert data["label"]
    assert 0 < data["confidence"] <= 1.0
    assert data["metadata"]["format"] == "PNG"


def test_predictions_crud_and_stats():
    client = _client()
    created = client.post(
        "/api/predictions",
        json={"type": "sentiment", "text": "CRUD smoke test", "label": "neutral", "score": 0.75},
    )
    assert created.status_code == 201
    record_id = created.get_json()["id"]

    listed = client.get("/api/predictions")
    assert listed.status_code == 200
    assert any(item["id"] == record_id for item in listed.get_json()["items"])

    updated = client.put(f"/api/predictions/{record_id}", json={"label": "positive"})
    assert updated.status_code == 200
    assert updated.get_json()["label"] == "positive"

    stats = client.get("/api/stats")
    assert stats.status_code == 200
    stats_data = stats.get_json()
    assert "counts" in stats_data and "runs" in stats_data

    deleted = client.delete(f"/api/predictions/{record_id}")
    assert deleted.status_code == 200
    assert deleted.get_json()["deleted"] is True
