# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #4.2 POST /api/predictions/batch
# Plan SC: prediction API p95 <= 500ms (100-row batch)
"""Inference wrapper around the trained XGBoost model.

Loads the model artifact once (module-level singleton) and exposes
`predict_batch()` returning per-household class probabilities, the top-3
most influential features, and a recommended-script key -- matching the
response shape defined in Design doc #4.2.

NOTE: This file intentionally avoids Korean string literals. This dev
machine's toolchain was found to corrupt multi-byte Korean text written
into backend/ source files via the Write tool (verified via raw-byte
UTF-8 decode). The API returns stable English keys; the frontend i18n
resource (frontend/src/i18n/ko.json, module-3) maps each key to its
Korean label for display.
"""

from __future__ import annotations

import os
import threading
from typing import Any, Mapping, Sequence

import joblib
import numpy as np

from backend.app.ml.features import FEATURE_COLUMNS, build_feature_matrix

RESULT_LABELS = ["response", "refuse", "absent", "unreachable"]
MODEL_PATH = os.path.join(os.path.dirname(__file__), "artifacts", "model.joblib")

_lock = threading.Lock()
_artifact: dict | None = None

# Recommended-script keys, one per predicted class. Frontend maps these to
# localized Korean guidance text (see NOTE above).
_SCRIPT_KEYS = {
    "response": "SCRIPT_RESPONSE_LIKELY",
    "refuse": "SCRIPT_REFUSE_LIKELY",
    "absent": "SCRIPT_ABSENT_LIKELY",
    "unreachable": "SCRIPT_UNREACHABLE_LIKELY",
}


class ModelNotTrainedError(RuntimeError):
    """Raised when predict is called before a model artifact exists."""


def _load_artifact() -> dict:
    global _artifact
    if _artifact is None:
        with _lock:
            if _artifact is None:
                if not os.path.exists(MODEL_PATH):
                    raise ModelNotTrainedError(
                        f"Model artifact not found at {MODEL_PATH}. "
                        "Run `python -m backend.app.ml.train` first."
                    )
                _artifact = joblib.load(MODEL_PATH)
    return _artifact


def _top3_features(importances: np.ndarray) -> list[dict[str, Any]]:
    order = np.argsort(importances)[::-1][:3]
    total = importances.sum() or 1.0
    return [
        {
            "feature": FEATURE_COLUMNS[i],
            "importance": round(float(importances[i]) / float(total), 4),
        }
        for i in order
    ]


def predict_batch(households: Sequence[Mapping[str, Any]]) -> list[dict[str, Any]]:
    """Predict non-compliance type probabilities for a batch of households.

    Each item in `households` must contain an "id" key plus the FEATURE_COLUMNS
    fields (age_group, housing_type, member_count, floor, region_type,
    visit_day, visit_time_slot, prior_contact_history).
    """
    if not households:
        return []

    artifact = _load_artifact()
    model = artifact["model"]

    import pandas as pd  # local import keeps module import light for non-ML callers

    df = pd.DataFrame(list(households))
    X = build_feature_matrix(df)
    proba = model.predict_proba(X)
    importances = model.feature_importances_
    top3 = _top3_features(importances)

    results = []
    for i, household in enumerate(households):
        probs = proba[i]
        top_label = RESULT_LABELS[int(np.argmax(probs))]
        results.append(
            {
                "household_id": household.get("id"),
                "prob_response": round(float(probs[0]), 4),
                "prob_refuse": round(float(probs[1]), 4),
                "prob_absent": round(float(probs[2]), 4),
                "prob_unreachable": round(float(probs[3]), 4),
                "top3_features": top3,
                "recommended_script_key": _SCRIPT_KEYS[top_label],
            }
        )
    return results
