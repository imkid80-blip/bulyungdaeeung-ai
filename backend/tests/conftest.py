# Created: 2026-07-02 16:16:06
# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #8.5 Seed Data Requirements
"""Shared pytest fixtures.

Per team decision, automated tests never touch the live Supabase project:
`InMemoryRepository` (backend/app/db/memory.py) is injected via FastAPI
dependency_overrides.
"""

from __future__ import annotations

import os
import sys
import uuid

import pytest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

from fastapi.testclient import TestClient  # noqa: E402

from backend.app.core.security import hash_password  # noqa: E402
from backend.app.db.client import get_repository  # noqa: E402
from backend.app.db.memory import InMemoryRepository  # noqa: E402
from backend.app.main import create_app  # noqa: E402

ADMIN_EMAIL = "admin@example.com"
ADMIN_PASSWORD = "admin1234!"


def _seed(repo: InMemoryRepository) -> None:
    """Seed data per Design #8.5: 1 admin user + visit history covering sequences 1-7."""
    repo.users.append(
        {
            "id": str(uuid.uuid4()),
            "email": ADMIN_EMAIL,
            "password_hash": hash_password(ADMIN_PASSWORD),
            "role": "admin",
        }
    )

    from data.generator.synthetic_generator import generate_households, generate_visit_history

    households = generate_households(n=30, seed=99)
    households = households.drop(columns=["created_at"])
    visits = generate_visit_history(households, n=200, seed=99)
    visits["visit_datetime"] = visits["visit_datetime"].astype(str)
    repo.households.extend(households.to_dict(orient="records"))
    repo.visit_history.extend(visits.to_dict(orient="records"))


@pytest.fixture()
def repo() -> InMemoryRepository:
    r = InMemoryRepository()
    _seed(r)
    return r


@pytest.fixture()
def client(repo: InMemoryRepository) -> TestClient:
    app = create_app()
    app.dependency_overrides[get_repository] = lambda: repo
    return TestClient(app, raise_server_exceptions=False)


@pytest.fixture()
def auth_headers(client: TestClient) -> dict[str, str]:
    res = client.post("/api/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert res.status_code == 200, res.text
    token = res.json()["data"]["access_token"]
    return {"Authorization": f"Bearer {token}"}
