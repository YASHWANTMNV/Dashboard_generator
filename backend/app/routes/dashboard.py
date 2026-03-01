from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
import json
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.connection import get_db
from app.database.models import DashboardResult
from app.database.schemas import DashboardResponse


router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/{dataset_id}", response_model=DashboardResponse)
async def get_dashboard(
    dataset_id: int,
    db: AsyncSession = Depends(get_db),
) -> DashboardResponse:
    stmt = select(DashboardResult).where(DashboardResult.dataset_id == dataset_id)
    result = await db.execute(stmt)
    dashboard_result: DashboardResult | None = result.scalar_one_or_none()

    if dashboard_result is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No dashboard results found for dataset_id={dataset_id}.",
        )

    # Stored as JSON text; decode back into structured objects
    kpis = json.loads(dashboard_result.kpi_json)
    charts = json.loads(dashboard_result.chart_json)
    report = json.loads(dashboard_result.report_json) if dashboard_result.report_json else None

    # Get dataset info (assuming relationship is loaded or we can fetch it)
    # Since we are using select(DashboardResult), we might need to load the relationship if it's not eager
    # But usually, it might be easier to just select joined
    from sqlalchemy.orm import selectinload
    stmt = (
        select(DashboardResult)
        .options(selectinload(DashboardResult.dataset))
        .where(DashboardResult.dataset_id == dataset_id)
    )
    result = await db.execute(stmt)
    dashboard_result = result.scalar_one_or_none()

    if not dashboard_result:
         raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No dashboard results found for dataset_id={dataset_id}.",
        )

    dataset = dashboard_result.dataset

    return DashboardResponse(
        dataset_id=dashboard_result.dataset_id,
        row_count=dataset.row_count,
        column_count=dataset.column_count,
        file_size_bytes=dataset.file_size_bytes,
        kpis=kpis,
        charts=charts,
        report=report,
        insights=dashboard_result.insights,
    )

