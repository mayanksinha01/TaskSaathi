"""UserProfile service — orchestrates profile operations and aggregates stats/activities."""
from __future__ import annotations

import uuid
from datetime import datetime, timezone, timedelta
from typing import Optional, Sequence

from sqlalchemy import select, desc

from app.models.profile import UserProfile
from app.models.task import Task
from app.models.productivity import Goal, Habit, HabitLog
from app.models.intelligence import ExtractionHistory, VoiceNote
from app.repositories.profile_repository import ProfileRepository
from app.repositories.task_repository import TaskRepository
from app.repositories.goal_repository import GoalRepository
from app.repositories.habit_repository import HabitRepository
from app.repositories.analytics_repository import AnalyticsRepository
from app.productivity.analytics_engine import AnalyticsEngine
from app.schemas.profile import UserProfileUpdate, ProductivityStatsRead, RecentActivityRead


class ProfileService:
    def __init__(
        self,
        profile_repo: ProfileRepository,
        task_repo: TaskRepository,
        goal_repo: GoalRepository,
        habit_repo: HabitRepository,
        analytics_repo: AnalyticsRepository,
    ) -> None:
        self.profile_repo = profile_repo
        self.task_repo = task_repo
        self.goal_repo = goal_repo
        self.habit_repo = habit_repo
        self.analytics_repo = analytics_repo

    async def get_profile(self, user_id: Optional[uuid.UUID] = None) -> UserProfile:
        # Update last active at
        profile = await self.profile_repo.get_or_create(user_id)
        profile.last_active_at = datetime.now(timezone.utc)
        await self.profile_repo.session.flush()
        return profile

    async def update_profile(self, data: UserProfileUpdate, user_id: Optional[uuid.UUID] = None) -> UserProfile:
        profile = await self.profile_repo.get_or_create(user_id)
        
        if data.full_name is not None:
            profile.full_name = data.full_name
        if data.email is not None:
            profile.email = data.email
        if data.username is not None:
            profile.username = data.username
        if data.occupation is not None:
            profile.occupation = data.occupation
        if data.organization is not None:
            profile.organization = data.organization
        if data.bio is not None:
            profile.bio = data.bio
        if data.timezone is not None:
            profile.timezone = data.timezone
        if data.preferred_working_hours_start is not None:
            profile.preferred_working_hours_start = data.preferred_working_hours_start
        if data.preferred_working_hours_end is not None:
            profile.preferred_working_hours_end = data.preferred_working_hours_end
        if data.avatar_url is not None:
            profile.avatar_url = data.avatar_url

        await self.profile_repo.session.flush()
        await self.profile_repo.session.refresh(profile)
        return profile

    async def get_productivity_stats(self, user_id: Optional[uuid.UUID] = None) -> ProductivityStatsRead:
        tasks, _ = await self.task_repo.list()
        goals = await self.goal_repo.list()
        habits = await self.habit_repo.list()

        tasks_completed = sum(1 for t in tasks if t.status == "done")
        active_tasks = len(tasks) - tasks_completed
        goals_completed = sum(1 for g in goals if g.status == "achieved")
        habits_maintained = sum(1 for h in habits if h.is_active)
        current_streak = max((h.current_streak for h in habits if h.is_active), default=0)
        longest_streak = max((h.longest_streak for h in habits if h.is_active), default=0)

        # Computations using Engines
        productivity_score = AnalyticsEngine.productivity_score(tasks, habits, goals)
        deep_work_hours = AnalyticsEngine.deep_work_hours(tasks)
        
        # Weekly completion rate = tasks completed in last 7 days / total tasks created in last 7 days
        week_ago = datetime.now(timezone.utc) - timedelta(days=7)
        recent_tasks = [t for t in tasks if t.created_at >= week_ago]
        recent_completed = [t for t in recent_tasks if t.status == "done"]
        if recent_tasks:
            weekly_completion_rate = (len(recent_completed) / len(recent_tasks)) * 100.0
        else:
            weekly_completion_rate = AnalyticsEngine.task_completion_rate(tasks)

        return ProductivityStatsRead(
            tasks_completed=tasks_completed,
            active_tasks=active_tasks,
            goals_completed=goals_completed,
            habits_maintained=habits_maintained,
            current_streak=current_streak,
            longest_streak=longest_streak,
            productivity_score=productivity_score,
            deep_work_hours=deep_work_hours,
            weekly_completion_rate=weekly_completion_rate,
        )

    async def get_recent_activity(self, user_id: Optional[uuid.UUID] = None) -> list[RecentActivityRead]:
        activities: list[RecentActivityRead] = []

        # 1. Recent Completed Tasks
        stmt_tasks = select(Task).where(Task.status == "done").order_by(desc(Task.updated_at)).limit(5)
        tasks = (await self.profile_repo.session.execute(stmt_tasks)).scalars().all()
        for t in tasks:
            activities.append(
                RecentActivityRead(
                    id=t.id,
                    activity_type="task_complete",
                    title=f"Completed Task: {t.title}",
                    timestamp=t.updated_at or t.created_at,
                    details=f"Priority: {t.priority}, Category: {t.category}",
                )
            )

        # 2. Recent OCR Imports
        stmt_ocr = select(ExtractionHistory).order_by(desc(ExtractionHistory.created_at)).limit(5)
        ocr_runs = (await self.profile_repo.session.execute(stmt_ocr)).scalars().all()
        for run in ocr_runs:
            activities.append(
                RecentActivityRead(
                    id=run.id,
                    activity_type="ocr_import",
                    title="Imported Document via OCR",
                    timestamp=run.created_at,
                    details=f"Status: {run.status}",
                )
            )

        # 3. Recent Voice Notes
        stmt_voice = select(VoiceNote).order_by(desc(VoiceNote.created_at)).limit(5)
        voice_notes = (await self.profile_repo.session.execute(stmt_voice)).scalars().all()
        for vn in voice_notes:
            activities.append(
                RecentActivityRead(
                    id=vn.id,
                    activity_type="voice_note",
                    title="Recorded Voice Note",
                    timestamp=vn.created_at,
                    details=f"File: {vn.filename}",
                )
            )

        # 4. Recent Planner Runs
        # We represent this as tasks created by AI or general planner actions
        stmt_planner = select(Task).where(Task.ai_generated == True).order_by(desc(Task.created_at)).limit(5)
        planner_tasks = (await self.profile_repo.session.execute(stmt_planner)).scalars().all()
        for pt in planner_tasks:
            activities.append(
                RecentActivityRead(
                    id=pt.id,
                    activity_type="planner_generate",
                    title=f"AI Planner Scheduled: {pt.title}",
                    timestamp=pt.created_at,
                    details="Automatically scheduled based on workload & priorities",
                )
            )

        # Sort combined activities by timestamp descending
        activities.sort(key=lambda x: x.timestamp, reverse=True)
        return activities[:10]
