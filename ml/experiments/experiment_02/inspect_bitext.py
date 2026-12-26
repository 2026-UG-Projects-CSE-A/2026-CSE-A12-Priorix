"""
PRIORIX — Experiment 02: Bitext Customer Support Dataset Inspection
Inspects schema, splits, columns, label distributions, duplicates, conflicts,
representative examples, and priority/urgency label availability.
No model training is performed.
"""

from __future__ import annotations

import json
import re
from collections import Counter
from pathlib import Path

import pandas as pd
from datasets import load_dataset

DATASET_ID = "bitext/Bitext-customer-support-llm-chatbot-training-dataset"
OUTPUT_DIR = Path(__file__).resolve().parent


def normalize_text(text: str) -> str:
    return re.sub(r"\s+", " ", str(text).strip().lower())


def main() -> None:
    print(f"Loading dataset: {DATASET_ID}")
    ds_dict = load_dataset(DATASET_ID)

    splits_info = {split: int(len(ds)) for split, ds in ds_dict.items()}
    print("Available splits:", splits_info)

    # Combine splits with split tag if multiple, or use primary split
    frames = []
    for split_name, ds in ds_dict.items():
        part = ds.to_pandas()
        part["_split"] = split_name
        frames.append(part)
    df = pd.concat(frames, ignore_index=True)

    columns_info = {
        col: str(df[col].dtype) for col in df.columns if col != "_split"
    }
    missing_counts = {
        col: int(df[col].isnull().sum()) for col in df.columns if col != "_split"
    }

    # Check text field ('instruction' if present)
    text_col = "instruction" if "instruction" in df.columns else df.columns[0]
    exact_dups = int(df[text_col].duplicated().sum())
    norm_series = df[text_col].fillna("").map(normalize_text)
    norm_dups = int(norm_series.duplicated().sum())

    # Check conflicting labels for repeated normalized texts
    df["_norm_text"] = norm_series
    intent_conflicts = 0
    category_conflicts = 0
    for _, grp in df.groupby("_norm_text"):
        if len(grp) <= 1:
            continue
        if "intent" in df.columns and grp["intent"].nunique() > 1:
            intent_conflicts += 1
        if "category" in df.columns and grp["category"].nunique() > 1:
            category_conflicts += 1

    category_dist = (
        df["category"].value_counts(dropna=False).to_dict()
        if "category" in df.columns
        else {}
    )
    intent_dist = (
        df["intent"].value_counts(dropna=False).to_dict()
        if "intent" in df.columns
        else {}
    )
    flags_sample = (
        df["flags"].value_counts(dropna=False).head(15).to_dict()
        if "flags" in df.columns
        else {}
    )

    # Representative examples per intent (2 per intent)
    examples_by_intent: dict[str, list[dict]] = {}
    if "intent" in df.columns:
        for intent_name, grp in df.groupby("intent"):
            sample_rows = grp.head(2)
            examples_by_intent[str(intent_name)] = [
                {
                    "category": str(r.get("category", "")),
                    "intent": str(r.get("intent", "")),
                    "flags": str(r.get("flags", "")),
                    "instruction": str(r.get(text_col, "")),
                }
                for _, r in sample_rows.iterrows()
            ]

    # Check placeholder patterns like {{Order Number}} or {order_id}
    placeholder_matches = (
        df[text_col].fillna("").astype(str).str.findall(r"\{\{?[^}]+\}\}?")
    )
    rows_with_placeholders = int((placeholder_matches.map(len) > 0).sum())
    placeholder_counter = Counter(p for row in placeholder_matches for p in row)

    summary = {
        "dataset_id": DATASET_ID,
        "splits": splits_info,
        "total_rows": int(len(df)),
        "columns": columns_info,
        "missing_values": missing_counts,
        "text_column": text_col,
        "exact_duplicate_texts": exact_dups,
        "normalized_duplicate_texts": norm_dups,
        "repeated_text_intent_conflicts": intent_conflicts,
        "repeated_text_category_conflicts": category_conflicts,
        "num_categories": len(category_dist),
        "category_distribution": {str(k): int(v) for k, v in category_dist.items()},
        "num_intents": len(intent_dist),
        "intent_distribution": {str(k): int(v) for k, v in intent_dist.items()},
        "top_flags": {str(k): int(v) for k, v in flags_sample.items()},
        "rows_with_placeholders": rows_with_placeholders,
        "top_placeholders": dict(placeholder_counter.most_common(15)),
        "examples_by_intent": examples_by_intent,
    }

    (OUTPUT_DIR / "inspection_summary.json").write_text(
        json.dumps(summary, indent=2), encoding="utf-8"
    )
    print("Saved inspection_summary.json")
    print("Total rows:", len(df))
    print("Columns:", list(columns_info.keys()))
    print("Categories:", len(category_dist), "| Intents:", len(intent_dist))
    print("Exact duplicate texts:", exact_dups, "| Normalized duplicates:", norm_dups)
    print("Intent conflicts:", intent_conflicts, "| Category conflicts:", category_conflicts)


if __name__ == "__main__":
    main()
