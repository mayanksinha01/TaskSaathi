"""Analytics Service — orchestrates productivity score calculations and report generation."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Sequence

from app.models.productivity import Goal, Habit, InsightHistory, ProductivitySnapshot
from app.models.task import Task
from app.productivity.analytics_engine import AnalyticsEngine
from app.productivity.insight_engine import InsightEngine
from app.productivity.report_engines import MonthlyReportEngine, WeeklyReportEngine
from app.repositories.analytics_repository import AnalyticsRepository
from app.repositories.goal_repository import GoalRepository
from app.repositories.habit_repository import HabitRepository
from app.repositories.task_repository import TaskRepository


class AnalyticsService:
    def __init__(
        self,
        analytics_repo: AnalyticsRepository,
        task_repo: TaskRepository,
        habit_repo: HabitRepository,
        goal_repo: GoalRepository,
    ) -> None:
        self.analytics_repo = analytics_repo
        self.task_repo = task_repo
        self.habit_repo = habit_repo
        self.goal_repo = goal_repo

    async def _get_data(self):
        tasks, _ = await self.task_repo.list()
        habits = await self.habit_repo.list()
        goals = await self.goal_repo.list()
        return tasks, habits, goals

    async def get_summary(self) -> dict:
        tasks, habits, goals = await self._get_data()

        active_goals = [g for g in goals if g.status == "active"]
        achieved_goals = [g for g in goals if g.status == "achieved"]
        habits_today = sum(
            1 for h in habits if h.is_active and any(
                log.completed_at.astimezone(timezone.utc).date() == datetime.now(timezone.utc).date()
                for log in h.logs
            )
        )
        best_streak = max((h.current_streak for h in habits if h.is_active), default=0)

        return {
            "productivity_score": AnalyticsEngine.productivity_score(tasks, habits, goals),
            "focus_score": AnalyticsEngine.focus_score(tasks),
            "deep_work_hours": AnalyticsEngine.deep_work_hours(tasks),
            "task_completion_rate": AnalyticsEngine.task_completion_rate(tasks),
            "habit_consistency": AnalyticsEngine.habit_consistency(habits),
            "goal_progress": AnalyticsEngine.goal_progress(goals),
            "momentum_score": AnalyticsEngine.momentum_score(tasks, habits, goals),
            "tasks_completed": sum(1 for t in tasks if t.status == "done"),
            "tasks_missed": sum(1 for t in tasks if t.status != "done" and t.due_date and t.due_date < datetime.now(timezone.utc)),
            "habits_completed": habits_today,
            "habits_missed": sum(1 for h in habits if h.is_active) - habits_today,
            "active_goals": len(active_goals),
            "achieved_goals": len(achieved_goals),
            "current_streak": best_streak,
        }

    async def get_productivity(self) -> dict:
        tasks, habits, goals = await self._get_data()
        trend = AnalyticsEngine.daily_trend(tasks, habits, days=30)
        return {
            "trend": trend,
            "deadline_avoidance_score": AnalyticsEngine.deadline_avoidance_score(tasks),
            "time_estimation_accuracy": AnalyticsEngine.time_estimation_accuracy(tasks),
            "focus_score": AnalyticsEngine.focus_score(tasks),
            "deep_work_hours": AnalyticsEngine.deep_work_hours(tasks),
        }

    async def get_insights(self, *, insight_type: str = "daily") -> list[dict]:
        tasks, habits, goals = await self._get_data()
        engine = InsightEngine()

        if insight_type == "weekly":
            raw = engine.generate_weekly(tasks, habits, goals)
        elif insight_type == "monthly":
            raw = engine.generate_monthly(tasks, habits, goals)
        else:
            raw = engine.generate_daily(tasks, habits, goals)

        # Persist generated insights
        results = []
        for item in raw:
            insight = InsightHistory(
                insight_type=insight_type,
                title=item["title"],
                message=item["message"],
                category=item.get("category", "productivity"),
                icon=item.get("icon", "sparkles"),
            )
            created = await self.analytics_repo.create_insight(insight)
            results.append(created)

        return results

    async def get_report(self, *, period: str = "weekly") -> dict:
        tasks, habits, goals = await self._get_data()
        now = datetime.now(timezone.utc)

        if period == "monthly":
            month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
            month_end = now
            engine = MonthlyReportEngine()
            return engine.generate(tasks, habits, goals, month_start, month_end)
        else:
            # Weekly: Mon-Sun of current week
            days_since_monday = now.weekday()
            week_start = (now - timedelta(days=days_since_monday)).replace(hour=0, minute=0, second=0, microsecond=0)
            week_end = week_start + timedelta(days=6, hours=23, minutes=59)
            engine = WeeklyReportEngine()
            return engine.generate(tasks, habits, goals, week_start, week_end)

    async def recalculate(self) -> dict:
        """Persist a fresh productivity snapshot and return the summary."""
        tasks, habits, goals = await self._get_data()
        now = datetime.now(timezone.utc)
        snapshot = ProductivitySnapshot(
            snapshot_date=now,
            productivity_score=AnalyticsEngine.productivity_score(tasks, habits, goals),
            focus_score=AnalyticsEngine.focus_score(tasks),
            deep_work_hours=AnalyticsEngine.deep_work_hours(tasks),
            task_completion_rate=AnalyticsEngine.task_completion_rate(tasks),
            habit_consistency=AnalyticsEngine.habit_consistency(habits),
            goal_progress=AnalyticsEngine.goal_progress(goals),
            momentum_score=AnalyticsEngine.momentum_score(tasks, habits, goals),
            tasks_completed=sum(1 for t in tasks if t.status == "done"),
            tasks_missed=sum(1 for t in tasks if t.status != "done" and t.due_date and t.due_date < now),
            habits_completed=sum(
                1 for h in habits if h.is_active and any(
                    log.completed_at.astimezone(timezone.utc).date() == now.date()
                    for log in h.logs
                )
            ),
        )
        await self.analytics_repo.create_snapshot(snapshot)
        return {"status": "ok", "message": "Productivity recalculated."}
