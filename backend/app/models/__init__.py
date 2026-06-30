"""SQLAlchemy ORM models.

Models must inherit from ``app.database.base.Base`` and be imported here so
Alembic autogeneration can discover their metadata.
"""
from app.models.conversation import AssistantMemory, Conversation, Message
from app.models.task import Subtask, Task
from app.models.calendar_event import CalendarEvent
from app.models.intelligence import UploadedDocument, VoiceNote, ExtractionHistory
from app.models.productivity import (
    Goal,
    GoalMilestone,
    Habit,
    HabitLog,
    ProductivitySnapshot,
    InsightHistory,
    WeeklyReport,
    MonthlyReport,
)
from app.models.profile import UserProfile, UserSettings

__all__ = [
    "Task",
    "Subtask",
    "Conversation",
    "Message",
    "AssistantMemory",
    "CalendarEvent",
    "UploadedDocument",
    "VoiceNote",
    "ExtractionHistory",
    "Goal",
    "GoalMilestone",
    "Habit",
    "HabitLog",
    "ProductivitySnapshot",
    "InsightHistory",
    "WeeklyReport",
    "MonthlyReport",
    "UserProfile",
    "UserSettings",
]
