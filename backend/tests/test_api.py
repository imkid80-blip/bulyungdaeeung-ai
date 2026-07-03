# Created: 2026-07-02 15:25:27
# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #8.2 L1 API Test Scenarios
"""L1 API endpoint tests (Design #8.2 scenarios 1-9) against the in-memory repository."""

from __future__ import annotations

import pytest

from backend.tests.conftest import ADMIN_EMAIL


# --- Scenario 1-2: auth ---------------------------------------------------

def test_login_success_returns_token(client):
    res = client.post("/api/auth/login", json={"email": ADMIN_EMAIL, "password": "admin1234!"})
    assert res.status_code == 200
    body = res.json()
    assert body["data"]["access_token"]
    assert body["data"]["token_type"] == "bearer"


def test_login_wrong_password_returns_401(client):
    res = client.post("/api/auth/login", json={"email": ADMIN_EMAIL, "password": "wrong-pass"})
    assert res.status_code == 401
    assert res.json()["error"]["code"] == "UNAUTHORIZED"


# --- Scenario 3: synthetic households --------------------------------------

def test_create_synthetic_households_returns_100_rows(client, auth_headers):
    res = client.post("/api/households/synthetic", json={"count": 100}, headers=auth_headers)
    assert res.status_code == 201
    assert len(res.json()["data"]) == 100


# --- Scenario 4-5: batch prediction ----------------------------------------

def test_predict_batch_returns_probabilities(client, auth_headers, repo):
    ids = [h["id"] for h in repo.households[:10]]
    res = client.post("/api/predictions/batch", json={"household_ids": ids}, headers=auth_headers)
    assert res.status_code == 200
    data = res.json()["data"]
    assert len(data) == 10
    for item in data:
        for field in ("prob_response", "prob_refuse", "prob_absent", "prob_unreachable"):
            assert 0.0 <= item[field] <= 1.0
        assert len(item["top3_features"]) == 3
    # Predictions persisted for downstream S-002/S-003 flows
    assert len(repo.predictions) == 10


def test_predict_batch_empty_ids_returns_400(client, auth_headers):
    res = client.post("/api/predictions/batch", json={"household_ids": []}, headers=auth_headers)
    assert res.status_code == 400
    assert res.json()["error"]["code"] == "VALIDATION_ERROR"


def test_predict_batch_unknown_id_returns_400(client, auth_headers):
    res = client.post(
        "/api/predictions/batch", json={"household_ids": ["hh-does-not-exist"]}, headers=auth_headers
    )
    assert res.status_code == 400
    body = res.json()
    assert body["error"]["code"] == "VALIDATION_ERROR"
    assert "hh-does-not-exist" in body["error"]["details"]["unknown_ids"]


# --- Scenario 6: auth guard -------------------------------------------------

def test_predictions_requires_auth(client):
    res = client.get("/api/predictions")
    assert res.status_code == 401
    assert res.json()["error"]["code"] == "UNAUTHORIZED"


# --- Scenario 7: marginal utility -------------------------------------------

def test_marginal_utility_returns_7_sequences(client, auth_headers):
    res = client.get("/api/optimization/marginal-utility", headers=auth_headers)
    assert res.status_code == 200
    data = res.json()["data"]
    assert len(data) == 7
    assert [d["visit_sequence"] for d in data] == list(range(1, 8))
    # Cumulative response rate must be monotonically non-decreasing
    rates = [d["cumulative_response_rate"] for d in data]
    assert all(a <= b + 1e-9 for a, b in zip(rates, rates[1:]))


# --- Scenario 8: budget scenario ---------------------------------------------

def test_budget_scenario_returns_recommendation(client, auth_headers):
    res = client.post(
        "/api/optimization/budget-scenario",
        json={"budget_per_household": 50000},
        headers=auth_headers,
    )
    assert res.status_code == 200
    data = res.json()["data"]
    assert 1 <= data["recommended_visit_count"] <= 7
    assert 0.0 <= data["expected_response_rate"] <= 1.0
    assert data["total_expected_cost"] <= 50000


def test_budget_scenario_rejects_non_positive_budget(client, auth_headers):
    res = client.post(
        "/api/optimization/budget-scenario",
        json={"budget_per_household": 0},
        headers=auth_headers,
    )
    assert res.status_code == 400
    assert res.json()["error"]["code"] == "VALIDATION_ERROR"


# --- Scenario 9: exports -----------------------------------------------------

def test_predictions_export_returns_csv(client, auth_headers, repo):
    ids = [h["id"] for h in repo.households[:5]]
    client.post("/api/predictions/batch", json={"household_ids": ids}, headers=auth_headers)
    res = client.get("/api/predictions/export", headers=auth_headers)
    assert res.status_code == 200
    assert res.headers["content-type"].startswith("text/csv")
    assert "prob_response" in res.text.splitlines()[0]


def test_early_stop_export_or_empty(client, auth_headers, repo):
    ids = [h["id"] for h in repo.households]
    client.post("/api/predictions/batch", json={"household_ids": ids}, headers=auth_headers)
    res = client.get("/api/optimization/early-stop-list/export", headers=auth_headers)
    # With only 30 seeded households the early-stop filter may match zero rows;
    # both a CSV and a structured 404 are valid contract outcomes.
    if res.status_code == 200:
        assert res.headers["content-type"].startswith("text/csv")
        assert "prob_response" in res.text.splitlines()[0]
    else:
        assert res.status_code == 404
        assert res.json()["error"]["code"] == "NOT_FOUND"


# --- Extra: heatmap + detail + empty states ----------------------------------

def test_heatmap_returns_12_cells(client, auth_headers):
    res = client.get("/api/optimization/heatmap", headers=auth_headers)
    assert res.status_code == 200
    data = res.json()["data"]
    assert len(data) == 12  # 4 intervals x 3 time slots


def test_prediction_detail_includes_household(client, auth_headers, repo):
    ids = [h["id"] for h in repo.households[:1]]
    client.post("/api/predictions/batch", json={"household_ids": ids}, headers=auth_headers)
    res = client.get(f"/api/predictions/{ids[0]}", headers=auth_headers)
    assert res.status_code == 200
    detail = res.json()["data"]
    assert detail["household"]["id"] == ids[0]
    assert detail["recommended_script"].startswith("SCRIPT_")


def test_prediction_detail_unknown_household_returns_404(client, auth_headers):
    res = client.get("/api/predictions/hh-none", headers=auth_headers)
    assert res.status_code == 404
    assert res.json()["error"]["code"] == "NOT_FOUND"


def test_health_endpoint(client):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}
