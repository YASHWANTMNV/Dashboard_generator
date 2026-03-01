from __future__ import annotations

from typing import Tuple, Dict, Any

import pandas as pd

from app.services.schema_detector import DetectedSchema
from app.utils.helpers import compute_iqr_bounds


def _clean_numeric_columns(df: pd.DataFrame, schema: DetectedSchema) -> pd.DataFrame:
  cleaned = df.copy()
  for col in schema.numeric_columns:
      if col not in cleaned.columns:
          continue
      series = cleaned[col]
      if series.dropna().empty:
          continue
      median = series.median()
      cleaned[col] = series.fillna(median)
      lower, upper = compute_iqr_bounds(series.dropna())
      cleaned[col] = cleaned[col].clip(lower, upper)
  return cleaned


def _clean_categorical_columns(df: pd.DataFrame, schema: DetectedSchema) -> pd.DataFrame:
  cleaned = df.copy()
  for col in schema.categorical_columns:
      if col not in cleaned.columns:
          continue
      series = cleaned[col]
      mode = series.mode(dropna=True)
      fill_value = mode.iloc[0] if not mode.empty else "Unknown"
      cleaned[col] = series.fillna(fill_value).astype(str)
  return cleaned


def _clean_datetime_columns(df: pd.DataFrame, schema: DetectedSchema) -> pd.DataFrame:
  cleaned = df.copy()
  for col in schema.datetime_columns:
      if col not in cleaned.columns:
          continue
      # drop rows where critical datetime fields are missing
      cleaned = cleaned[cleaned[col].notna()]
  return cleaned


def clean_dataframe(df: pd.DataFrame, schema: DetectedSchema) -> Tuple[pd.DataFrame, Dict[str, Any]]:
  """
  Clean raw dataset in a domain-agnostic way and return a transformation report.
  """
  report = {
      "initial_rows": len(df),
      "initial_cols": len(df.columns),
      "missing_values_before": int(df.isna().sum().sum()),
      "duplicates_removed": 0,
      "outliers_detected": 0,
      "transformations": []
  }
  
  cleaned = df.copy()
  
  # Remove duplicates
  initial_len = len(cleaned)
  cleaned = cleaned.drop_duplicates()
  report["duplicates_removed"] = initial_len - len(cleaned)
  
  # Smart cleaning
  cleaned = _clean_numeric_columns(cleaned, schema)
  cleaned = _clean_categorical_columns(cleaned, schema)
  cleaned = _clean_datetime_columns(cleaned, schema)
  
  # Final counts
  report["final_rows"] = len(cleaned)
  report["final_cols"] = len(cleaned.columns)
  report["missing_values_after"] = int(cleaned.isna().sum().sum())
  report["rows_removed"] = report["initial_rows"] - report["final_rows"]
  
  # Quality Score (Simple heuristic)
  total_cells = report["initial_rows"] * report["initial_cols"]
  if total_cells > 0:
      quality = 1.0 - (report["missing_values_before"] / total_cells)
      report["quality_score"] = round(quality * 100, 2)
  else:
      report["quality_score"] = 0
      
  return cleaned, report

