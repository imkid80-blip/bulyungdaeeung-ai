# Created: 2026-07-02 15:21:37
# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #4.2 (predictions endpoints)
# Plan SC: FR-01 batch prediction, FR-02 top-3 features, FR-04 CSV upload/export, FR-05 synthetic generation
"""Prediction domain service: household ingestion + batch inference + export.

Error messages are English keys (see backend/app/ml/model.py NOTE on the
Korean-literal corruption workaround); the frontend i18n layer localizes them.
"""

from __future__ import annotations

import io
import uuid
from datetime import datetime, timezone
from typing import Any

import pandas as pd

from backend.app.core.errors import NotFoundApiError, ValidationApiError
from backend.app.db.repository import Repository
from backend.app.ml import model as ml_model
from backend.app.ml.features import FEATURE_COLUMNS

REQUIRED_CSV_COLUMNS = FEATURE_COLUMNS  # 8 household feature columns


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def generate_synthetic_households(repo: Repository, count: int, seed: int) -> list[dict[str, Any]]:
    """FR-05: generate `count` synthetic households (fixed seed) and store them."""
    from data.generator.synthetic_generator import generate_households

    df = generate_households(n=count, seed=seed)
    df = df.drop(columns=["created_at"])
    # Session-unique ids so repeated generations do not collide with prior batches.
    prefix = uuid.uuid4().hex[:8]
    df["id"] = [f"hh-{prefix}-{i:04d}" for i in range(len(df))]
    rows = df.to_dict(orient="records")
    for row in rows:
        row["member_count"] = int(row["member_count"])
        row["floor"] = int(row["floor"])
        row["prior_contact_history"] = int(row["prior_contact_history"])
    return repo.insert_households(rows)


def upload_households_csv(repo: Repository, file_bytes: bytes) -> list[dict[str, Any]]:
    """FR-04: parse an uploaded household CSV, validate columns, and store rows."""
    try:
        df = pd.read_csv(io.BytesIO(file_bytes))
    except Exception:
        raise ValidationApiError("CSV_PARSE_FAILED")

    missing = [c for c in REQUIRED_CSV_COLUMNS if c not in df.columns]
    if missing:
        raise ValidationApiError("CSV_MISSING_COLUMNS", {"missing": missing})
    if len(df) == 0:
        raise ValidationApiError("CSV_EMPTY")

    if "id" not in df.columns:
        prefix = uuid.uuid4().hex[:8]
        df["id"] = [f"hh-{prefix}-{i:04d}" for i in range(len(df))]

    keep = ["id"] + list(REQUIRED_CSV_COLUMNS)
    if "actual_result_label" in df.columns:
        keep.append("actual_result_label")
    rows = df[keep].to_dict(orient="records")
    for row in rows:
        try:
            row["member_count"] = int(row["member_count"])
            row["floor"] = int(row["floor"])
            row["prior_contact_history"] = int(row["prior_contact_history"])
        except (TypeError, ValueError):
            raise ValidationApiError("CSV_INVALID_NUMERIC", {"row_id": row.get("id")})
    return repo.insert_households(rows)


def predict_and_store(repo: Repository, household_ids: list[str]) -> list[dict[str, Any]]:
    """FR-01/FR-02: batch-predict the 4-class probabilities and persist results."""
    households = repo.get_households(household_ids)
    found_ids = {h["id"] for h in households}
    unknown = [hid for hid in household_ids if hid not in found_ids]
    if unknown:
        raise ValidationApiError("HOUSEHOLD_IDS_NOT_FOUND", {"unknown_ids": unknown[:20]})

    results = ml_model.predict_batch(households)

    prediction_rows = []
    predicted_at = _now_iso()
    for r in results:
        prediction_rows.append(
            {
                "household_id": r["household_id"],
                "predicted_at": predicted_at,
                "prob_response": r["prob_response"],
                "prob_refuse": r["prob_refuse"],
                "prob_absent": r["prob_absent"],
                "prob_unreachable": r["prob_unreachable"],
                "top3_features": r["top3_features"],
                "recommended_script": r["recommended_script_key"],
            }
        )
    repo.insert_predictions(prediction_rows)
    return results


def list_predictions(repo: Repository) -> list[dict[str, Any]]:
    """Return all predictions merged with household features for the S-002 table."""
    predictions = repo.get_predictions()
    households = {h["id"]: h for h in repo.get_households()}
    out = []
    for p in predictions:
        h = households.get(p["household_id"], {})
        merged = dict(p)
        for col in FEATURE_COLUMNS:
            merged[col] = h.get(col)
        out.append(merged)
    return out


def get_prediction_detail(repo: Repository, household_id: str) -> dict[str, Any]:
    """S-002 detail panel: latest prediction + household features."""
    prediction = repo.get_prediction_by_household(household_id)
    if prediction is None:
        raise NotFoundApiError("PREDICTION_NOT_FOUND")
    households = repo.get_households([household_id])
    detail = dict(prediction)
    detail["household"] = households[0] if households else None
    return detail


def export_predictions_csv(repo: Repository) -> str:
    """FR-04: download prediction results (probabilities included) as CSV."""
    rows = list_predictions(repo)
    if not rows:
        raise NotFoundApiError("NO_PREDICTIONS_TO_EXPORT")
    df = pd.DataFrame(rows)
    if "top3_features" in df.columns:
        df["top3_features"] = df["top3_features"].apply(
            lambda v: ";".join(f"{f['feature']}:{f['importance']}" for f in v) if isinstance(v, list) else v
        )
    buf = io.StringIO()
    df.to_csv(buf, index=False)
    return buf.getvalue()
