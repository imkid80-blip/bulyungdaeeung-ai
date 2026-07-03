# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #3.1 (Household entity)
"""Feature engineering shared between training and inference.

Categorical household fields are ordinal-encoded using fixed category lists so
the same encoding is reproduced at both train time and predict time without
needing to persist a separate encoder object.
"""

from __future__ import annotations

from typing import Any, Mapping

import numpy as np
import pandas as pd

AGE_GROUPS = ["20s", "30s", "40s", "50s", "60s", "70plus"]
HOUSING_TYPES = ["apartment", "detached_house", "multi_household", "officetel"]
REGION_TYPES = ["urban", "rural"]
VISIT_DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
VISIT_TIME_SLOTS = ["morning", "evening"]

FEATURE_COLUMNS = [
    "age_group",
    "housing_type",
    "member_count",
    "floor",
    "region_type",
    "visit_day",
    "visit_time_slot",
    "prior_contact_history",
]

_CATEGORY_MAPS: dict[str, list[str]] = {
    "age_group": AGE_GROUPS,
    "housing_type": HOUSING_TYPES,
    "region_type": REGION_TYPES,
    "visit_day": VISIT_DAYS,
    "visit_time_slot": VISIT_TIME_SLOTS,
}


def _encode_column(series: pd.Series, categories: list[str]) -> pd.Series:
    mapping = {value: idx for idx, value in enumerate(categories)}
    return series.map(mapping).fillna(-1).astype(int)


def build_feature_matrix(df: pd.DataFrame) -> pd.DataFrame:
    """Convert raw household rows into a numeric feature matrix for XGBoost."""
    missing = [c for c in FEATURE_COLUMNS if c not in df.columns]
    if missing:
        raise ValueError(f"Missing required columns: {missing}")

    out = pd.DataFrame(index=df.index)
    for col, categories in _CATEGORY_MAPS.items():
        out[col] = _encode_column(df[col], categories)
    out["member_count"] = df["member_count"].astype(int)
    out["floor"] = df["floor"].astype(int)
    out["prior_contact_history"] = df["prior_contact_history"].astype(int)
    return out[FEATURE_COLUMNS]


def encode_single_household(household: Mapping[str, Any]) -> pd.DataFrame:
    """Encode a single household dict (API request payload) the same way as training data."""
    row = {col: household.get(col) for col in FEATURE_COLUMNS}
    df = pd.DataFrame([row])
    return build_feature_matrix(df)


def feature_importance_ranking(importances: np.ndarray) -> list[str]:
    """Return feature names ordered by importance, descending."""
    order = np.argsort(importances)[::-1]
    return [FEATURE_COLUMNS[i] for i in order]
