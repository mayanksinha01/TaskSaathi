"""Analytics API router."""
from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Query, status

from app.api.deps import AnalyticsCtrl
from app.schemas.productivity import (
    ProductivitySummary,
    ProductivityTrend,
    InsightRead,
    ReportSummary,
)

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("", response_model=ProductivitySummary)
async def get_summary(ctrl: AnalyticsCtrl):
    return await ctrl.get_summary()


@router.get("/productivity", response_model=ProductivityTrend)
async def get_productivity(ctrl: AnalyticsCtrl):
    return await ctrl.get_productivity()


@router.get("/insights", response_model=list[InsightRead])
async def get_insights(
    ctrl: AnalyticsCtrl,
    type: Optional[str] = Query(default="daily", alias="type"),
):
    return await ctrl.get_insights(insight_type=type or "daily")


@router.get("/reports", response_model=ReportSummary)
async def get_report(
    ctrl: AnalyticsCtrl,
    period: Optional[str] = Query(default="weekly"),
):
    return await ctrl.get_report(period=period or "weekly")


@router.post("/recalculate", status_code=status.HTTP_200_OK)
async def recalculate(ctrl: AnalyticsCtrl):
    return await ctrl.recalculate()

