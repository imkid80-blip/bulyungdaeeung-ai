# Created: 2026-07-02 15:31:22
# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #8.2 (CSV upload validation)
"""FR-04 CSV upload endpoint tests: valid file, malformed file, missing columns."""

from __future__ import annotations

import io

import pandas as pd


def _csv_bytes(df: pd.DataFrame) -> bytes:
    buf = io.StringIO()
    df.to_csv(buf, index=False)
    return buf.getvalue().encode("utf-8")


def _valid_household_df(n: int = 5) -> pd.DataFrame:
    return pd.DataFrame(
        {
            "age_group": ["70plus"] * n,
            "housing_type": ["detached_house"] * n,
            "member_count": [2] * n,
            "floor": [1] * n,
            "region_type": ["rural"] * n,
            "visit_day": ["mon"] * n,
            "visit_time_slot": ["morning"] * n,
            "prior_contact_history": [0] * n,
        }
    )


def test_upload_valid_csv_creates_households(client, auth_headers, repo):
    before = len(repo.households)
    files = {"file": ("households.csv", _csv_bytes(_valid_household_df(5)), "text/csv")}
    res = client.post("/api/households/upload", files=files, headers=auth_headers)
    assert res.status_code == 201
    assert len(res.json()["data"]) == 5
    assert len(repo.households) == before + 5


def test_upload_csv_missing_columns_returns_400(client, auth_headers):
    df = _valid_household_df(3).drop(columns=["age_group", "floor"])
    files = {"file": ("bad.csv", _csv_bytes(df), "text/csv")}
    res = client.post("/api/households/upload", files=files, headers=auth_headers)
    assert res.status_code == 400
    body = res.json()
    assert body["error"]["code"] == "VALIDATION_ERROR"
    assert set(body["error"]["details"]["missing"]) == {"age_group", "floor"}


def test_upload_non_csv_returns_400(client, auth_headers):
    files = {"file": ("junk.bin", b"\x00\x01\x02 not a csv at all", "application/octet-stream")}
    res = client.post("/api/households/upload", files=files, headers=auth_headers)
    assert res.status_code == 400
    assert res.json()["error"]["code"] == "VALIDATION_ERROR"


def test_upload_csv_invalid_numeric_returns_400(client, auth_headers):
    df = _valid_household_df(2)
    df.loc[0, "member_count"] = "not-a-number"
    files = {"file": ("bad-numeric.csv", _csv_bytes(df), "text/csv")}
    res = client.post("/api/households/upload", files=files, headers=auth_headers)
    assert res.status_code == 400
    assert res.json()["error"]["code"] == "VALIDATION_ERROR"


def test_upload_then_predict_end_to_end(client, auth_headers):
    files = {"file": ("households.csv", _csv_bytes(_valid_household_df(4)), "text/csv")}
    up = client.post("/api/households/upload", files=files, headers=auth_headers)
    ids = [row["id"] for row in up.json()["data"]]
    res = client.post("/api/predictions/batch", json={"household_ids": ids}, headers=auth_headers)
    assert res.status_code == 200
    data = res.json()["data"]
    assert len(data) == 4
    # 70plus + detached_house + morning is the strongest response-rule combo:
    # response should be the argmax class for every uploaded row.
    for item in data:
        assert item["prob_response"] == max(
            item["prob_response"], item["prob_refuse"], item["prob_absent"], item["prob_unreachable"]
        )


def test_predictions_export_without_data_returns_404(client, auth_headers):
    res = client.get("/api/predictions/export", headers=auth_headers)
    assert res.status_code == 404
    assert res.json()["error"]["code"] == "NOT_FOUND"
