"""Priority endpoints (mounted under ``/api/priorities``)."""
from __future__ import annotations

from fastapi import APIRouter
from app.api.deps import PriorityCtrl
from app.schemas.priorities import (
    TaskPriorityRead,
    RiskReportRead,
    MomentumReportRead,
    RecommendationsReportRead,
)

router = APIRouter(prefix="/priorities", tags=["priorities"])


@router.get(
    "",
    response_model=list[TaskPriorityRead],
    summary="List active tasks ordered by priority score",
)
async def list_priorities(controller: PriorityCtrl) -> list[TaskPriorityRead]:
    return await controller.list_priorities()


@router.get(
    "/risk",
    response_model=RiskReportRead,
    summary="Classify and list tasks by deadline risk level",
)
async def get_risk_report(controller: PriorityCtrl) -> RiskReportRead:
    return await controller.get_risk_report()


@router.get(
    "/momentum",
    response_model=MomentumReportRead,
    summary="Fetch current user momentum, productivity score, and streak",
)
async def get_momentum_report(controller: PriorityCtrl) -> MomentumReportRead:
    return await controller.get_momentum_report()


@router.get(
    "/recommendations",
    response_model=RecommendationsReportRead,
    summary="Fetch dynamic task focus recommendations and Rescue Mode warnings",
)
async def get_recommendations_report(
    controller: PriorityCtrl,
) -> RecommendationsReportRead:
    return await controller.get_recommendations_report()


@router.post(
    "/recalculate",
    summary="Trigger full recalculation of priority and deadline risk scores",
)
async def recalculate(controller: PriorityCtrl) -> dict[str, str]:
    return await controller.recalculate()
