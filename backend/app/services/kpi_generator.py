from __future__ import annotations

from typing import Dict, Any

import pandas as pd

from app.utils.helpers import safe_max, safe_mean, safe_min, safe_sum


def generate_kpis(df: pd.DataFrame, numeric_columns: list[str]) -> Dict[str, Any]:
    """
    Generate basic KPIs (sum, mean, max, min) for each numeric column.
    Returned as a nested dict: {column_name: {metric: value}}.
    """
    kpis: Dict[str, Any] = {}

    for col in numeric_columns:
        series = df[col]
        kpis[col] = {
            "sum": safe_sum(series),
            "mean": safe_mean(series),
            "max": safe_max(series),
            "min": safe_min(series),
        }

    return kpis

