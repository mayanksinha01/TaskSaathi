"""UserSettings repository — data-access layer for user settings."""
from __future__ import annotations

import uuid
from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.profile import UserSettings


class SettingsRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def get_by_user_id(self, user_id: Optional[uuid.UUID] = None) -> Optional[UserSettings]:
        """Fetch settings for a user ID. If user_id is None, fetch the default settings."""
        stmt = select(UserSettings).where(UserSettings.user_id == user_id)
        result = await self.session.execute(stmt)
        return result.scalars().first()

    async def create(self, settings: UserSettings) -> UserSettings:
        self.session.add(settings)
        await self.session.flush()
        await self.session.refresh(settings)
        return settings

    async def get_or_create(self, user_id: Optional[uuid.UUID] = None) -> UserSettings:
        """Get the settings for user_id. If none exists, create default settings."""
        settings = await self.get_by_user_id(user_id)
        if not settings:
            settings = UserSettings(
                user_id=user_id,
                theme="system",
                accent_color="#6366f1",
                language="en",
                timezone="UTC",
                week_starts_on="Monday",
                default_work_hours_start="09:00",
                default_work_hours_end="17:00",
                break_duration=15,
                focus_session_length=45,
                preferred_scheduling_strategy="balanced",
                calendar_defaults="{}",
                ai_response_style="coaching",
                ai_recommendation_frequency="medium",
                smart_notifications=True,
                auto_schedule=True,
                rescue_mode_enabled=True,
                browser_notifications=True,
                email_notifications=False,
                deadline_reminders=True,
                habit_reminders=True,
                planner_reminders=True,
                daily_summary=True,
                weekly_report_enabled=True,
                default_ocr_language="en",
                voice_transcription_language="en",
                auto_task_extraction=True,
                auto_import_after_extraction=False,
                privacy_mode=False,
                anonymous_analytics=False,
            )
            settings = await self.create(settings)
        return settings

    async def delete_all_local_data(self) -> None:
        """Danger zone: Clear tasks, subtasks, goals, habits, snapshots, and calendar events."""
        from app.models.task import Task, Subtask
        from app.models.productivity import Goal, GoalMilestone, Habit, HabitLog, ProductivitySnapshot, InsightHistory, WeeklyReport, MonthlyReport
        from app.models.calendar_event import CalendarEvent
        from app.models.intelligence import UploadedDocument, VoiceNote, ExtractionHistory
        from app.models.conversation import Conversation, Message, AssistantMemory
        from sqlalchemy import delete

        await self.session.execute(delete(Subtask))
        await self.session.execute(delete(Task))
        await self.session.execute(delete(GoalMilestone))
        await self.session.execute(delete(Goal))
        await self.session.execute(delete(HabitLog))
        await self.session.execute(delete(Habit))
        await self.session.execute(delete(ProductivitySnapshot))
        await self.session.execute(delete(InsightHistory))
        await self.session.execute(delete(WeeklyReport))
        await self.session.execute(delete(MonthlyReport))
        await self.session.execute(delete(CalendarEvent))
        await self.session.execute(delete(UploadedDocument))
        await self.session.execute(delete(VoiceNote))
        await self.session.execute(delete(ExtractionHistory))
        await self.session.execute(delete(Message))
        await self.session.execute(delete(Conversation))
        await self.session.execute(delete(AssistantMemory))
        await self.session.flush()

    async def clear_completed_tasks(self) -> None:
        """Danger zone: Clear completed tasks and their subtasks."""
        from app.models.task import Task, Subtask
        from sqlalchemy import delete, select

        # Get completed tasks IDs
        completed_stmt = select(Task.id).where(Task.status == "done")
        completed_ids = (await self.session.execute(completed_stmt)).scalars().all()
        if completed_ids:
            # Delete subtasks of those tasks
            await self.session.execute(delete(Subtask).where(Subtask.task_id.in_(completed_ids)))
            # Delete those tasks
            await self.session.execute(delete(Task).where(Task.id.in_(completed_ids)))
            await self.session.flush()
