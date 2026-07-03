# Created: 2026-07-02 16:14:45
# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #9.4 Infrastructure layer
"""In-memory Repository implementation.

Used two ways:
  1. pytest fixtures (backend/tests/conftest.py) -- tests never touch Supabase.
  2. Local dev / demo mode: set DEV_INMEMORY_DB=1 and the API serves entirely
     from memory with a seeded admin account, so the full S-001~S-003 flow works
     before the Supabase project is provisioned (PRD: synthetic-data prototype).

Default admin credentials (dev mode only): admin@example.com / admin1234!
"""

from __future__ import annotations

import uuid
from typing import Any, Optional


class InMemoryRepository:
    def __init__(self):
        self.households: list[dict[str, Any]] = []
        self.predictions: list[dict[str, Any]] = []
        self.visit_history: list[dict[str, Any]] = []
        self.users: list[dict[str, Any]] = []

    def insert_households(self, rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
        self.households.extend(rows)
        return rows

    def get_households(self, ids: Optional[list[str]] = None) -> list[dict[str, Any]]:
        if ids is None:
            return list(self.households)
        id_set = set(ids)
        return [h for h in self.households if h["id"] in id_set]

    def insert_predictions(self, rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
        for row in rows:
            row.setdefault("id", str(uuid.uuid4()))
        self.predictions.extend(rows)
        return rows

    def get_predictions(self) -> list[dict[str, Any]]:
        return list(self.predictions)

    def get_prediction_by_household(self, household_id: str) -> Optional[dict[str, Any]]:
        rows = [p for p in self.predictions if p["household_id"] == household_id]
        if not rows:
            return None
        return max(rows, key=lambda p: str(p.get("predicted_at", "")))

    def get_visit_history(self) -> list[dict[str, Any]]:
        return list(self.visit_history)

    def get_user_by_email(self, email: str) -> Optional[dict[str, Any]]:
        for u in self.users:
            if u["email"] == email:
                return u
        return None


def seed_dev_data(repo: InMemoryRepository, seed: int = 42) -> None:
    """Seed per Design #8.5: 1 admin user + households + visit history (sequences 1-7)."""
    from backend.app.core.security import hash_password
    from data.generator.synthetic_generator import generate_households, generate_visit_history

    repo.users.append(
        {
            "id": str(uuid.uuid4()),
            "email": "admin@example.com",
            "password_hash": hash_password("admin1234!"),
            "role": "admin",
        }
    )
    households = generate_households(n=300, seed=seed).drop(columns=["created_at"])
    visits = generate_visit_history(households, n=2000, seed=seed)
    visits["visit_datetime"] = visits["visit_datetime"].astype(str)
    repo.households.extend(households.to_dict(orient="records"))
    repo.visit_history.extend(visits.to_dict(orient="records"))
