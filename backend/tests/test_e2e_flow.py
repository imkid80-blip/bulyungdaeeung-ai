# Created: 2026-07-02 16:47:01
# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #8.4 L3 E2E Scenario Tests
"""L3 full-journey tests at the API level, mirroring the PRD #06 user scenario:
login -> generate synthetic -> predict -> inspect detail -> optimization dashboard
-> budget scenario -> early-stop export.
"""

from __future__ import annotations

from backend.tests.conftest import ADMIN_EMAIL


def test_full_demo_journey(client):
    # Step 1: login (S-001)
    res = client.post("/api/auth/login", json={"email": ADMIN_EMAIL, "password": "admin1234!"})
    assert res.status_code == 200
    token = res.json()["data"]["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Step 2: generate synthetic households (S-002)
    res = client.post("/api/households/synthetic", json={"count": 100}, headers=headers)
    assert res.status_code == 201
    household_ids = [h["id"] for h in res.json()["data"]]
    assert len(household_ids) == 100

    # Step 3: batch prediction (S-002 table)
    res = client.post("/api/predictions/batch", json={"household_ids": household_ids}, headers=headers)
    assert res.status_code == 200
    predictions = res.json()["data"]
    assert len(predictions) == 100

    # Step 4: sort by response probability, inspect the lowest one (S-002 detail panel)
    lowest = min(predictions, key=lambda p: p["prob_response"])
    res = client.get(f"/api/predictions/{lowest['household_id']}", headers=headers)
    assert res.status_code == 200
    detail = res.json()["data"]
    assert detail["household"]["id"] == lowest["household_id"]
    assert len(detail["top3_features"]) == 3
    assert detail["recommended_script"].startswith("SCRIPT_")

    # Step 5: optimization dashboard (S-003)
    res = client.get("/api/optimization/marginal-utility", headers=headers)
    assert res.status_code == 200
    curve = res.json()["data"]
    assert len(curve) == 7

    res = client.get("/api/optimization/heatmap", headers=headers)
    assert res.status_code == 200
    assert len(res.json()["data"]) == 12

    # Step 6: budget scenario recalculation
    res = client.post(
        "/api/optimization/budget-scenario", json={"budget_per_household": 40000}, headers=headers
    )
    assert res.status_code == 200
    scenario = res.json()["data"]
    assert 1 <= scenario["recommended_visit_count"] <= 7
    assert scenario["total_expected_cost"] <= 40000

    # Step 7: early-stop list + prediction CSV downloads
    res = client.get("/api/optimization/early-stop-list", headers=headers)
    assert res.status_code == 200

    res = client.get("/api/predictions/export", headers=headers)
    assert res.status_code == 200
    assert res.headers["content-type"].startswith("text/csv")
    # 100 predictions + header row
    assert len(res.text.strip().splitlines()) == 101


def test_journey_blocked_without_login(client):
    """Every protected step of the journey must 401 without a token."""
    protected = [
        ("POST", "/api/households/synthetic", {"count": 10}),
        ("POST", "/api/predictions/batch", {"household_ids": ["x"]}),
        ("GET", "/api/predictions", None),
        ("GET", "/api/optimization/marginal-utility", None),
        ("POST", "/api/optimization/budget-scenario", {"budget_per_household": 1000}),
        ("GET", "/api/optimization/early-stop-list", None),
    ]
    for method, path, body in protected:
        res = client.post(path, json=body) if method == "POST" else client.get(path)
        assert res.status_code == 401, f"{method} {path} expected 401, got {res.status_code}"
