from __future__ import annotations

from typing import Any, Dict, List

import numpy as np
import pandas as pd

from app.services.schema_detector import DetectedSchema
from app.utils.helpers import limit_records


def _build_categorical_frequency_charts(df: pd.DataFrame, schema: DetectedSchema) -> list[dict[str, Any]]:
    charts: list[dict[str, Any]] = []
    for cat_col in schema.categorical_columns:
        counts = df[cat_col].value_counts().reset_index()
        counts.columns = [cat_col, "count"]
        counts = counts.head(15)
        charts.append(
            {
                "type": "bar",
                "title": f"Frequency of {cat_col}",
                "description": f"Showing value distribution for the '{cat_col}' attribute.",
                "x": cat_col,
                "y": "count",
                "data": counts.to_dict(orient="records"),
                "meta": {"columns": [cat_col]}
            }
        )
    return charts


def _build_numeric_distribution_charts(df: pd.DataFrame, schema: DetectedSchema) -> list[dict[str, Any]]:
    charts: list[dict[str, Any]] = []
    for num_col in schema.numeric_columns:
        series = df[num_col].dropna()
        if series.empty:
            continue
        counts, bin_edges = np.histogram(series, bins=10)
        histogram_data = [
            {
                "bin": f"{bin_edges[i]:.2f} - {bin_edges[i+1]:.2f}",
                "count": int(counts[i]),
            }
            for i in range(len(counts))
        ]
        charts.append(
            {
                "type": "bar",
                "title": f"Distribution of {num_col}",
                "description": f"A histogram showing the spread of values for '{num_col}'.",
                "x": "bin",
                "y": "count",
                "data": histogram_data,
                "meta": {"columns": [num_col]}
            }
        )
    return charts


def _build_bivariate_charts(df: pd.DataFrame, schema: DetectedSchema) -> list[dict[str, Any]]:
    charts: list[dict[str, Any]] = []
    
    # 1. Categorical vs Numeric (Bar of Averages)
    for cat_col in schema.categorical_columns:
        for num_col in schema.numeric_columns:
            agg = df.groupby(cat_col)[num_col].mean().reset_index()
            agg = agg.sort_values(num_col, ascending=False).head(10)
            charts.append({
                "type": "bar",
                "title": f"Average {num_col} by {cat_col}",
                "description": f"How the mean value of '{num_col}' varies across different '{cat_col}' categories.",
                "x": cat_col,
                "y": num_col,
                "data": agg.to_dict(orient="records"),
                "meta": {"columns": [cat_col, num_col]}
            })

    # 2. Datetime vs Numeric (Trend Line)
    for dt_col in schema.datetime_columns:
        temp_df = df.copy()
        temp_df[dt_col] = pd.to_datetime(temp_df[dt_col]).dt.date
        for num_col in schema.numeric_columns:
            trend = temp_df.groupby(dt_col)[num_col].mean().reset_index()
            trend = trend.sort_values(dt_col)
            charts.append({
                "type": "line",
                "title": f"Trend of {num_col} over {dt_col}",
                "description": f"Temporal progression of average '{num_col}' values.",
                "x": str(dt_col),
                "y": num_col,
                "data": trend.to_dict(orient="records"),
                "meta": {"columns": [dt_col, num_col]}
            })

    # 3. Numeric vs Numeric (Scatter)
    numeric_cols = schema.numeric_columns
    pair_count = 0
    for i in range(len(numeric_cols)):
        for j in range(i + 1, len(numeric_cols)):
            if pair_count >= 5: break
            x_col = numeric_cols[i]
            y_col = numeric_cols[j]
            temp = df[[x_col, y_col]].dropna()
            temp = limit_records(temp)
            charts.append({
                "type": "scatter",
                "title": f"{x_col} vs {y_col}",
                "description": f"Correlation analysis between '{x_col}' and '{y_col}'.",
                "x": x_col,
                "y": y_col,
                "data": temp.to_dict(orient="records"),
                "meta": {"columns": [x_col, y_col]}
            })
            pair_count += 1

    return charts


def generate_chart_config(df: pd.DataFrame, schema: DetectedSchema) -> Dict[str, Any]:
    """Generate an exhaustive set of charts with size metadata."""
    charts = []
    charts.extend(_build_categorical_frequency_charts(df, schema))
    charts.extend(_build_numeric_distribution_charts(df, schema))
    charts.extend(_build_bivariate_charts(df, schema))
    return {"charts": charts}



