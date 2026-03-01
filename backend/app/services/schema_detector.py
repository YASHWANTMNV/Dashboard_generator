from __future__ import annotations

from dataclasses import dataclass
from typing import List

import pandas as pd
from pandas.api.types import is_bool_dtype, is_datetime64_any_dtype, is_numeric_dtype
import warnings


@dataclass
class DetectedSchema:
    numeric_columns: List[str]
    categorical_columns: List[str]
    datetime_columns: List[str]


def _detect_datetime_columns(df: pd.DataFrame) -> list[str]:
    datetime_cols: list[str] = []
    for col in df.columns:
        series = df[col]
        if is_datetime64_any_dtype(series):
            datetime_cols.append(col)
        elif series.dtype == "object":
            # Try parsing objects as datetime, treat as datetime if majority parses
            with warnings.catch_warnings():
                warnings.filterwarnings("ignore", message="Could not infer format*")
                parsed = pd.to_datetime(series, errors="coerce")
            if parsed.notna().mean() > 0.8:
                df[col] = parsed
                datetime_cols.append(col)
    return datetime_cols


def detect_schema(df: pd.DataFrame) -> DetectedSchema:
    """Detect numeric, categorical and datetime columns in a generic way."""
    datetime_cols = _detect_datetime_columns(df)

    numeric_cols: list[str] = []
    categorical_cols: list[str] = []

    for col in df.columns:
        series = df[col]
        if col in datetime_cols:
            continue
        if is_bool_dtype(series):
            categorical_cols.append(col)
        elif is_numeric_dtype(series):
            numeric_cols.append(col)
        else:
            # Fallback: treat low-cardinality object columns as categorical
            unique_ratio = series.nunique(dropna=True) / max(len(series), 1)
            if unique_ratio < 0.5:
                categorical_cols.append(col)
            else:
                # High-cardinality free text, leave out of structured analysis for now
                continue

    return DetectedSchema(
        numeric_columns=numeric_cols,
        categorical_columns=categorical_cols,
        datetime_columns=datetime_cols,
    )

