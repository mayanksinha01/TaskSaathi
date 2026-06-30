"""Productivity ORM models — Goals, Habits, Analytics.

All tables are user-scoped (nullable user_id until auth is wired up).
"""
from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    Uuid,
    func,
)
from sqlalchemy.dialects.postgresql import ARRAY, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base


# ---------------------------------------------------------------------------
# Goals
# ---------------------------------------------------------------------------
GOAL_STATUSES = ("active", "achieved", "failed", "paused")
GOAL_CATEGORIES = (
    "learning",
    "fitness",
    "career",
    "personal",
    "financial",
    "health",
    "other",
)


class Goal(Base):
    __tablename__ = "goals"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, nullable=True, index=True)

    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    category: Mapped[str] = mapped_column(String(50), default="personal", nullable=False)
    icon: Mapped[str] = mapped_column(String(50), default="target", nullable=False)
    color: Mapped[str] = mapped_column(String(20), default="#6366f1", nullable=False)
    tags: Mapped[list[str]] = mapped_column(ARRAY(String), default=list, nullable=False)

    # Progress tracking
    target_value: Mapped[float] = mapped_column(Float, default=100.0, nullable=False)
    current_value: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    progress: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)  # 0-100

    @property
    def completion_percentage(self) -> float:
        return self.progress

    status: Mapped[str] = mapped_column(String(20), default="active", nullable=False, index=True)
    priority: Mapped[str] = mapped_column(String(20), default="medium", nullable=False)

    target_date: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    related_tasks: Mapped[list[uuid.UUID]] = mapped_column(ARRAY(Uuid), default=list, nullable=False)
    related_habits: Mapped[list[uuid.UUID]] = mapped_column(ARRAY(Uuid), default=list, nullable=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )

    milestones: Mapped[list["GoalMilestone"]] = relationship(
        back_populates="goal",
        cascade="all, delete-orphan",
        order_by="GoalMilestone.position",
        lazy="selectin",
    )


class GoalMilestone(Base):
    __tablename__ = "goal_milestones"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    goal_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("goals.id", ondelete="CASCADE"), nullable=False, index=True
    )

    title: Mapped[str] = mapped_column(String(255), nullable=False)
    target_value: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    is_completed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    position: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    goal: Mapped["Goal"] = relationship(back_populates="milestones")


# ---------------------------------------------------------------------------
# Habits
# ---------------------------------------------------------------------------
HABIT_FREQUENCIES = ("daily", "weekly", "monthly", "custom")


class Habit(Base):
    __tablename__ = "habits"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, nullable=True, index=True)

    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    icon: Mapped[str] = mapped_column(String(50), default="zap", nullable=False)
    color: Mapped[str] = mapped_column(String(20), default="#10b981", nullable=False)

    frequency: Mapped[str] = mapped_column(String(20), default="daily", nullable=False)
    # days_of_week: e.g. [0,1,2,3,4] for Mon-Fri; empty = every day
    target_days: Mapped[list[int]] = mapped_column(ARRAY(Integer), default=list, nullable=False)
    reminder_time: Mapped[str | None] = mapped_column(String(10), nullable=True)  # "HH:MM"

    # Computed/cached stats
    current_streak: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    longest_streak: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    completion_rate: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)  # 0-100
    total_completions: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    missed_days: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )

    logs: Mapped[list["HabitLog"]] = relationship(
        back_populates="habit",
        cascade="all, delete-orphan",
        order_by="HabitLog.completed_at.desc()",
        lazy="selectin",
    )


class HabitLog(Base):
    __tablename__ = "habit_logs"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    habit_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("habits.id", ondelete="CASCADE"), nullable=False, index=True
    )

    completed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False, index=True
    )
    mood: Mapped[int | None] = mapped_column(Integer, nullable=True)  # 1-5
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    habit: Mapped["Habit"] = relationship(back_populates="logs")


# ---------------------------------------------------------------------------
# Analytics
# ---------------------------------------------------------------------------
class ProductivitySnapshot(Base):
    """One row per day — stores calculated productivity metrics."""

    __tablename__ = "productivity_snapshots"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, nullable=True, index=True)

    snapshot_date: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, index=True
    )

    productivity_score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    focus_score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    deep_work_hours: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    task_completion_rate: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    habit_consistency: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    goal_progress: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    momentum_score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    tasks_completed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    tasks_missed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    habits_completed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )


class InsightHistory(Base):
    """Stores generated deterministic insights."""

    __tablename__ = "insight_history"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, nullable=True, index=True)

    insight_type: Mapped[str] = mapped_column(String(20), nullable=False)  # daily/weekly/monthly
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    category: Mapped[str] = mapped_column(String(50), default="productivity", nullable=False)
    icon: Mapped[str] = mapped_column(String(50), default="sparkles", nullable=False)
    data: Mapped[dict | None] = mapped_column(JSONB, nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )


class WeeklyReport(Base):
    """Generated weekly summary report."""

    __tablename__ = "weekly_reports"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, nullable=True, index=True)

    week_start: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    week_end: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

    productivity_score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    tasks_completed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    tasks_missed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    habits_completed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    habits_missed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    goal_progress: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    momentum_score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    deep_work_hours: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)

    # JSON payload with detailed breakdown
    report_data: Mapped[dict | None] = mapped_column(JSONB, nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )


class MonthlyReport(Base):
    """Generated monthly summary report."""

    __tablename__ = "monthly_reports"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, nullable=True, index=True)

    month_start: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    month_end: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

    productivity_score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    tasks_completed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    tasks_missed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    habits_completed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    habits_missed: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    goal_progress: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    momentum_score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    deep_work_hours: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)

    # JSON payload with detailed breakdown
    report_data: Mapped[dict | None] = mapped_column(JSONB, nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
