"""Pydantic schemas for the Executive AI Assistant (camelCase JSON)."""
from __future__ import annotations

import uuid
from datetime import datetime
from typing import Any, Literal, Optional

from pydantic import Field

from app.schemas.task import CamelModel

Role = Literal["user", "assistant", "system"]

ActionType = Literal[
    "prioritize_today",
    "study_schedule",
    "break_down_task",
    "reschedule_overdue",
    "weekly_planning",
    "productivity_insights",
    "goal_recommendations",
    "import_assignment",
    "create_planner",
    "split_assignment",
    "generate_subtasks",
]


# --------------------------------------------------------------------------
# Action cards & suggestions
# --------------------------------------------------------------------------
class ActionItem(CamelModel):
    label: str
    detail: Optional[str] = None
    meta: Optional[str] = None


class ActionCard(CamelModel):
    type: ActionType
    title: str
    description: str
    items: list[ActionItem] = Field(default_factory=list)
    cta: Optional[str] = None


class SuggestionCard(CamelModel):
    id: str
    type: str
    title: str
    message: str
    action_type: Optional[ActionType] = None


# --------------------------------------------------------------------------
# Context snapshot (mock for now)
# --------------------------------------------------------------------------
class DeadlineItem(CamelModel):
    title: str
    due: str


class ContextSnapshot(CamelModel):
    tasks_total: int
    tasks_in_progress: int
    tasks_overdue: int
    upcoming_deadlines: list[DeadlineItem] = Field(default_factory=list)
    momentum_score: int
    focus_window: str
    recent_productivity: list[int] = Field(default_factory=list)
    goals: list[str] = Field(default_factory=list)
    habits: list[str] = Field(default_factory=list)


# --------------------------------------------------------------------------
# Messages & conversations
# --------------------------------------------------------------------------
class MessageRead(CamelModel):
    id: uuid.UUID
    conversation_id: uuid.UUID
    role: Role
    content: str
    context_metadata: Optional[dict[str, Any]] = None
    created_at: datetime


class ConversationRead(CamelModel):
    id: uuid.UUID
    title: str
    created_at: datetime
    updated_at: datetime
    messages: list[MessageRead] = Field(default_factory=list)


class HistoryResponse(CamelModel):
    conversations: list[ConversationRead] = Field(default_factory=list)


# --------------------------------------------------------------------------
# Requests / responses
# --------------------------------------------------------------------------
class ChatRequest(CamelModel):
    message: str = Field(min_length=1, max_length=4000)
    conversation_id: Optional[uuid.UUID] = None


class AssistantReply(CamelModel):
    """Final payload emitted at the end of a chat stream."""

    conversation_id: uuid.UUID
    message: MessageRead
    actions: list[ActionCard] = Field(default_factory=list)
    followups: list[str] = Field(default_factory=list)


class SuggestionsResponse(CamelModel):
    suggestions: list[SuggestionCard] = Field(default_factory=list)


class ActionRequest(CamelModel):
    action_type: ActionType
    task_id: Optional[uuid.UUID] = None
    prompt: Optional[str] = None


class ActionResponse(CamelModel):
    action: ActionCard
