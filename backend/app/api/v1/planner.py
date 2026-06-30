"""Planner endpoints (mounted under ``/api/planner``).

The schedule contract (DaySchedule / WeekSchedule / Breakdown) is engine-
agnostic, so swapping the heuristic engine for a LangGraph one needs no
frontend changes.
"""
from __future__ import annotations

from datetime import date, timedelta

from fastapi import APIRouter, Query
from pydantic import ValidationError

from app.api.deps import PlannerCtrl
from app.core.exceptions import AppException
from app.schemas.planner import (
    BreakdownRequest,
    BreakdownResponse,
    DaySchedule,
    WeekSchedule,
    WorkingWindow,
)

router = APIRouter(prefix="/planner", tags=["planner"])


def _window(start_hour: int, end_hour: int) -> WorkingWindow:
    try:
        return WorkingWindow(start_hour=start_hour, end_hour=end_hour)
    except ValidationError as exc:
        raise AppException("Invalid working window", status_code=400) from exc


def _parse_date(value: str | None, fallback: date) -> str:
    if value is None:
        return fallback.isoformat()
    try:
        return date.fromisoformat(value).isoformat()
    except ValueError as exc:
        raise AppException("Invalid date (expected YYYY-MM-DD)", status_code=400) from exc


@router.get("/daily", response_model=DaySchedule, summary="Generate a daily schedule")
async def daily(
    controller: PlannerCtrl,
    date_str: str | None = Query(None, alias="date"),
    start_hour: int = Query(9, alias="startHour", ge=0, le=23),
    end_hour: int = Query(18, alias="endHour", ge=1, le=24),
) -> DaySchedule:
    date_key = _parse_date(date_str, date.today())
    return await controller.daily(date_key, _window(start_hour, end_hour))


@router.get("/weekly", response_model=WeekSchedule, summary="Generate a weekly schedule")
async def weekly(
    controller: PlannerCtrl,
    week_start: str | None = Query(None, alias="weekStart"),
    start_hour: int = Query(9, alias="startHour", ge=0, le=23),
    end_hour: int = Query(18, alias="endHour", ge=1, le=24),
) -> WeekSchedule:
    today = date.today()
    monday = today - timedelta(days=today.weekday())
    week_start_key = _parse_date(week_start, monday)
    return await controller.weekly(week_start_key, _window(start_hour, end_hour))


@router.post("/regenerate", summary="Regenerate daily or weekly schedule and apply to database tasks")
async def regenerate(
    controller: PlannerCtrl,
    date_str: str | None = Query(None, alias="date"),
    week_start: str | None = Query(None, alias="weekStart"),
    start_hour: int = Query(9, alias="startHour", ge=0, le=23),
    end_hour: int = Query(18, alias="endHour", ge=1, le=24),
):
    window = _window(start_hour, end_hour)
    if week_start is not None:
        today = date.today()
        monday = today - timedelta(days=today.weekday())
        week_start_key = _parse_date(week_start, monday)
        return await controller.regenerate_weekly(week_start_key, window)
    
    date_key = _parse_date(date_str, date.today())
    return await controller.regenerate_daily(date_key, window)


@router.post("/breakdown", response_model=BreakdownResponse, summary="Break a task into subtasks")
async def breakdown(controller: PlannerCtrl, req: BreakdownRequest) -> BreakdownResponse:
    return await controller.breakdown(req)
