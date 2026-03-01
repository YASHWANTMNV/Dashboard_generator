from __future__ import annotations

from typing import Any, Dict, List

import pandas as pd

from app.services.schema_detector import DetectedSchema
from app.utils.helpers import (
    count_iqr_anomalies,
    describe_numeric_distribution,
    safe_mean,
)


def _highest_contributing_category_insights(df: pd.DataFrame, schema: DetectedSchema) -> list[str]:
    insights: list[str] = []
    for cat_col in schema.categorical_columns:
        for num_col in schema.numeric_columns:
            grouped = df.groupby(cat_col)[num_col].sum().sort_values(ascending=False)
            if grouped.empty:
                continue
            top_category = grouped.index[0]
            top_value = grouped.iloc[0]
            insights.append(
                f"For numeric field '{num_col}', category '{top_category}' contributes the most "
                f"with a total of {top_value:0.2f}."
            )
    return insights


def _trend_insights(df: pd.DataFrame, schema: DetectedSchema) -> list[str]:
    insights: list[str] = []
    for dt_col in schema.datetime_columns:
        df_sorted = df.sort_values(dt_col)
        for num_col in schema.numeric_columns:
            series = df_sorted[num_col]
            if series.dropna().empty:
                continue
            # simple trend: compare early vs late mean
            n = len(series)
            if n < 4:
                continue
            split = n // 2
            early_mean = safe_mean(series.iloc[:split])
            late_mean = safe_mean(series.iloc[split:])
            if early_mean is None or late_mean is None:
                continue
            if late_mean > early_mean * 1.1:
                trend = "increasing"
            elif late_mean < early_mean * 0.9:
                trend = "decreasing"
            else:
                trend = "relatively stable"
            insights.append(
                f"Over time column '{dt_col}', metric '{num_col}' appears to be {trend} "
                f"(early mean ≈ {early_mean:0.2f}, late mean ≈ {late_mean:0.2f})."
            )
    return insights


def _anomaly_insights(df: pd.DataFrame, schema: DetectedSchema) -> list[str]:
    insights: list[str] = []
    for num_col in schema.numeric_columns:
        series = df[num_col].dropna()
        if series.empty:
            continue
        anomaly_count = count_iqr_anomalies(series)
        if anomaly_count > 0:
            insights.append(
                f"Numeric field '{num_col}' shows {anomaly_count} potential anomalies based on IQR."
            )
    return insights


def _distribution_insights(df: pd.DataFrame, schema: DetectedSchema) -> list[str]:
    insights: list[str] = []
    for num_col in schema.numeric_columns:
        series = df[num_col]
        description = describe_numeric_distribution(series)
        insights.append(f"Distribution of '{num_col}': {description}.")
    return insights


def generate_insights(df: pd.DataFrame, schema: DetectedSchema) -> str:
    """
    Generate a simple natural-language summary combining:
    - highest contributing categories
    - time trends
    - anomaly counts via IQR
    - numeric distribution description
    """
    parts: list[str] = []
    parts.extend(_highest_contributing_category_insights(df, schema))
    parts.extend(_trend_insights(df, schema))
    parts.extend(_anomaly_insights(df, schema))
    parts.extend(_distribution_insights(df, schema))

    if not parts:
        return "No strong patterns or anomalies were detected in the dataset based on the current heuristics."

    return " ".join(parts)

