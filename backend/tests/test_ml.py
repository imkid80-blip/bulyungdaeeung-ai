# Created: 2026-07-02 14:49:03
# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #8.2 L1 API test scenarios (prediction shape)
"""Unit tests for the synthetic data generator and ML training/inference pipeline."""

import os
import sys

import numpy as np
import pytest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))

from data.generator.synthetic_generator import (  # noqa: E402
    AGE_GROUPS,
    HOUSING_TYPES,
    RESULT_LABELS,
    generate_households,
    generate_visit_history,
)
from backend.app.ml.features import FEATURE_COLUMNS, build_feature_matrix, encode_single_household  # noqa: E402
from backend.app.ml import model as ml_model  # noqa: E402


def test_generate_households_shape_and_values():
    df = generate_households(n=500, seed=1)
    assert len(df) == 500
    assert set(df["age_group"].unique()).issubset(set(AGE_GROUPS))
    assert set(df["housing_type"].unique()).issubset(set(HOUSING_TYPES))
    assert set(df["actual_result_label"].unique()).issubset(set(RESULT_LABELS))
    assert df["member_count"].between(1, 6).all()
    assert df["floor"].between(1, 20).all()


def test_generate_households_reproducible_with_seed():
    df1 = generate_households(n=200, seed=42)
    df2 = generate_households(n=200, seed=42)
    assert df1["actual_result_label"].tolist() == df2["actual_result_label"].tolist()


def test_generate_visit_history_references_valid_households():
    households = generate_households(n=100, seed=7)
    visits = generate_visit_history(households, n=300, seed=7)
    assert len(visits) == 300
    assert visits["household_id"].isin(households["id"]).all()
    assert visits["visit_sequence"].between(1, 7).all()
    assert (visits["cost"] > 0).all()


def test_build_feature_matrix_encodes_all_columns():
    df = generate_households(n=50, seed=3)
    X = build_feature_matrix(df)
    assert list(X.columns) == FEATURE_COLUMNS
    assert len(X) == 50
    assert X.select_dtypes(include=[np.number]).shape[1] == len(FEATURE_COLUMNS)


def test_encode_single_household_matches_batch_encoding():
    household = {
        "age_group": "70plus",
        "housing_type": "detached_house",
        "member_count": 2,
        "floor": 1,
        "region_type": "rural",
        "visit_day": "mon",
        "visit_time_slot": "morning",
        "prior_contact_history": 0,
    }
    encoded = encode_single_household(household)
    assert list(encoded.columns) == FEATURE_COLUMNS
    assert encoded.iloc[0]["age_group"] == AGE_GROUPS.index("70plus")


@pytest.mark.skipif(
    not os.path.exists(ml_model.MODEL_PATH),
    reason="model artifact not trained yet; run `python -m backend.app.ml.train` first",
)
def test_predict_batch_returns_valid_probability_distribution():
    households = [
        {
            "id": "hh-test-1",
            "age_group": "70plus",
            "housing_type": "detached_house",
            "member_count": 2,
            "floor": 1,
            "region_type": "rural",
            "visit_day": "mon",
            "visit_time_slot": "morning",
            "prior_contact_history": 0,
        },
        {
            "id": "hh-test-2",
            "age_group": "20s",
            "housing_type": "officetel",
            "member_count": 1,
            "floor": 15,
            "region_type": "urban",
            "visit_day": "wed",
            "visit_time_slot": "evening",
            "prior_contact_history": 4,
        },
    ]
    results = ml_model.predict_batch(households)
    assert len(results) == 2
    for r in results:
        total = r["prob_response"] + r["prob_refuse"] + r["prob_absent"] + r["prob_unreachable"]
        assert abs(total - 1.0) < 0.01
        assert len(r["top3_features"]) == 3
        assert r["recommended_script_key"].startswith("SCRIPT_")


def test_predict_batch_empty_input_returns_empty_list():
    assert ml_model.predict_batch([]) == []
