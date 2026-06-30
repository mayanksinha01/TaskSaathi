"""Report Engines — weekly and monthly productivity report generation."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Sequence

from app.models.productivity import Goal, Habit
from app.models.task import Task
from app.productivity.analytics_engine import AnalyticsEngine
from app.productivity.insight_engine import InsightEngine


class WeeklyReportEngine:
    """Generates a structured weekly report payload."""

    def generate(
        self,
        tasks: Sequence[Task],
        habits: Sequence[Habit],
        goals: Sequence[Goal],
        week_start: datetime,
        week_end: datetime,
    ) -> dict:
        now = datetime.now(timezone.utc)

        # Filter data to this week
        w_tasks = [
            t for t in tasks
            if t.created_at
            and week_start <= t.created_at.astimezone(timezone.utc) <= week_end
        ]
        w_habits_logs = [
            log
            for h in habits
            for log in h.logs
            if week_start <= log.completed_at.astimezone(timezone.utc) <= week_end
        ]

        completed = [t for t in w_tasks if t.status == "done"]
        missed = [t for t in w_tasks if t.status != "done" and t.due_date and t.due_date < now]

        habits_done = len(w_habits_logs)
        habits_expected = sum(
            7 if h.frequency == "daily" else 1
            for h in habits if h.is_active
        )
        habits_missed = max(0, habits_expected - habits_done)

        prod_score = AnalyticsEngine.productivity_score(w_tasks, habits, goals)
        momentum = AnalyticsEngine.momentum_score(w_tasks, habits, goals)
        deep = AnalyticsEngine.deep_work_hours(w_tasks)
        goal_prog = AnalyticsEngine.goal_progress(goals)

        # Achievements
        achievements: list[str] = []
        if len(completed) >= 5:
            achievements.append(f"Completed {len(completed)} tasks this week")
        if habits_done >= habits_expected * 0.8 and habits_expected > 0:
            achievements.append("Maintained 80%+ habit consistency")
        for g in goals:
            if g.status == "achieved":
                achievements.append(f"Achieved goal: {g.title}")
            if any(m.is_completed for m in g.milestones):
                achievements.append(f"Hit milestone in: {g.title}")

        # Improvements
        improvements: list[str] = []
        if len(missed) > 0:
            improvements.append(f"Reschedule {len(missed)} overdue task(s)")
        if habits_missed > habits_done:
            improvements.append("Improve weekend habit consistency")
        if goal_prog < 20:
            improvements.append("Make progress on your active goals")

        # Upcoming priorities
        upcoming = sorted(
            [t for t in tasks if t.status != "done" and t.due_date and t.due_date >= now],
            key=lambda t: t.due_date,
        )[:5]

        return {
            "period": f"{week_start.date()} – {week_end.date()}",
            "productivity_score": prod_score,
            "tasks_completed": len(completed),
            "tasks_missed": len(missed),
            "habits_completed": habits_done,
            "habits_missed": habits_missed,
            "goal_progress": goal_prog,
            "momentum_score": momentum,
            "deep_work_hours": deep,
            "achievements": achievements or ["Keep going — you're building momentum!"],
            "improvements": improvements or ["Great week — nothing critical to improve!"],
            "upcoming_priorities": [t.title for t in upcoming],
            "weekly_trend": AnalyticsEngine.daily_trend(tasks, habits, days=7),
        }


class MonthlyReportEngine:
    """Generates a structured monthly report payload."""

    def generate(
        self,
        tasks: Sequence[Task],
        habits: Sequence[Habit],
        goals: Sequence[Goal],
        month_start: datetime,
        month_end: datetime,
    ) -> dict:
        now = datetime.now(timezone.utc)

        insights_engine = InsightEngine()
        insights = insights_engine.generate_monthly(tasks, habits, goals)

        completed = [t for t in tasks if t.status == "done"]
        missed = [t for t in tasks if t.status != "done" and t.due_date and t.due_date < now]

        habits_done = sum(
            1 for h in habits
            for log in h.logs
            if month_start <= log.completed_at.astimezone(timezone.utc) <= month_end
        )
        habits_expected = sum(
            30 if h.frequency == "daily" else 4
            for h in habits if h.is_active
        )

        return {
            "period": f"{month_start.strftime('%B %Y')}",
            "productivity_score": AnalyticsEngine.productivity_score(tasks, habits, goals),
            "tasks_completed": len(completed),
            "tasks_missed": len(missed),
            "habits_completed": habits_done,
            "habits_missed": max(0, habits_expected - habits_done),
            "goal_progress": AnalyticsEngine.goal_progress(goals),
            "momentum_score": AnalyticsEngine.momentum_score(tasks, habits, goals),
            "deep_work_hours": AnalyticsEngine.deep_work_hours(tasks),
            "achievements": [i["title"] for i in insights if "achieved" in i["title"].lower() or "streak" in i["title"].lower() or "high" in i["title"].lower()],
            "improvements": [i["message"] for i in insights if "reset" in i["title"].lower() or "time" in i["title"].lower()],
            "upcoming_priorities": [],
            "weekly_trend": AnalyticsEngine.daily_trend(tasks, habits, days=30),
        }
