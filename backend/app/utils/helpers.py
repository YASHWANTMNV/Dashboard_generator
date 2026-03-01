from __future__ import annotations

from typing import Iterable

import numpy as np
import pandas as pd


def compute_iqr_bounds(series: pd.Series) -> tuple[float, float]:
    """Compute IQR-based lower and upper bounds for anomaly detection."""
    q1 = series.quantile(0.25)
    q3 = series.quantile(0.75)
    iqr = q3 - q1
    lower = q1 - 1.5 * iqr
    upper = q3 + 1.5 * iqr
    return float(lower), float(upper)


def count_iqr_anomalies(series: pd.Series) -> int:
    """Count points outside IQR bounds."""
    lower, upper = compute_iqr_bounds(series)
    return int(((series < lower) | (series > upper)).sum())


def safe_mean(series: pd.Series) -> float | None:
    if series.empty or series.dropna().empty:
        return None
    return float(series.mean())


def safe_sum(series: pd.Series) -> float | None:
    if series.empty or series.dropna().empty:
        return None
    return float(series.sum())


def safe_min(series: pd.Series) -> float | None:
    if series.empty or series.dropna().empty:
        return None
    return float(series.min())


def safe_max(series: pd.Series) -> float | None:
    if series.empty or series.dropna().empty:
        return None
    return float(series.max())


def limit_records(df: pd.DataFrame, max_rows: int = 300) -> pd.DataFrame:
    """Limit rows to keep JSON payloads manageable."""
    if len(df) <= max_rows:
        return df
    return df.head(max_rows)


def describe_numeric_distribution(series: pd.Series) -> str:
    if series.empty or series.dropna().empty:
        return "No numeric data available."
    mean = series.mean()
    std = series.std()
    skew = series.skew()
    parts: list[str] = []
    parts.append(f"mean ≈ {mean:0.2f}")
    if not np.isnan(std):
        parts.append(f"std ≈ {std:0.2f}")
    if not np.isnan(skew):
        skew_text = "right-skewed" if skew > 0.5 else "left-skewed" if skew < -0.5 else "roughly symmetric"
        parts.append(skew_text)
    return ", ".join(parts)

