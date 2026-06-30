"""UserSettings service — orchestrates user preference management and data import/export (Phase 8)."""
from __future__ import annotations

import json
import uuid
import csv
import io
from datetime import datetime, date, timezone
from typing import Optional, Any

from app.models.profile import UserSettings
from app.models.task import Task, Subtask
from app.models.productivity import Goal, GoalMilestone, Habit, HabitLog
from app.repositories.settings_repository import SettingsRepository
from app.repositories.task_repository import TaskRepository
from app.repositories.goal_repository import GoalRepository
from app.repositories.habit_repository import HabitRepository
from app.schemas.profile import UserSettingsUpdate


class SettingsService:
    def __init__(
        self,
        settings_repo: SettingsRepository,
        task_repo: TaskRepository,
        goal_repo: GoalRepository,
        habit_repo: HabitRepository,
    ) -> None:
        self.settings_repo = settings_repo
        self.task_repo = task_repo
        self.goal_repo = goal_repo
        self.habit_repo = habit_repo

    async def get_settings(self, user_id: Optional[uuid.UUID] = None) -> UserSettings:
        return await self.settings_repo.get_or_create(user_id)

    async def update_settings(self, data: UserSettingsUpdate, user_id: Optional[uuid.UUID] = None) -> UserSettings:
        settings = await self.settings_repo.get_or_create(user_id)

        # Update General
        if data.theme is not None:
            settings.theme = data.theme
        if data.accent_color is not None:
            settings.accent_color = data.accent_color
        if data.language is not None:
            settings.language = data.language
        if data.timezone is not None:
            settings.timezone = data.timezone
        if data.week_starts_on is not None:
            settings.week_starts_on = data.week_starts_on

        # Update Planner
        if data.default_work_hours_start is not None:
            settings.default_work_hours_start = data.default_work_hours_start
        if data.default_work_hours_end is not None:
            settings.default_work_hours_end = data.default_work_hours_end
        if data.break_duration is not None:
            settings.break_duration = data.break_duration
        if data.focus_session_length is not None:
            settings.focus_session_length = data.focus_session_length
        if data.preferred_scheduling_strategy is not None:
            settings.preferred_scheduling_strategy = data.preferred_scheduling_strategy
        if data.calendar_defaults is not None:
            settings.calendar_defaults = data.calendar_defaults

        # Update AI
        if data.ai_response_style is not None:
            settings.ai_response_style = data.ai_response_style
        if data.ai_recommendation_frequency is not None:
            settings.ai_recommendation_frequency = data.ai_recommendation_frequency
        if data.smart_notifications is not None:
            settings.smart_notifications = data.smart_notifications
        if data.auto_schedule is not None:
            settings.auto_schedule = data.auto_schedule
        if data.rescue_mode_enabled is not None:
            settings.rescue_mode_enabled = data.rescue_mode_enabled

        # Update Notifications
        if data.browser_notifications is not None:
            settings.browser_notifications = data.browser_notifications
        if data.email_notifications is not None:
            settings.email_notifications = data.email_notifications
        if data.deadline_reminders is not None:
            settings.deadline_reminders = data.deadline_reminders
        if data.habit_reminders is not None:
            settings.habit_reminders = data.habit_reminders
        if data.planner_reminders is not None:
            settings.planner_reminders = data.planner_reminders
        if data.daily_summary is not None:
            settings.daily_summary = data.daily_summary
        if data.weekly_report_enabled is not None:
            settings.weekly_report_enabled = data.weekly_report_enabled

        # Update OCR & Voice
        if data.default_ocr_language is not None:
            settings.default_ocr_language = data.default_ocr_language
        if data.voice_transcription_language is not None:
            settings.voice_transcription_language = data.voice_transcription_language
        if data.auto_task_extraction is not None:
            settings.auto_task_extraction = data.auto_task_extraction
        if data.auto_import_after_extraction is not None:
            settings.auto_import_after_extraction = data.auto_import_after_extraction

        # Update Analytics
        if data.privacy_mode is not None:
            settings.privacy_mode = data.privacy_mode
        if data.anonymous_analytics is not None:
            settings.anonymous_analytics = data.anonymous_analytics

        await self.settings_repo.session.flush()
        await self.settings_repo.session.refresh(settings)
        return settings

    async def reset_settings(self, user_id: Optional[uuid.UUID] = None) -> UserSettings:
        settings = await self.settings_repo.get_or_create(user_id)
        
        # Reset to defaults
        settings.theme = "system"
        settings.accent_color = "#6366f1"
        settings.language = "en"
        settings.timezone = "UTC"
        settings.week_starts_on = "Monday"
        settings.default_work_hours_start = "09:00"
        settings.default_work_hours_end = "17:00"
        settings.break_duration = 15
        settings.focus_session_length = 45
        settings.preferred_scheduling_strategy = "balanced"
        settings.calendar_defaults = "{}"
        settings.ai_response_style = "coaching"
        settings.ai_recommendation_frequency = "medium"
        settings.smart_notifications = True
        settings.auto_schedule = True
        settings.rescue_mode_enabled = True
        settings.browser_notifications = True
        settings.email_notifications = False
        settings.deadline_reminders = True
        settings.habit_reminders = True
        settings.planner_reminders = True
        settings.daily_summary = True
        settings.weekly_report_enabled = True
        settings.default_ocr_language = "en"
        settings.voice_transcription_language = "en"
        settings.auto_task_extraction = True
        settings.auto_import_after_extraction = False
        settings.privacy_mode = False
        settings.anonymous_analytics = False

        await self.settings_repo.session.flush()
        await self.settings_repo.session.refresh(settings)
        return settings

    async def export_json_data(self, user_id: Optional[uuid.UUID] = None) -> dict[str, Any]:
        """Export user tasks, goals, and habits into a structured dictionary."""
        tasks, _ = await self.task_repo.list()
        goals = await self.goal_repo.list()
        habits = await self.habit_repo.list()

        # Serialize Tasks
        exported_tasks = []
        for t in tasks:
            exported_tasks.append({
                "id": str(t.id),
                "title": t.title,
                "description": t.description,
                "status": t.status,
                "priority": t.priority,
                "category": t.category,
                "tags": t.tags,
                "due_date": t.due_date.isoformat() if t.due_date else None,
                "estimated_duration": t.estimated_duration,
                "progress": t.progress,
                "ai_priority_score": t.ai_priority_score,
                "risk_score": t.risk_score,
                "energy_requirement": t.energy_requirement,
                "focus_level": t.focus_level,
                "ai_generated": t.ai_generated,
                "subtasks": [
                    {
                        "id": str(st.id),
                        "title": st.title,
                        "is_completed": st.is_completed,
                        "position": st.position,
                    }
                    for st in t.subtasks
                ]
            })

        # Serialize Goals
        exported_goals = []
        for g in goals:
            exported_goals.append({
                "id": str(g.id),
                "title": g.title,
                "description": g.description,
                "category": g.category,
                "icon": g.icon,
                "color": g.color,
                "tags": g.tags,
                "target_value": g.target_value,
                "current_value": g.current_value,
                "progress": g.progress,
                "status": g.status,
                "priority": g.priority,
                "target_date": g.target_date.isoformat() if g.target_date else None,
                "milestones": [
                    {
                        "id": str(m.id),
                        "title": m.title,
                        "target_value": m.target_value,
                        "is_completed": m.is_completed,
                        "position": m.position,
                        "completed_at": m.completed_at.isoformat() if m.completed_at else None,
                    }
                    for m in g.milestones
                ]
            })

        # Serialize Habits
        exported_habits = []
        for h in habits:
            exported_habits.append({
                "id": str(h.id),
                "title": h.title,
                "description": h.description,
                "icon": h.icon,
                "color": h.color,
                "frequency": h.frequency,
                "target_days": h.target_days,
                "reminder_time": h.reminder_time,
                "current_streak": h.current_streak,
                "longest_streak": h.longest_streak,
                "completion_rate": h.completion_rate,
                "total_completions": h.total_completions,
                "missed_days": h.missed_days,
                "is_active": h.is_active,
                "logs": [
                    {
                        "id": str(l.id),
                        "completed_at": l.completed_at.isoformat(),
                        "mood": l.mood,
                        "notes": l.notes,
                    }
                    for l in h.logs
                ]
            })

        return {
            "tasks": exported_tasks,
            "goals": exported_goals,
            "habits": exported_habits,
        }

    async def export_csv_data(self, user_id: Optional[uuid.UUID] = None) -> str:
        """Export tasks summary as a CSV string."""
        tasks, _ = await self.task_repo.list()
        
        output = io.StringIO()
        writer = csv.writer(output)
        
        # Write headers
        writer.writerow(["Task ID", "Title", "Status", "Priority", "Category", "Due Date", "Progress (%)", "AI Priority Score", "Risk Score"])
        
        for t in tasks:
            due = t.due_date.isoformat() if t.due_date else ""
            writer.writerow([
                str(t.id),
                t.title,
                t.status,
                t.priority,
                t.category,
                due,
                t.progress,
                t.ai_priority_score,
                t.risk_score
            ])
            
        return output.getvalue()

    async def import_json_data(self, import_dict: dict[str, Any], user_id: Optional[uuid.UUID] = None) -> None:
        """Danger zone: Overwrite existing local tasks, goals, and habits with imported backup data."""
        # Clear existing data
        await self.settings_repo.delete_all_local_data()

        # Import Tasks
        for t_dict in import_dict.get("tasks", []):
            task = Task(
                id=uuid.UUID(t_dict["id"]) if "id" in t_dict else uuid.uuid4(),
                user_id=user_id,
                title=t_dict["title"],
                description=t_dict.get("description"),
                status=t_dict.get("status", "todo"),
                priority=t_dict.get("priority", "medium"),
                category=t_dict.get("category", "General"),
                tags=t_dict.get("tags", []),
                due_date=datetime.fromisoformat(t_dict["due_date"]) if t_dict.get("due_date") else None,
                estimated_duration=t_dict.get("estimated_duration", 0),
                progress=t_dict.get("progress", 0.0),
                ai_priority_score=t_dict.get("ai_priority_score", 0.0),
                risk_score=t_dict.get("risk_score", 0.0),
                energy_requirement=t_dict.get("energy_requirement", "medium"),
                focus_level=t_dict.get("focus_level", "medium"),
                ai_generated=t_dict.get("ai_generated", False),
            )
            for st_dict in t_dict.get("subtasks", []):
                st = Subtask(
                    id=uuid.UUID(st_dict["id"]) if "id" in st_dict else uuid.uuid4(),
                    title=st_dict["title"],
                    is_completed=st_dict.get("is_completed", False),
                    position=st_dict.get("position", 0),
                )
                task.subtasks.append(st)
            self.settings_repo.session.add(task)

        # Import Goals
        for g_dict in import_dict.get("goals", []):
            # Parse target date
            t_date = None
            if g_dict.get("target_date"):
                try:
                    t_date = datetime.fromisoformat(g_dict["target_date"]).date()
                except ValueError:
                    t_date = date.fromisoformat(g_dict["target_date"])

            goal = Goal(
                id=uuid.UUID(g_dict["id"]) if "id" in g_dict else uuid.uuid4(),
                user_id=user_id,
                title=g_dict["title"],
                description=g_dict.get("description"),
                category=g_dict.get("category", "learning"),
                icon=g_dict.get("icon", "target"),
                color=g_dict.get("color", "#6366f1"),
                tags=g_dict.get("tags", []),
                target_value=g_dict.get("target_value", 100.0),
                current_value=g_dict.get("current_value", 0.0),
                progress=g_dict.get("progress", 0.0),
                status=g_dict.get("status", "active"),
                priority=g_dict.get("priority", "medium"),
                target_date=t_date,
            )
            for m_dict in g_dict.get("milestones", []):
                m = GoalMilestone(
                    id=uuid.UUID(m_dict["id"]) if "id" in m_dict else uuid.uuid4(),
                    title=m_dict["title"],
                    target_value=m_dict.get("target_value", 100.0),
                    is_completed=m_dict.get("is_completed", False),
                    position=m_dict.get("position", 0),
                    completed_at=datetime.fromisoformat(m_dict["completed_at"]) if m_dict.get("completed_at") else None,
                )
                goal.milestones.append(m)
            self.settings_repo.session.add(goal)

        # Import Habits
        for h_dict in import_dict.get("habits", []):
            habit = Habit(
                id=uuid.UUID(h_dict["id"]) if "id" in h_dict else uuid.uuid4(),
                user_id=user_id,
                title=h_dict["title"],
                description=h_dict.get("description"),
                icon=h_dict.get("icon", "zap"),
                color=h_dict.get("color", "#10b981"),
                frequency=h_dict.get("frequency", "daily"),
                target_days=h_dict.get("target_days", []),
                reminder_time=h_dict.get("reminder_time"),
                current_streak=h_dict.get("current_streak", 0),
                longest_streak=h_dict.get("longest_streak", 0),
                completion_rate=h_dict.get("completion_rate", 0.0),
                total_completions=h_dict.get("total_completions", 0),
                missed_days=h_dict.get("missed_days", 0),
                is_active=h_dict.get("is_active", True),
            )
            for l_dict in h_dict.get("logs", []):
                l = HabitLog(
                    id=uuid.UUID(l_dict["id"]) if "id" in l_dict else uuid.uuid4(),
                    completed_at=datetime.fromisoformat(l_dict["completed_at"]),
                    mood=l_dict.get("mood"),
                    notes=l_dict.get("notes"),
                )
                habit.logs.append(l)
            self.settings_repo.session.add(habit)

        await self.settings_repo.session.flush()

    async def clear_completed_tasks(self) -> None:
        await self.settings_repo.clear_completed_tasks()

    async def clear_all_local_data(self) -> None:
        await self.settings_repo.delete_all_local_data()
