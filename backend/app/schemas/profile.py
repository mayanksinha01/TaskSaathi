"""Pydantic schemas for Profile and Settings (Phase 8)."""
from __future__ import annotations

import uuid
from datetime import datetime
from typing import Optional

from pydantic import Field

from app.schemas.task import CamelModel


class UserProfileRead(CamelModel):
    id: uuid.UUID
    user_id: Optional[uuid.UUID] = None
    full_name: str
    email: str
    username: str
    occupation: str
    organization: str
    bio: str
    timezone: str
    preferred_working_hours_start: str
    preferred_working_hours_end: str
    avatar_url: str
    created_at: datetime
    updated_at: datetime
    last_active_at: datetime


class UserProfileUpdate(CamelModel):
    full_name: Optional[str] = None
    email: Optional[str] = None
    username: Optional[str] = None
    occupation: Optional[str] = None
    organization: Optional[str] = None
    bio: Optional[str] = None
    timezone: Optional[str] = None
    preferred_working_hours_start: Optional[str] = None
    preferred_working_hours_end: Optional[str] = None
    avatar_url: Optional[str] = None


class UserSettingsRead(CamelModel):
    id: uuid.UUID
    user_id: Optional[uuid.UUID] = None

    # General
    theme: str
    accent_color: str
    language: str
    timezone: str
    week_starts_on: str

    # Planner
    default_work_hours_start: str
    default_work_hours_end: str
    break_duration: int
    focus_session_length: int
    preferred_scheduling_strategy: str
    calendar_defaults: str

    # AI
    ai_response_style: str
    ai_recommendation_frequency: str
    smart_notifications: bool
    auto_schedule: bool
    rescue_mode_enabled: bool

    # Notifications
    browser_notifications: bool
    email_notifications: bool
    deadline_reminders: bool
    habit_reminders: bool
    planner_reminders: bool
    daily_summary: bool
    weekly_report_enabled: bool

    # OCR & Voice
    default_ocr_language: str
    voice_transcription_language: str
    auto_task_extraction: bool
    auto_import_after_extraction: bool

    # Analytics
    privacy_mode: bool
    anonymous_analytics: bool

    created_at: datetime
    updated_at: datetime


class UserSettingsUpdate(CamelModel):
    # General
    theme: Optional[str] = None
    accent_color: Optional[str] = None
    language: Optional[str] = None
    timezone: Optional[str] = None
    week_starts_on: Optional[str] = None

    # Planner
    default_work_hours_start: Optional[str] = None
    default_work_hours_end: Optional[str] = None
    break_duration: Optional[int] = None
    focus_session_length: Optional[int] = None
    preferred_scheduling_strategy: Optional[str] = None
    calendar_defaults: Optional[str] = None

    # AI
    ai_response_style: Optional[str] = None
    ai_recommendation_frequency: Optional[str] = None
    smart_notifications: Optional[bool] = None
    auto_schedule: Optional[bool] = None
    rescue_mode_enabled: Optional[bool] = None

    # Notifications
    browser_notifications: Optional[bool] = None
    email_notifications: Optional[bool] = None
    deadline_reminders: Optional[bool] = None
    habit_reminders: Optional[bool] = None
    planner_reminders: Optional[bool] = None
    daily_summary: Optional[bool] = None
    weekly_report_enabled: Optional[bool] = None

    # OCR & Voice
    default_ocr_language: Optional[str] = None
    voice_transcription_language: Optional[str] = None
    auto_task_extraction: Optional[bool] = None
    auto_import_after_extraction: Optional[bool] = None

    # Analytics
    privacy_mode: Optional[bool] = None
    anonymous_analytics: Optional[bool] = None


class ProductivityStatsRead(CamelModel):
    tasks_completed: int
    active_tasks: int
    goals_completed: int
    habits_maintained: int
    current_streak: int
    longest_streak: int
    productivity_score: float
    deep_work_hours: float
    weekly_completion_rate: float


class RecentActivityRead(CamelModel):
    id: uuid.UUID
    activity_type: str  # task_complete, ocr_import, voice_note, planner_generate
    title: str
    timestamp: datetime
    details: Optional[str] = None
