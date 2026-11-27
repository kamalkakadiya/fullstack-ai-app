"""MongoDB connection and collection helper with optional in-memory fallback."""

from __future__ import annotations

import os
from copy import deepcopy
from datetime import datetime, timezone
from typing import Any
from uuid import uuid4

from dotenv import load_dotenv
from pymongo import MongoClient
from pymongo.errors import PyMongoError

load_dotenv()


class InMemoryUpdateResult:
    def __init__(self, matched_count: int, modified_count: int) -> None:
        self.matched_count = matched_count
        self.modified_count = modified_count


class InMemoryDeleteResult:
    def __init__(self, deleted_count: int) -> None:
        self.deleted_count = deleted_count


class InMemoryInsertResult:
    def __init__(self, inserted_id: str) -> None:
        self.inserted_id = inserted_id


class InMemoryCollection:
    """Minimal PyMongo-compatible collection used when MongoDB is unavailable in dev/test."""

    def __init__(self, seed_docs: list[dict[str, Any]] | None = None) -> None:
        self._docs: list[dict[str, Any]] = deepcopy(seed_docs) if seed_docs else []

    def _matches(self, doc: dict[str, Any], query: dict[str, Any]) -> bool:
        for key, value in query.items():
            if key == "_id":
                if str(doc.get("_id")) != str(value):
                    return False
            elif doc.get(key) != value:
                return False
        return True

    def find(self, query: dict[str, Any] | None = None, projection: dict[str, int] | None = None):
        query = query or {}
        results = [deepcopy(d) for d in self._docs if self._matches(d, query)]
        if projection and projection.get("_id") == 0:
            for item in results:
                item.pop("_id", None)
        return InMemoryCursor(results)

    def find_one(self, query: dict[str, Any]) -> dict[str, Any] | None:
        for doc in self._docs:
            if self._matches(doc, query):
                return deepcopy(doc)
        return None

    def insert_one(self, document: dict[str, Any]) -> InMemoryInsertResult:
        doc = deepcopy(document)
        doc.setdefault("_id", uuid4().hex[:24])
        self._docs.append(doc)
        return InMemoryInsertResult(str(doc["_id"]))

    def update_one(self, query: dict[str, Any], update: dict[str, Any]) -> InMemoryUpdateResult:
        for doc in self._docs:
            if self._matches(doc, query):
                if "$set" in update:
                    doc.update(deepcopy(update["$set"]))
                return InMemoryUpdateResult(1, 1)
        return InMemoryUpdateResult(0, 0)

    def delete_one(self, query: dict[str, Any]) -> InMemoryDeleteResult:
        for idx, doc in enumerate(self._docs):
            if self._matches(doc, query):
                self._docs.pop(idx)
                return InMemoryDeleteResult(1)
        return InMemoryDeleteResult(0)

    def count_documents(self, query: dict[str, Any] | None = None) -> int:
        query = query or {}
        return sum(1 for doc in self._docs if self._matches(doc, query))


class InMemoryCursor:
    def __init__(self, items: list[dict[str, Any]]) -> None:
        self._items = items

    def sort(self, key: str, direction: int = 1):
        reverse = direction < 0
        self._items.sort(key=lambda d: d.get(key, ""), reverse=reverse)
        return self

    def limit(self, count: int):
        self._items = self._items[:count]
        return self

    def __iter__(self):
        return iter(self._items)


_SEED_PREDICTIONS = [
    {
        "_id": "seed00000000000000000001",
        "type": "sentiment",
        "text": "The React and Flask dashboard works smoothly and looks great.",
        "label": "positive",
        "score": 0.92,
        "created_at": "2026-11-25T09:15:00+00:00",
    },
    {
        "_id": "seed00000000000000000002",
        "type": "sentiment",
        "text": "Deployment steps are documented in the README file.",
        "label": "neutral",
        "score": 0.76,
        "created_at": "2026-11-25T10:30:00+00:00",
    },
    {
        "_id": "seed00000000000000000003",
        "type": "sentiment",
        "text": "The server crashed with an unexpected timeout error.",
        "label": "negative",
        "score": 0.89,
        "created_at": "2026-11-26T11:45:00+00:00",
    },
]


class DatabaseManager:
    """Manages MongoDB connection and exposes the predictions collection."""

    def __init__(self) -> None:
        self.mongo_uri = os.getenv("MONGO_URI", "mongodb://localhost:27017")
        self.db_name = os.getenv("DB_NAME", "ai_fullstack")
        self.allow_memory_fallback = os.getenv("ALLOW_MEMORY_FALLBACK", "true").lower() == "true"
        self.client: MongoClient | None = None
        self.db = None
        self.storage_mode = "uninitialized"
        self.connection_error: str | None = None
        self._memory_predictions = InMemoryCollection(_SEED_PREDICTIONS)
        self.connect()

    def connect(self) -> None:
        try:
            client = MongoClient(self.mongo_uri, serverSelectionTimeoutMS=2000)
            client.admin.command("ping")
            self.client = client
            self.db = client[self.db_name]
            self.storage_mode = "mongodb"
            self.connection_error = None
        except PyMongoError as exc:
            self.client = None
            self.db = None
            self.connection_error = str(exc)
            if self.allow_memory_fallback:
                self.storage_mode = "memory-fallback"
            else:
                self.storage_mode = "disconnected"

    @property
    def predictions(self):
        if self.db is not None:
            return self.db["predictions"]
        if self.allow_memory_fallback:
            return self._memory_predictions
        raise RuntimeError(f"MongoDB is not connected: {self.connection_error}")

    def status(self) -> dict[str, Any]:
        return {
            "mode": self.storage_mode,
            "db_name": self.db_name,
            "connected": self.storage_mode == "mongodb",
            "error": self.connection_error if self.storage_mode != "mongodb" else None,
            "checked_at": datetime.now(timezone.utc).isoformat(),
        }


db_manager = DatabaseManager()
