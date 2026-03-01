from __future__ import annotations

from io import BytesIO

import pandas as pd
from fastapi import HTTPException, UploadFile, status


async def load_file_to_dataframe(upload_file: UploadFile) -> pd.DataFrame:
    """Load CSV or XLSX file into a pandas DataFrame."""
    contents = await upload_file.read()
    if not contents:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    filename = upload_file.filename or ""
    buffer = BytesIO(contents)

    try:
        if filename.lower().endswith(".csv"):
            df = pd.read_csv(buffer)
        elif filename.lower().endswith((".xlsx", ".xls")):
            df = pd.read_excel(buffer)
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Unsupported file type. Please upload CSV or XLSX.",
            )
    except Exception as exc:  # pragma: no cover - defensive
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to parse file: {exc}",
        ) from exc

    if df.empty:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded dataset has no rows.",
        )

    return df

