"""Planner controller — orchestrates requests into planner service calls."""
from __future__ import annotations

from app.schemas.planner import (
    BreakdownRequest,
    BreakdownResponse,
    DaySchedule,
    WeekSchedule,
    WorkingWindow,
)
from app.services.planner_service import PlannerService


class PlannerController:
    def __init__(self, service: PlannerService) -> None:
        self.service = service

    async def daily(self, date_key: str, window: WorkingWindow) -> DaySchedule:
        return await self.service.generate_daily(date_key, window)

    async def weekly(self, week_start_key: str, window: WorkingWindow) -> WeekSchedule:
        return await self.service.generate_weekly(week_start_key, window)

    async def regenerate_daily(self, date_key: str, window: WorkingWindow) -> DaySchedule:
        return await self.service.regenerate_daily(date_key, window)

    async def regenerate_weekly(self, week_start_key: str, window: WorkingWindow) -> WeekSchedule:
        return await self.service.regenerate_weekly(week_start_key, window)

    async def breakdown(self, req: BreakdownRequest) -> BreakdownResponse:
        return await self.service.breakdown(req)
