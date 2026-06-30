"""Pydantic schemas for the planning engine (camelCase JSON).

These form the stable contract between the frontend and whatever engine
produces the schedule (heuristic today, LangGraph later).
"""
from __future__ import annotations

import uuid
from typing import Literal, Optional

from pydantic import Field, field_validator

from app.schemas.task import CamelModel

BlockType = Literal["task", "break", "lunch", "meeting", "study", "personal", "deadline"]
PlanStrategy = Literal["balanced", "deadline", "focus"]
ConflictType = Literal["deadline_risk", "overload", "unscheduled", "overlap"]
Severity = Literal["low", "medium", "high"]


class WorkingWindow(CamelModel):
    start_hour: int = Field(default=9, ge=0, le=23)
    end_hour: int = Field(default=18, ge=1, le=24)

    @field_validator("end_hour")
    @classmethod
    def _end_after_start(cls, v: int, info) -> int:
        start = info.data.get("start_hour", 9)
        if v <= start:
            raise ValueError("endHour must be greater than startHour")
        return v


class ScheduleBlock(CamelModel):
    id: str
    task_id: Optional[str] = None
    title: str
    start: str  # local ISO datetime (no timezone), e.g. 2026-07-01T09:00:00
    end: str
    duration_minutes: int
    type: BlockType = "task"
    priority: Optional[str] = None
    category: Optional[str] = None
    reason: Optional[str] = None


class SchedulingConflict(CamelModel):
    id: str
    type: ConflictType
    title: str
    message: str
    severity: Severity
    task_id: Optional[str] = None


class PlannerRecommendation(CamelModel):
    id: str
    title: str
    message: str
    action_type: str  # e.g., "postpone", "reschedule", "rebalance"
    task_id: Optional[str] = None
    alternative_slots: list[str] = Field(default_factory=list)


class DaySummary(CamelModel):
    date: str
    candidates: int
    scheduled: int
    unscheduled: int
    focus_minutes: int
    utilization: float  # 0-100
    overdue: int


class DaySchedule(CamelModel):
    date: str
    blocks: list[ScheduleBlock] = Field(default_factory=list)
    unscheduled_task_ids: list[str] = Field(default_factory=list)
    summary: DaySummary
    conflicts: list[SchedulingConflict] = Field(default_factory=list)
    recommendations: list[PlannerRecommendation] = Field(default_factory=list)


class WeekSummary(CamelModel):
    scheduled: int
    unscheduled: int
    focus_minutes: int


class WeekSchedule(CamelModel):
    week_start: str
    days: list[DaySchedule] = Field(default_factory=list)
    summary: WeekSummary
    conflicts: list[SchedulingConflict] = Field(default_factory=list)
    recommendations: list[PlannerRecommendation] = Field(default_factory=list)


# ---- Task breakdown ----
class SubtaskSuggestion(CamelModel):
    title: str
    estimated_minutes: int
    order: int


class BreakdownRequest(CamelModel):
    title: Optional[str] = Field(default=None, max_length=255)
    description: Optional[str] = None
    estimated_duration: Optional[int] = Field(default=None, ge=0, le=100_000)
    task_id: Optional[uuid.UUID] = None


class BreakdownResponse(CamelModel):
    task_id: Optional[uuid.UUID] = None
    title: str
    total_minutes: int
    subtasks: list[SubtaskSuggestion] = Field(default_factory=list)
