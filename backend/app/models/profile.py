"""UserProfile and UserSettings ORM models (Phase 8)."""
from __future__ import annotations

import uuid
from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text, Uuid, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


class UserProfile(Base):
    __tablename__ = "user_profiles"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, nullable=True, index=True, unique=True)

    full_name: Mapped[str] = mapped_column(String(255), default="", nullable=False)
    email: Mapped[str] = mapped_column(String(255), default="", nullable=False)
    username: Mapped[str] = mapped_column(String(80), default="", nullable=False)
    occupation: Mapped[str] = mapped_column(String(100), default="Developer", nullable=False)
    organization: Mapped[str] = mapped_column(String(255), default="", nullable=False)
    bio: Mapped[str] = mapped_column(Text, default="", nullable=False)
    timezone: Mapped[str] = mapped_column(String(50), default="UTC", nullable=False)
    preferred_working_hours_start: Mapped[str] = mapped_column(String(10), default="09:00", nullable=False)
    preferred_working_hours_end: Mapped[str] = mapped_column(String(10), default="17:00", nullable=False)
    avatar_url: Mapped[str] = mapped_column(String(1024), default="", nullable=False)

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), server_default=func.now(), nullable=False
    )
    last_active_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), server_default=func.now(), nullable=False
    )


class UserSettings(Base):
    __tablename__ = "user_settings"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, nullable=True, index=True, unique=True)

    # General Settings
    theme: Mapped[str] = mapped_column(String(20), default="system", nullable=False)
    accent_color: Mapped[str] = mapped_column(String(20), default="#6366f1", nullable=False)
    language: Mapped[str] = mapped_column(String(20), default="en", nullable=False)
    timezone: Mapped[str] = mapped_column(String(50), default="UTC", nullable=False)
    week_starts_on: Mapped[str] = mapped_column(String(20), default="Monday", nullable=False)

    # Planner Settings
    default_work_hours_start: Mapped[str] = mapped_column(String(10), default="09:00", nullable=False)
    default_work_hours_end: Mapped[str] = mapped_column(String(10), default="17:00", nullable=False)
    break_duration: Mapped[int] = mapped_column(Integer, default=15, nullable=False)
    focus_session_length: Mapped[int] = mapped_column(Integer, default=45, nullable=False)
    preferred_scheduling_strategy: Mapped[str] = mapped_column(String(50), default="balanced", nullable=False)
    calendar_defaults: Mapped[str] = mapped_column(Text, default="{}", nullable=False)

    # AI Settings
    ai_response_style: Mapped[str] = mapped_column(String(50), default="coaching", nullable=False)
    ai_recommendation_frequency: Mapped[str] = mapped_column(String(50), default="medium", nullable=False)
    smart_notifications: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    auto_schedule: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    rescue_mode_enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    # Notification Settings
    browser_notifications: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    email_notifications: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    deadline_reminders: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    habit_reminders: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    planner_reminders: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    daily_summary: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    weekly_report_enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    # OCR & Voice Settings
    default_ocr_language: Mapped[str] = mapped_column(String(20), default="en", nullable=False)
    voice_transcription_language: Mapped[str] = mapped_column(String(20), default="en", nullable=False)
    auto_task_extraction: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    auto_import_after_extraction: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    # Analytics Settings
    privacy_mode: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    anonymous_analytics: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), server_default=func.now(), nullable=False
    )
