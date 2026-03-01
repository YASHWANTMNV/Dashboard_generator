from __future__ import annotations

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from fastapi.encoders import jsonable_encoder
import json
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.database.models import DashboardResult, Dataset
from app.services.chart_selector import generate_chart_config
from app.services.file_loader import load_file_to_dataframe
from app.services.insight_generator import generate_insights
from app.services.kpi_generator import generate_kpis
from app.services.schema_detector import detect_schema
from app.services.data_cleaner import clean_dataframe


router = APIRouter(prefix="/upload", tags=["upload"])


@router.post("", status_code=status.HTTP_201_CREATED)
async def upload_dataset(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
) -> dict:
    """
    Accept a CSV/XLSX file, analyze it and persist dashboard configuration.
    Returns a dataset_id that can be used to retrieve the dashboard.
    """
    if not file.filename:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Filename is required.")

    df = await load_file_to_dataframe(file)
    schema = detect_schema(df)

    # Clean dataset (missing values, basic outliers) before analysis
    df_clean, cleaning_report = clean_dataframe(df, schema)

    # Generate analytics artifacts
    kpis = generate_kpis(df_clean, schema.numeric_columns)
    chart_config = generate_chart_config(df_clean, schema)
    
    # Calculate byte size for each column
    column_sizes = {col: int(df_clean[col].memory_usage(deep=True)) for col in df_clean.columns}
    
    # Embed schema metadata with column sizes for the frontend
    chart_config["detected_schema"] = {
        "numeric": {col: column_sizes.get(col, 0) for col in schema.numeric_columns},
        "categorical": {col: column_sizes.get(col, 0) for col in schema.categorical_columns},
        "datetime": {col: column_sizes.get(col, 0) for col in schema.datetime_columns}
    }
    insights = generate_insights(df_clean, schema)

    # Ensure everything stored is JSON-serializable and encoded as text
    kpis_json = json.dumps(jsonable_encoder(kpis), ensure_ascii=False)
    chart_json = json.dumps(jsonable_encoder(chart_config), ensure_ascii=False)
    report_json = json.dumps(jsonable_encoder(cleaning_report), ensure_ascii=False)

    # Persist dataset metadata and results
    # Get file size in bytes
    file.file.seek(0, 2) # Move to end
    file_size = file.file.tell()
    file.file.seek(0) # Move back to start

    dataset = Dataset(
        file_name=file.filename,
        row_count=len(df_clean),
        column_count=len(df_clean.columns),
        file_size_bytes=file_size,
    )
    db.add(dataset)
    await db.flush()  # assign dataset.id without committing yet

    result = DashboardResult(
        dataset_id=dataset.id,
        kpi_json=kpis_json,
        chart_json=chart_json,
        report_json=report_json,
        insights=insights,
    )
    db.add(result)
    await db.commit()
    await db.refresh(dataset)

    return {"dataset_id": dataset.id}

