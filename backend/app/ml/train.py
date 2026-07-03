# Design Ref: docs/02-design/features/bulyungdaeeung.design.md #2.2 Data Flow, #3 Data Model
# Plan SC: prediction Top-2 accuracy >= 75% (Plan doc #4.2 Quality Criteria)
"""Train the XGBoost non-compliance-type classifier on synthetic household data.

Usage:
    python -m backend.app.ml.train --input data/output/households.csv
"""

from __future__ import annotations

import argparse
import json
import os

import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from xgboost import XGBClassifier

from backend.app.ml.features import FEATURE_COLUMNS, build_feature_matrix

RESULT_LABELS = ["response", "refuse", "absent", "unreachable"]
ARTIFACT_DIR = os.path.join(os.path.dirname(__file__), "artifacts")
MODEL_PATH = os.path.join(ARTIFACT_DIR, "model.joblib")
METRICS_PATH = os.path.join(ARTIFACT_DIR, "metrics.json")


def top_k_accuracy(y_true: np.ndarray, proba: np.ndarray, k: int = 2) -> float:
    top_k_preds = np.argsort(proba, axis=1)[:, -k:]
    hits = [y_true[i] in top_k_preds[i] for i in range(len(y_true))]
    return float(np.mean(hits))


def train(input_csv: str, seed: int = 42) -> dict:
    df = pd.read_csv(input_csv)
    if "actual_result_label" not in df.columns:
        raise ValueError("Input CSV must contain 'actual_result_label' column")

    X = build_feature_matrix(df)
    label_to_idx = {label: idx for idx, label in enumerate(RESULT_LABELS)}
    y = df["actual_result_label"].map(label_to_idx)
    if y.isna().any():
        raise ValueError("actual_result_label contains values outside RESULT_LABELS")
    y = y.astype(int).to_numpy()

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=seed, stratify=y
    )

    model = XGBClassifier(
        n_estimators=200,
        max_depth=5,
        learning_rate=0.1,
        objective="multi:softprob",
        num_class=len(RESULT_LABELS),
        eval_metric="mlogloss",
        random_state=seed,
        n_jobs=-1,
    )
    model.fit(X_train, y_train)

    proba = model.predict_proba(X_test)
    top1_acc = float(np.mean(np.argmax(proba, axis=1) == y_test))
    top2_acc = top_k_accuracy(y_test, proba, k=2)

    os.makedirs(ARTIFACT_DIR, exist_ok=True)
    joblib.dump({"model": model, "feature_columns": FEATURE_COLUMNS, "labels": RESULT_LABELS}, MODEL_PATH)

    metrics = {
        "top1_accuracy": top1_acc,
        "top2_accuracy": top2_acc,
        "train_rows": int(len(X_train)),
        "test_rows": int(len(X_test)),
        "seed": seed,
    }
    with open(METRICS_PATH, "w", encoding="utf-8") as f:
        json.dump(metrics, f, ensure_ascii=False, indent=2)

    return metrics


def main() -> None:
    parser = argparse.ArgumentParser(description="Train non-compliance prediction model")
    default_input = os.path.join(os.path.dirname(__file__), "..", "..", "..", "data", "output", "households.csv")
    parser.add_argument("--input", type=str, default=default_input)
    parser.add_argument("--seed", type=int, default=int(os.environ.get("RANDOM_SEED", 42)))
    args = parser.parse_args()

    metrics = train(args.input, args.seed)
    print(json.dumps(metrics, indent=2))
    if metrics["top2_accuracy"] < 0.75:
        print("WARNING: Top-2 accuracy below Plan Success Criteria (>= 75%)")


if __name__ == "__main__":
    main()
