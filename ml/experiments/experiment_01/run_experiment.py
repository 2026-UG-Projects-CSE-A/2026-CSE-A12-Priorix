"""
PRIORIX — Experiment 01: Dataset Predictive Signal Validation
Evaluates whether Ticket Subject + Ticket Description carry genuine predictive
signal for Ticket Type (5-class) and Ticket Priority (4-class) on
suraj520/customer-support-ticket-dataset without data leakage.
"""

from __future__ import annotations

import json
import re
from collections import Counter
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.dummy import DummyClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import GroupShuffleSplit
from sklearn.pipeline import Pipeline

RANDOM_SEED = 42
DATASET_PATH = Path(
    r"C:\Users\ULLAS\.cache\kagglehub\datasets\suraj520\customer-support-ticket-dataset\versions\1\customer_support_tickets.csv"
)
OUTPUT_DIR = Path(__file__).resolve().parent


def normalize_for_dedup(text: str) -> str:
    """Normalize text for duplicate/group detection without mutating source text."""
    return re.sub(r"\s+", " ", str(text).strip().lower())


def build_tfidf_lr_pipeline(seed: int = RANDOM_SEED) -> Pipeline:
    """Create TF-IDF (word 1-2 n-grams) + Logistic Regression pipeline."""
    return Pipeline(
        [
            (
                "tfidf",
                TfidfVectorizer(
                    ngram_range=(1, 2),
                    max_features=20000,
                    sublinear_tf=True,
                ),
            ),
            (
                "clf",
                LogisticRegression(
                    max_iter=1000,
                    random_state=seed,
                ),
            ),
        ]
    )


def evaluate_model(
    y_true: pd.Series, y_pred: np.ndarray, labels: list[str]
) -> dict:
    """Compute accuracy, macro precision/recall/F1, per-class report, and confusion matrix."""
    return {
        "accuracy": round(float(accuracy_score(y_true, y_pred)), 4),
        "macro_precision": round(
            float(precision_score(y_true, y_pred, average="macro", zero_division=0)), 4
        ),
        "macro_recall": round(
            float(recall_score(y_true, y_pred, average="macro", zero_division=0)), 4
        ),
        "macro_f1": round(
            float(f1_score(y_true, y_pred, average="macro", zero_division=0)), 4
        ),
        "labels": labels,
        "confusion_matrix": confusion_matrix(y_true, y_pred, labels=labels).tolist(),
        "classification_report": classification_report(
            y_true, y_pred, labels=labels, output_dict=True, zero_division=0
        ),
    }


def audit_quality(df: pd.DataFrame) -> dict:
    """Inspect repeated descriptions, label conflicts, placeholders, and obvious mismatches."""
    norm_desc = df["Ticket Description"].fillna("").map(normalize_for_dedup)
    df = df.copy()
    df["_norm_desc"] = norm_desc

    desc_counts = norm_desc.value_counts()
    repeated_groups = desc_counts[desc_counts > 1]

    type_conflicts = 0
    priority_conflicts = 0
    conflict_examples = []

    for desc_key, group in df.groupby("_norm_desc"):
        if len(group) <= 1:
            continue
        unique_types = group["Ticket Type"].nunique()
        unique_priorities = group["Ticket Priority"].nunique()
        if unique_types > 1:
            type_conflicts += 1
        if unique_priorities > 1:
            priority_conflicts += 1
        if len(conflict_examples) < 5 and (unique_types > 1 or unique_priorities > 1):
            conflict_examples.append(
                {
                    "occurrences": int(len(group)),
                    "description_preview": group["Ticket Description"].iloc[0][:140],
                    "ticket_types": dict(Counter(group["Ticket Type"])),
                    "ticket_priorities": dict(Counter(group["Ticket Priority"])),
                }
            )

    placeholder_matches = df["Ticket Description"].fillna("").str.findall(r"\{[a-zA-Z0-9_]+\}")
    all_placeholders = Counter(p for row in placeholder_matches for p in row)
    rows_with_placeholders = int((placeholder_matches.map(len) > 0).sum())

    # Detect obvious subject-vs-type mismatches (e.g. Subject="Account access" with Ticket Type="Billing inquiry")
    subject_type_crosstab = pd.crosstab(df["Ticket Subject"], df["Ticket Type"])
    refund_subj_non_refund_type = int(
        df[(df["Ticket Subject"] == "Refund request") & (df["Ticket Type"] != "Refund request")].shape[0]
    )

    return {
        "total_rows": int(len(df)),
        "unique_normalized_descriptions": int(norm_desc.nunique()),
        "repeated_normalized_description_groups": int(len(repeated_groups)),
        "extra_duplicate_rows": int(len(df) - norm_desc.nunique()),
        "repeated_groups_with_conflicting_ticket_type": int(type_conflicts),
        "repeated_groups_with_conflicting_ticket_priority": int(priority_conflicts),
        "conflict_examples": conflict_examples,
        "rows_with_placeholders": rows_with_placeholders,
        "placeholder_rate": round(rows_with_placeholders / len(df), 4),
        "placeholder_counts": dict(all_placeholders),
        "subject_refund_with_other_ticket_type_count": refund_subj_non_refund_type,
        "subject_vs_type_sample_crosstab": subject_type_crosstab.head(6).to_dict(),
    }


def make_group_splits(df: pd.DataFrame, seed: int = RANDOM_SEED):
    """Split into 70% train / 15% val / 15% test grouped by normalized description."""
    groups = df["Ticket Description"].fillna("").map(normalize_for_dedup)

    gss_outer = GroupShuffleSplit(n_splits=1, test_size=0.30, random_state=seed)
    train_idx, temp_idx = next(gss_outer.split(df, groups=groups))

    temp_df = df.iloc[temp_idx]
    temp_groups = groups.iloc[temp_idx]
    gss_inner = GroupShuffleSplit(n_splits=1, test_size=0.50, random_state=seed)
    val_rel_idx, test_rel_idx = next(gss_inner.split(temp_df, groups=temp_groups))

    val_idx = temp_idx[val_rel_idx]
    test_idx = temp_idx[test_rel_idx]

    train_descs = set(groups.iloc[train_idx])
    val_descs = set(groups.iloc[val_idx])
    test_descs = set(groups.iloc[test_idx])

    assert train_descs.isdisjoint(val_descs), "Leakage between train and val!"
    assert train_descs.isdisjoint(test_descs), "Leakage between train and test!"
    assert val_descs.isdisjoint(test_descs), "Leakage between val and test!"

    return train_idx, val_idx, test_idx


def run_task(
    df: pd.DataFrame,
    train_idx: np.ndarray,
    val_idx: np.ndarray,
    test_idx: np.ndarray,
    target_col: str,
    seed: int = RANDOM_SEED,
) -> dict:
    """Run majority baseline, TF-IDF + LR, and shuffled-label sanity check for a target."""
    text = (
        df["Ticket Subject"].fillna("").astype(str).str.strip()
        + " "
        + df["Ticket Description"].fillna("").astype(str).str.strip()
    )
    X_train, y_train = text.iloc[train_idx], df[target_col].iloc[train_idx]
    X_val, y_val = text.iloc[val_idx], df[target_col].iloc[val_idx]
    X_test, y_test = text.iloc[test_idx], df[target_col].iloc[test_idx]

    labels = sorted(df[target_col].unique().tolist())

    # 1. Majority-class baseline
    majority = DummyClassifier(strategy="most_frequent")
    majority.fit(X_train, y_train)
    maj_val = evaluate_model(y_val, majority.predict(X_val), labels)
    maj_test = evaluate_model(y_test, majority.predict(X_test), labels)

    # 2. TF-IDF + Logistic Regression
    model = build_tfidf_lr_pipeline(seed)
    model.fit(X_train, y_train)
    lr_val = evaluate_model(y_val, model.predict(X_val), labels)
    lr_test = evaluate_model(y_test, model.predict(X_test), labels)

    # 3. Shuffled-label sanity check
    rng = np.random.default_rng(seed)
    y_train_shuffled = pd.Series(
        rng.permutation(y_train.to_numpy()), index=y_train.index
    )
    shuffled_model = build_tfidf_lr_pipeline(seed)
    shuffled_model.fit(X_train, y_train_shuffled)
    shuf_val = evaluate_model(y_val, shuffled_model.predict(X_val), labels)
    shuf_test = evaluate_model(y_test, shuffled_model.predict(X_test), labels)

    return {
        "target": target_col,
        "num_classes": len(labels),
        "labels": labels,
        "majority_baseline": {"validation": maj_val, "test": maj_test},
        "tfidf_logreg": {"validation": lr_val, "test": lr_test},
        "shuffled_sanity_check": {"validation": shuf_val, "test": shuf_test},
    }


def format_cm(cm: list[list[int]], labels: list[str]) -> str:
    header = "| Actual \\ Predicted | " + " | ".join(labels) + " |"
    sep = "| --- | " + " | ".join(["---"] * len(labels)) + " |"
    rows = [
        f"| **{lbl}** | " + " | ".join(str(v) for v in row) + " |"
        for lbl, row in zip(labels, cm)
    ]
    return "\n".join([header, sep, *rows])


def assess_suitability(task_res: dict) -> tuple[str, str]:
    """Determine suitability strictly from test Macro F1 lift over baselines."""
    test_lr = task_res["tfidf_logreg"]["test"]
    test_maj = task_res["majority_baseline"]["test"]
    test_shuf = task_res["shuffled_sanity_check"]["test"]

    f1_lift_over_maj = test_lr["macro_f1"] - test_maj["macro_f1"]
    acc_lift_over_maj = test_lr["accuracy"] - test_maj["accuracy"]

    if test_lr["macro_f1"] < 0.35 and f1_lift_over_maj < 0.25 and acc_lift_over_maj < 0.08:
        return (
            "UNSUITABLE",
            (
                f"TF-IDF + Logistic Regression achieves only {test_lr['accuracy']:.4f} accuracy "
                f"and {test_lr['macro_f1']:.4f} macro F1 on test, barely differing from the "
                f"majority baseline ({test_maj['accuracy']:.4f} acc) and shuffled-label sanity "
                f"check ({test_shuf['accuracy']:.4f} acc, {test_shuf['macro_f1']:.4f} macro F1). "
                "The text does not carry genuine predictive signal for this label."
            ),
        )
    if test_lr["macro_f1"] < 0.65:
        return (
            "SUITABLE AFTER CLEANING / SUPPLEMENTATION",
            (
                f"Moderate signal detected (test accuracy {test_lr['accuracy']:.4f}, "
                f"macro F1 {test_lr['macro_f1']:.4f}), but noisy/template artifacts limit performance."
            ),
        )
    return (
        "SUITABLE",
        f"Strong signal detected (test accuracy {test_lr['accuracy']:.4f}, macro F1 {test_lr['macro_f1']:.4f}).",
    )


def write_report(config: dict, quality: dict, type_res: dict, prio_res: dict) -> None:
    type_verdict, type_reason = assess_suitability(type_res)
    prio_verdict, prio_reason = assess_suitability(prio_res)

    def metrics_row(name: str, m: dict) -> str:
        return (
            f"| {name} | {m['accuracy']:.4f} | {m['macro_precision']:.4f} | "
            f"{m['macro_recall']:.4f} | {m['macro_f1']:.4f} |"
        )

    lines = [
        "# PRIORIX — Experiment 01: Dataset Predictive Signal Validation",
        "",
        "## 1. Experiment Configuration",
        f"- **Dataset**: `{config['dataset_path']}` (read-only)",
        f"- **Random seed**: `{config['random_seed']}`",
        f"- **Input features**: `{', '.join(config['input_features'])}` (no post-resolution fields)",
        f"- **Split sizes (grouped by normalized description)**: Train `{config['splits']['train_rows']}`, Validation `{config['splits']['val_rows']}`, Test `{config['splits']['test_rows']}`",
        "- **Leakage check**: Verified 0 overlapping normalized descriptions across train/val/test.",
        "",
        "## 2. Dataset Quality Report",
        f"- **Total rows**: {quality['total_rows']}",
        f"- **Unique normalized descriptions**: {quality['unique_normalized_descriptions']}",
        f"- **Repeated description groups**: {quality['repeated_normalized_description_groups']} ({quality['extra_duplicate_rows']} extra duplicate rows)",
        f"- **Repeated groups with conflicting `Ticket Type`**: {quality['repeated_groups_with_conflicting_ticket_type']}",
        f"- **Repeated groups with conflicting `Ticket Priority`**: {quality['repeated_groups_with_conflicting_ticket_priority']}",
        f"- **Rows containing template placeholders (`{{...}}`)**: {quality['rows_with_placeholders']} ({quality['placeholder_rate'] * 100:.2f}%) — counts: `{quality['placeholder_counts']}`",
        f"- **Obvious subject-vs-type mismatch example**: `Ticket Subject == 'Refund request'` paired with a non-refund `Ticket Type` in {quality['subject_refund_with_other_ticket_type_count']} rows.",
        "",
        "## 3. Ticket Type (5-Class) Results — Test Split",
        "| Model | Accuracy | Macro Precision | Macro Recall | Macro F1 |",
        "| --- | --- | --- | --- | --- |",
        metrics_row("Majority Baseline", type_res["majority_baseline"]["test"]),
        metrics_row("Shuffled-Label Sanity (TF-IDF + LR)", type_res["shuffled_sanity_check"]["test"]),
        metrics_row("TF-IDF + Logistic Regression", type_res["tfidf_logreg"]["test"]),
        "",
        "### Confusion Matrix (Ticket Type — Test Split)",
        format_cm(
            type_res["tfidf_logreg"]["test"]["confusion_matrix"],
            type_res["labels"],
        ),
        "",
        "## 4. Ticket Priority (4-Class) Results — Test Split",
        "| Model | Accuracy | Macro Precision | Macro Recall | Macro F1 |",
        "| --- | --- | --- | --- | --- |",
        metrics_row("Majority Baseline", prio_res["majority_baseline"]["test"]),
        metrics_row("Shuffled-Label Sanity (TF-IDF + LR)", prio_res["shuffled_sanity_check"]["test"]),
        metrics_row("TF-IDF + Logistic Regression", prio_res["tfidf_logreg"]["test"]),
        "",
        "### Confusion Matrix (Ticket Priority — Test Split)",
        format_cm(
            prio_res["tfidf_logreg"]["test"]["confusion_matrix"],
            prio_res["labels"],
        ),
        "",
        "## 5. Final Suitability Recommendations",
        f"- **Ticket Type (Category Classification)**: **{type_verdict}** — {type_reason}",
        f"- **Ticket Priority (Priority Prediction)**: **{prio_verdict}** — {prio_reason}",
        "",
    ]
    (OUTPUT_DIR / "report.md").write_text("\n".join(lines), encoding="utf-8")


def main() -> None:
    df = pd.read_csv(DATASET_PATH)
    quality = audit_quality(df)
    train_idx, val_idx, test_idx = make_group_splits(df, RANDOM_SEED)

    config = {
        "experiment": "experiment_01_predictive_signal_validation",
        "dataset_path": str(DATASET_PATH),
        "random_seed": RANDOM_SEED,
        "input_features": ["Ticket Subject", "Ticket Description"],
        "excluded_post_resolution_fields": [
            "Ticket Status",
            "Resolution",
            "First Response Time",
            "Time to Resolution",
            "Customer Satisfaction Rating",
        ],
        "model": {
            "vectorizer": "TfidfVectorizer(ngram_range=(1,2), max_features=20000, sublinear_tf=True)",
            "classifier": "LogisticRegression(max_iter=1000, random_state=42)",
        },
        "splits": {
            "strategy": "GroupShuffleSplit on normalized Ticket Description (70/15/15)",
            "train_rows": int(len(train_idx)),
            "val_rows": int(len(val_idx)),
            "test_rows": int(len(test_idx)),
        },
    }

    type_results = run_task(df, train_idx, val_idx, test_idx, "Ticket Type", RANDOM_SEED)
    priority_results = run_task(df, train_idx, val_idx, test_idx, "Ticket Priority", RANDOM_SEED)

    type_verdict, type_reason = assess_suitability(type_results)
    prio_verdict, prio_reason = assess_suitability(priority_results)

    results = {
        "config": config,
        "dataset_quality": quality,
        "ticket_type": type_results,
        "ticket_priority": priority_results,
        "recommendations": {
            "ticket_type": {"verdict": type_verdict, "reason": type_reason},
            "ticket_priority": {"verdict": prio_verdict, "reason": prio_reason},
        },
    }

    (OUTPUT_DIR / "config.json").write_text(json.dumps(config, indent=2), encoding="utf-8")
    (OUTPUT_DIR / "results.json").write_text(json.dumps(results, indent=2), encoding="utf-8")
    write_report(config, quality, type_results, priority_results)

    print("Experiment 01 completed successfully.")
    print("Ticket Type  -> Test Acc:", type_results["tfidf_logreg"]["test"]["accuracy"],
          "| Macro F1:", type_results["tfidf_logreg"]["test"]["macro_f1"],
          "| Verdict:", type_verdict)
    print("Ticket Prio  -> Test Acc:", priority_results["tfidf_logreg"]["test"]["accuracy"],
          "| Macro F1:", priority_results["tfidf_logreg"]["test"]["macro_f1"],
          "| Verdict:", prio_verdict)


if __name__ == "__main__":
    main()
