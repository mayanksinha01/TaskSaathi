"""Planner engine interface + ORM-free task DTO.

Any engine (heuristic now, LangGraph later) implements :class:`PlannerEngine`.
Engines are pure: they receive plain :class:`PlannerTask` values and return
schema objects, so they never touch the database or HTTP layer.
"""
from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass
from datetime import datetime

from app.schemas.planner import DaySchedule, SubtaskSuggestion, WeekSchedule, WorkingWindow


@dataclass
class PlannerTask:
    """Lightweight, ORM-free view of a task used for scheduling."""

    id: str
    title: str
    priority: str
    status: str
    estimated_duration: int
    category: str
    ai_priority_score: float
    due_date: datetime | None


@dataclass
class PlannerEvent:
    """Lightweight, ORM-free view of an event used for blocking."""

    id: str
    title: str
    kind: str
    start_time: datetime
    end_time: datetime


class PlannerEngine(ABC):
    """Interface for schedule generation and task breakdown."""

    name: str = "base"

    @abstractmethod
    def generate_daily(
        self,
        tasks: list[PlannerTask],
        events: list[PlannerEvent],
        date_key: str,
        window: WorkingWindow,
    ) -> DaySchedule:
        """Produce a single-day schedule."""

    @abstractmethod
    def generate_weekly(
        self,
        tasks: list[PlannerTask],
        events: list[PlannerEvent],
        week_start_key: str,
        window: WorkingWindow,
    ) -> WeekSchedule:
        """Produce a 7-day schedule starting at ``week_start_key`` (Monday)."""

    @abstractmethod
    def breakdown(
        self, title: str, description: str | None, estimated_duration: int | None
    ) -> list[SubtaskSuggestion]:
        """Break a task into ordered subtasks."""
