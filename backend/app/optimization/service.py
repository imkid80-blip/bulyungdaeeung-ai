# Created: 2026-07-02 15:22:35
# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #4.1 optimization endpoints
# Plan SC: FR-06 marginal utility curve, FR-07 interval x time-slot heatmap,
#          FR-08 early-stop list, FR-09 budget scenario
"""Re-contact optimization analytics computed from visit_history + predictions.

All monetary values are KRW. Response-rate math:
  - per-sequence response rate r_k = P(result == "response" | visit_sequence == k)
  - cumulative response rate C_k = 1 - prod(1 - r_i, i=1..k)
    (probability at least one of the first k visits succeeded)
  - marginal response rate M_k = C_k - C_(k-1)  (diminishing returns curve)
  - marginal utility ratio U_k = M_k / avg_cost_k, scaled per 10,000 KRW
"""

from __future__ import annotations

import io
from typing import Any

import pandas as pd

from backend.app.core.errors import NotFoundApiError
from backend.app.db.repository import Repository

MAX_VISIT_COUNT = 7
INTERVAL_BUCKETS = [1, 3, 7, 14]
TIME_SLOTS = ["morning", "evening", "mixed"]
EARLY_STOP_RESPONSE_THRESHOLD = 0.35
EARLY_STOP_MIN_PRIOR_CONTACTS = 3


def _visits_df(repo: Repository) -> pd.DataFrame:
    visits = repo.get_visit_history()
    if not visits:
        raise NotFoundApiError("NO_VISIT_HISTORY")
    return pd.DataFrame(visits)


def compute_marginal_utility(repo: Repository) -> list[dict[str, Any]]:
    """FR-06: cumulative/marginal response rate + marginal cost per visit sequence (1-7)."""
    df = _visits_df(repo)

    out = []
    cumulative_miss = 1.0
    prev_cumulative = 0.0
    for seq in range(1, MAX_VISIT_COUNT + 1):
        seq_rows = df[df["visit_sequence"] == seq]
        if len(seq_rows) == 0:
            response_rate = 0.0
            avg_cost = 0.0
        else:
            response_rate = float((seq_rows["result"] == "response").mean())
            avg_cost = float(seq_rows["cost"].mean())

        cumulative_miss *= 1 - response_rate
        cumulative_rate = 1 - cumulative_miss
        marginal_rate = cumulative_rate - prev_cumulative
        utility_ratio = (marginal_rate / avg_cost * 10_000) if avg_cost > 0 else 0.0

        out.append(
            {
                "visit_sequence": seq,
                "response_rate": round(response_rate, 4),
                "cumulative_response_rate": round(cumulative_rate, 4),
                "marginal_response_rate": round(marginal_rate, 4),
                "avg_cost": round(avg_cost, 2),
                "marginal_utility_ratio": round(utility_ratio, 4),
                "sample_count": int(len(seq_rows)),
            }
        )
        prev_cumulative = cumulative_rate
    return out


def compute_heatmap(repo: Repository) -> list[dict[str, Any]]:
    """FR-07: response rate per (interval_days x time_slot) cell."""
    df = _visits_df(repo)
    if "interval_days" not in df.columns:
        raise NotFoundApiError("VISIT_HISTORY_MISSING_INTERVAL")

    cells = []
    for interval in INTERVAL_BUCKETS:
        for slot in TIME_SLOTS:
            cell_rows = df[(df["interval_days"] == interval) & (df["time_slot"] == slot)]
            count = int(len(cell_rows))
            rate = float((cell_rows["result"] == "response").mean()) if count > 0 else 0.0
            cells.append(
                {
                    "interval_days": interval,
                    "time_slot": slot,
                    "response_rate": round(rate, 4),
                    "sample_count": count,
                }
            )
    return cells


def compute_budget_scenario(repo: Repository, budget_per_household: float) -> dict[str, Any]:
    """FR-09: max visit count whose cumulative avg cost fits the budget, plus expected response rate."""
    curve = compute_marginal_utility(repo)

    recommended = 1
    cumulative_cost = 0.0
    expected_rate = curve[0]["cumulative_response_rate"]
    total_cost_at_recommended = curve[0]["avg_cost"]
    for point in curve:
        cumulative_cost += point["avg_cost"]
        if cumulative_cost <= budget_per_household:
            recommended = point["visit_sequence"]
            expected_rate = point["cumulative_response_rate"]
            total_cost_at_recommended = cumulative_cost
        else:
            break

    return {
        "budget_per_household": budget_per_household,
        "recommended_visit_count": recommended,
        "expected_response_rate": round(float(expected_rate), 4),
        "total_expected_cost": round(float(total_cost_at_recommended), 2),
    }


def compute_early_stop_list(repo: Repository) -> list[dict[str, Any]]:
    """FR-08: households where further re-contact is not worth the cost.

    Criteria (Design #4.1): latest predicted response probability below
    EARLY_STOP_RESPONSE_THRESHOLD and prior contact history at or above
    EARLY_STOP_MIN_PRIOR_CONTACTS.
    """
    predictions = repo.get_predictions()
    if not predictions:
        raise NotFoundApiError("NO_PREDICTIONS")
    households = {h["id"]: h for h in repo.get_households()}

    latest: dict[str, dict[str, Any]] = {}
    for p in predictions:
        hid = p["household_id"]
        if hid not in latest or str(p.get("predicted_at", "")) > str(latest[hid].get("predicted_at", "")):
            latest[hid] = p

    out = []
    for hid, p in latest.items():
        h = households.get(hid)
        if h is None:
            continue
        prob_response = float(p["prob_response"])
        prior_contacts = int(h.get("prior_contact_history", 0))
        if prob_response < EARLY_STOP_RESPONSE_THRESHOLD and prior_contacts >= EARLY_STOP_MIN_PRIOR_CONTACTS:
            out.append(
                {
                    "household_id": hid,
                    "prob_response": round(prob_response, 4),
                    "prior_contact_history": prior_contacts,
                    "age_group": h.get("age_group"),
                    "housing_type": h.get("housing_type"),
                    "region_type": h.get("region_type"),
                    "reason": "LOW_RESPONSE_PROB_AND_CONTACT_FATIGUE",
                }
            )
    out.sort(key=lambda r: r["prob_response"])
    return out


def export_early_stop_csv(repo: Repository) -> str:
    rows = compute_early_stop_list(repo)
    if not rows:
        raise NotFoundApiError("EARLY_STOP_LIST_EMPTY")
    buf = io.StringIO()
    pd.DataFrame(rows).to_csv(buf, index=False)
    return buf.getvalue()
