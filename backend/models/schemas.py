"""Serialization and validation helpers for MongoDB documents."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from bson import ObjectId
from bson.errors import InvalidId


def utc_now_iso() -> str:
    """Return current UTC timestamp in ISO-8601 format."""
    return datetime.now(timezone.utc).isoformat()


def serialize_prediction(doc: dict[str, Any]) -> dict[str, Any]:
    """Convert a MongoDB or in-memory prediction document into JSON-safe dict."""
    serialized = dict(doc)
    raw_id = serialized.pop("_id", None)
    if raw_id is not None:
        serialized["id"] = str(raw_id)
    return serialized


def build_id_filter(record_id: str) -> dict[str, Any]:
    """Match either a MongoDB ObjectId or a string _id."""
    try:
        return {"_id": ObjectId(record_id)}
    except (InvalidId, TypeError):
        return {"_id": record_id}
