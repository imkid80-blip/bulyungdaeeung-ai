# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #3.3 (households, visit_history schema)
# Plan SC: prediction Top-2 accuracy >= 75% (synthetic data correlation quality drives this metric)
"""
Synthetic data generator for door-to-door survey non-compliance prediction.

Generates households / visit_history rows using rule-based probabilities + noise.
RANDOM_SEED is fixed by default so the same dataset is reproducible
(Plan/Design decision: reproducible seed).

Category values are stored as English codes (age_group, housing_type, ...) so the
dataset stays encoding-safe across platforms; the frontend maps codes to Korean
labels for display.

Usage:
    python data/generator/synthetic_generator.py --households 10000 --visits 30000
"""

from __future__ import annotations

import argparse
import os

import numpy as np
import pandas as pd

RESULT_LABELS = ["response", "refuse", "absent", "unreachable"]

AGE_GROUPS = ["20s", "30s", "40s", "50s", "60s", "70plus"]
HOUSING_TYPES = ["apartment", "detached_house", "multi_household", "officetel"]
REGION_TYPES = ["urban", "rural"]
VISIT_DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
VISIT_TIME_SLOTS = ["morning", "evening"]


# Per-category logit contributions to [response, refuse, absent, unreachable].
# Values are tuned so the feature -> outcome relationship is strong enough for a
# classifier to learn (Plan SC: Top-2 accuracy >= 75%) while still leaving some
# irreducible noise, matching the PRD's example rules (e.g. elderly+detached+morning
# -> high response; single-member+urban+morning -> high absent).
_AGE_LOGITS = {
    "20s": [-1.0, 0.3, 1.4, 0.5],
    "30s": [-0.5, 0.2, 0.9, 0.3],
    "40s": [0.2, 0.0, 0.3, 0.0],
    "50s": [0.6, -0.2, -0.2, -0.2],
    "60s": [1.3, -0.5, -0.6, -0.3],
    "70plus": [1.9, -0.7, -0.9, -0.4],
}
_HOUSING_LOGITS = {
    "apartment": [0.1, 0.2, 0.0, 0.2],
    "detached_house": [1.0, -0.2, -0.4, -0.3],
    "multi_household": [-0.2, 0.2, 0.3, 0.1],
    "officetel": [-0.6, 0.0, 0.6, 0.5],
}
_REGION_LOGITS = {
    "urban": [-0.5, 0.2, 0.8, 0.3],
    "rural": [0.7, -0.2, -0.8, -0.2],
}
_TIME_LOGITS = {
    "morning": [0.7, 0.0, -0.3, -0.2],
    "evening": [-0.6, 0.2, 0.5, 0.3],
}


def _row_logits(row: pd.Series) -> np.ndarray:
    logits = np.zeros(4)
    logits += np.array(_AGE_LOGITS[row["age_group"]])
    logits += np.array(_HOUSING_LOGITS[row["housing_type"]])
    logits += np.array(_REGION_LOGITS[row["region_type"]])
    logits += np.array(_TIME_LOGITS[row["visit_time_slot"]])

    # single-member household living in urban area visited in the morning -> strongly absent
    if row["member_count"] == 1 and row["region_type"] == "urban" and row["visit_time_slot"] == "morning":
        logits[2] += 1.6

    # elderly household in a detached house visited in the morning -> strongly responsive
    if row["age_group"] == "70plus" and row["housing_type"] == "detached_house" and row["visit_time_slot"] == "morning":
        logits[0] += 1.6

    # repeated prior contact -> contact fatigue increases refusal
    logits[1] += 0.22 * row["prior_contact_history"]

    # high floor apartment/officetel visited in the evening -> access control raises unreachable
    if row["floor"] >= 10 and row["housing_type"] in ("apartment", "officetel") and row["visit_time_slot"] == "evening":
        logits[3] += 1.2

    # larger households are slightly more likely to have someone home to respond
    logits[0] += 0.1 * (row["member_count"] - 1)
    logits[2] -= 0.07 * (row["member_count"] - 1)

    return logits


def _apply_rules(row: pd.Series, rng: np.random.Generator) -> np.ndarray:
    """Compute the 4-class probability vector from feature-driven logits + noise."""
    logits = _row_logits(row) + rng.normal(0, 0.3, size=4)
    exp_logits = np.exp(logits - logits.max())
    probs = exp_logits / exp_logits.sum()
    return probs


def generate_households(n: int, seed: int) -> pd.DataFrame:
    rng = np.random.default_rng(seed)

    df = pd.DataFrame(
        {
            "age_group": rng.choice(AGE_GROUPS, size=n, p=[0.10, 0.15, 0.18, 0.20, 0.19, 0.18]),
            "housing_type": rng.choice(HOUSING_TYPES, size=n, p=[0.45, 0.25, 0.20, 0.10]),
            "member_count": rng.integers(1, 7, size=n),
            "floor": rng.integers(1, 21, size=n),
            "region_type": rng.choice(REGION_TYPES, size=n, p=[0.6, 0.4]),
            "visit_day": rng.choice(VISIT_DAYS, size=n),
            "visit_time_slot": rng.choice(VISIT_TIME_SLOTS, size=n, p=[0.55, 0.45]),
            "prior_contact_history": rng.integers(0, 7, size=n),
        }
    )

    labels = np.empty(n, dtype=object)
    for i, row in df.iterrows():
        probs = _apply_rules(row, rng)
        labels[i] = rng.choice(RESULT_LABELS, p=probs)
    df["actual_result_label"] = labels

    df.insert(0, "id", [f"hh-{i:06d}" for i in range(n)])
    df["created_at"] = pd.Timestamp.utcnow()
    return df


def generate_visit_history(households: pd.DataFrame, n: int, seed: int) -> pd.DataFrame:
    """Sample households and generate re-contact visit history (visit_sequence 1-7).

    Cumulative response probability rises with visit sequence but with diminishing
    marginal returns -- this is the source data for the marginal-utility curve on
    the optimization dashboard.
    """
    rng = np.random.default_rng(seed + 1)
    cost_per_slot = {"morning": 12000, "evening": 15000}
    duration_range = (20, 60)

    household_ids = rng.choice(households["id"].to_numpy(), size=n, replace=True)
    visit_sequences = rng.integers(1, 8, size=n)
    time_slots = rng.choice(VISIT_TIME_SLOTS + ["mixed"], size=n, p=[0.4, 0.35, 0.25])
    # Re-contact interval buckets (days) used by the optimization heatmap (Design #4.1).
    interval_days = rng.choice([1, 3, 7, 14], size=n, p=[0.3, 0.3, 0.25, 0.15])

    results = np.empty(n, dtype=object)
    for i in range(n):
        seq = visit_sequences[i]
        # Diminishing-returns response curve as visit sequence increases.
        response_p = min(0.30 + 0.09 * seq, 0.92)
        refuse_p = 0.15
        absent_p = max(0.35 - 0.04 * seq, 0.05)
        unreachable_p = max(1 - response_p - refuse_p - absent_p, 0.02)
        probs = np.array([response_p, refuse_p, absent_p, unreachable_p])
        probs = probs / probs.sum()
        results[i] = rng.choice(RESULT_LABELS, p=probs)

    df = pd.DataFrame(
        {
            "id": [f"vh-{i:06d}" for i in range(n)],
            "household_id": household_ids,
            "visit_sequence": visit_sequences,
            "visit_datetime": pd.Timestamp.utcnow(),
            "time_slot": time_slots,
            "interval_days": interval_days,
            "result": results,
            "duration_minutes": rng.integers(duration_range[0], duration_range[1] + 1, size=n),
        }
    )
    df["cost"] = df["time_slot"].map(lambda s: cost_per_slot.get(s, 13500)) + rng.integers(-1000, 1000, size=n)
    return df


def main() -> None:
    parser = argparse.ArgumentParser(description="Synthetic data generator for survey non-compliance prediction")
    parser.add_argument("--households", type=int, default=10_000)
    parser.add_argument("--visits", type=int, default=30_000)
    parser.add_argument("--seed", type=int, default=int(os.environ.get("RANDOM_SEED", 42)))
    parser.add_argument("--out-dir", type=str, default=os.path.join(os.path.dirname(__file__), "..", "output"))
    args = parser.parse_args()

    os.makedirs(args.out_dir, exist_ok=True)

    households = generate_households(args.households, args.seed)
    visits = generate_visit_history(households, args.visits, args.seed)

    households_path = os.path.join(args.out_dir, "households.csv")
    visits_path = os.path.join(args.out_dir, "visit_history.csv")
    households.to_csv(households_path, index=False, encoding="utf-8")
    visits.to_csv(visits_path, index=False, encoding="utf-8")

    print(f"households: {len(households)} rows -> {households_path}")
    print(f"visit_history: {len(visits)} rows -> {visits_path}")
    print(households["actual_result_label"].value_counts(normalize=True))


if __name__ == "__main__":
    main()
