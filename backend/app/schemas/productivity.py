"""Pydantic schemas for Goals, Habits and Productivity Analytics (camelCase JSON)."""
from __future__ import annotations

import uuid
from datetime import datetime
from typing import Literal, Optional

from pydantic import Field

from app.schemas.task import CamelModel

# Literals
GoalStatus = Literal["active", "achieved", "failed", "paused"]
GoalCategory = Literal["learning", "fitness", "career", "personal", "financial", "health", "other"]
GoalPriority = Literal["low", "medium", "high"]
HabitFrequency = Literal["daily", "weekly", "monthly", "custom"]
InsightType = Literal["daily", "weekly", "monthly"]


# ---------------------------------------------------------------------------
# Goal Milestone
# ---------------------------------------------------------------------------
class MilestoneCreate(CamelModel):
    title: str = Field(min_length=1, max_length=255)
    target_value: float = 0.0
    position: int = 0


class MilestoneUpdate(CamelModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=255)
    target_value: Optional[float] = None
    is_completed: Optional[bool] = None
    position: Optional[int] = None


class MilestoneRead(CamelModel):
    id: uuid.UUID
    goal_id: uuid.UUID
    title: str
    target_value: float
    is_completed: bool
    position: int
    completed_at: Optional[datetime] = None
    created_at: datetime


# ---------------------------------------------------------------------------
# Goals
# ---------------------------------------------------------------------------
class GoalCreate(CamelModel):
    title: str = Field(min_length=1, max_length=255)
    description: Optional[str] = None
    category: GoalCategory = "personal"
    icon: str = "target"
    color: str = "#6366f1"
    tags: list[str] = Field(default_factory=list)
    priority: GoalPriority = "medium"
    target_value: float = Field(default=100.0, ge=0)
    target_date: Optional[datetime] = None
    milestones: list[MilestoneCreate] = Field(default_factory=list)
    related_tasks: list[uuid.UUID] = Field(default_factory=list)
    related_habits: list[uuid.UUID] = Field(default_factory=list)


class GoalUpdate(CamelModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=255)
    description: Optional[str] = None
    category: Optional[GoalCategory] = None
    icon: Optional[str] = None
    color: Optional[str] = None
    tags: Optional[list[str]] = None
    priority: Optional[GoalPriority] = None
    target_value: Optional[float] = Field(default=None, ge=0)
    current_value: Optional[float] = Field(default=None, ge=0)
    target_date: Optional[datetime] = None
    status: Optional[GoalStatus] = None
    related_tasks: Optional[list[uuid.UUID]] = None
    related_habits: Optional[list[uuid.UUID]] = None


class GoalRead(CamelModel):
    id: uuid.UUID
    title: str
    description: Optional[str] = None
    category: str
    icon: str
    color: str
    tags: list[str]
    priority: str
    target_value: float
    current_value: float
    progress: float
    completion_percentage: float
    status: str
    target_date: Optional[datetime] = None
    milestones: list[MilestoneRead] = Field(default_factory=list)
    related_tasks: list[uuid.UUID] = Field(default_factory=list)
    related_habits: list[uuid.UUID] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime


# ---------------------------------------------------------------------------
# Habits
# ---------------------------------------------------------------------------
class HabitLogCreate(CamelModel):
    mood: Optional[int] = Field(default=None, ge=1, le=5)
    notes: Optional[str] = None
    completed_at: Optional[datetime] = None


class HabitLogRead(CamelModel):
    id: uuid.UUID
    habit_id: uuid.UUID
    completed_at: datetime
    mood: Optional[int] = None
    notes: Optional[str] = None


class HabitCreate(CamelModel):
    title: str = Field(min_length=1, max_length=255)
    description: Optional[str] = None
    icon: str = "zap"
    color: str = "#10b981"
    frequency: HabitFrequency = "daily"
    target_days: list[int] = Field(default_factory=list)
    reminder_time: Optional[str] = None


class HabitUpdate(CamelModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=255)
    description: Optional[str] = None
    icon: Optional[str] = None
    color: Optional[str] = None
    frequency: Optional[HabitFrequency] = None
    target_days: Optional[list[int]] = None
    reminder_time: Optional[str] = None
    is_active: Optional[bool] = None


class HabitRead(CamelModel):
    id: uuid.UUID
    title: str
    description: Optional[str] = None
    icon: str
    color: str
    frequency: str
    target_days: list[int]
    reminder_time: Optional[str] = None
    current_streak: int
    longest_streak: int
    completion_rate: float
    total_completions: int
    missed_days: int
    is_active: bool
    logs: list[HabitLogRead] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime


class HabitTodayStatus(CamelModel):
    id: uuid.UUID
    title: str
    icon: str
    color: str
    is_due: bool
    completed_today: bool
    current_streak: int


# ---------------------------------------------------------------------------
# Analytics
# ---------------------------------------------------------------------------
class ProductivitySummary(CamelModel):
    productivity_score: float
    focus_score: float
    deep_work_hours: float
    task_completion_rate: float
    habit_consistency: float
    goal_progress: float
    momentum_score: float
    tasks_completed: int
    tasks_missed: int
    habits_completed: int
    habits_missed: int
    active_goals: int
    achieved_goals: int
    current_streak: int


class InsightRead(CamelModel):
    id: uuid.UUID
    insight_type: str
    title: str
    message: str
    category: str
    icon: str
    created_at: datetime


class DailyProductivity(CamelModel):
    date: str
    productivity_score: float
    tasks_completed: int
    habits_completed: int
    focus_hours: float
    momentum: float


class ProductivityTrend(CamelModel):
    trend: list[DailyProductivity]
    deadline_avoidance_score: float
    time_estimation_accuracy: float
    focus_score: float
    deep_work_hours: float


class ReportSummary(CamelModel):
    period: str
    productivity_score: float
    tasks_completed: int
    tasks_missed: int
    habits_completed: int
    habits_missed: int
    goal_progress: float
    momentum_score: float
    deep_work_hours: float
    achievements: list[str]
    improvements: list[str]
    upcoming_priorities: list[str]
    weekly_trend: list[DailyProductivity]
