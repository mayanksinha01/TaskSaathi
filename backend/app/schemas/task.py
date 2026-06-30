"""Pydantic schemas for tasks and subtasks.

All schemas serialize/deserialize using camelCase aliases so the JSON contract
matches the frontend (e.g. ``aiPriorityScore``), while internal Python code
keeps snake_case.
"""
from __future__ import annotations

import uuid
from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel

Status = Literal["todo", "in_progress", "done"]
PriorityT = Literal["low", "medium", "high", "urgent"]
Level = Literal["low", "medium", "high"]


class CamelModel(BaseModel):
    """Base model: camelCase JSON, populate by field name, ORM-friendly."""

    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True,
    )


# --------------------------------------------------------------------------
# Subtasks
# --------------------------------------------------------------------------
class SubtaskCreate(CamelModel):
    title: str = Field(min_length=1, max_length=255)
    is_completed: bool = False
    position: int = 0


class SubtaskUpdate(CamelModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=255)
    is_completed: Optional[bool] = None
    position: Optional[int] = None


class SubtaskRead(CamelModel):
    id: uuid.UUID
    task_id: uuid.UUID
    title: str
    is_completed: bool
    position: int


# --------------------------------------------------------------------------
# Tasks
# --------------------------------------------------------------------------
class TaskBase(CamelModel):
    title: str = Field(min_length=1, max_length=255)
    description: Optional[str] = None
    status: Status = "todo"
    priority: PriorityT = "medium"
    category: str = Field(default="General", max_length=80)
    tags: list[str] = Field(default_factory=list)
    due_date: Optional[datetime] = None
    estimated_duration: int = Field(default=30, ge=0, le=100_000)  # minutes
    progress: int = Field(default=0, ge=0, le=100)
    energy_requirement: Level = "medium"
    focus_level: Level = "medium"
    ai_generated: bool = False


class TaskCreate(TaskBase):
    # Optionally create initial subtasks alongside the task.
    subtasks: list[SubtaskCreate] = Field(default_factory=list)


class TaskUpdate(CamelModel):
    """Partial update — only provided fields are changed."""

    title: Optional[str] = Field(default=None, min_length=1, max_length=255)
    description: Optional[str] = None
    status: Optional[Status] = None
    priority: Optional[PriorityT] = None
    category: Optional[str] = Field(default=None, max_length=80)
    tags: Optional[list[str]] = None
    due_date: Optional[datetime] = None
    estimated_duration: Optional[int] = Field(default=None, ge=0, le=100_000)
    progress: Optional[int] = Field(default=None, ge=0, le=100)
    energy_requirement: Optional[Level] = None
    focus_level: Optional[Level] = None
    ai_generated: Optional[bool] = None


class TaskRead(TaskBase):
    id: uuid.UUID
    # AI fields (server-managed defaults in Phase 3)
    ai_priority_score: float
    risk_score: float
    predicted_completion_time: Optional[datetime] = None
    suggested_start_time: Optional[datetime] = None
    subtasks: list[SubtaskRead] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime


class TaskListResponse(CamelModel):
    items: list[TaskRead]
    total: int
    page: int
    page_size: int


class TaskStats(CamelModel):
    total: int
    todo: int
    in_progress: int
    done: int
    overdue: int
    completion_rate: float  # 0-100
