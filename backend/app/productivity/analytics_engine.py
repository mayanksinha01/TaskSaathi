"""Analytics Engine — deterministic productivity score calculations.

Scores are in the range 0.0 - 100.0.
"""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Sequence

from app.models.productivity import Goal, Habit
from app.models.task import Task


class AnalyticsEngine:
    """Computes productivity scores from task, habit, and goal data."""

    # ------------------------------------------------------------------ #
    # Core metrics
    # ------------------------------------------------------------------ #
    @staticmethod
    def task_completion_rate(tasks: Sequence[Task]) -> float:
        """% tasks completed out of all tasks created before today."""
        if not tasks:
            return 0.0
        done = sum(1 for t in tasks if t.status == "done")
        return round(done / len(tasks) * 100, 1)

    @staticmethod
    def focus_score(tasks: Sequence[Task]) -> float:
        """Heuristic focus score from task depth (subtasks) and estimated duration."""
        if not tasks:
            return 0.0
        scores = []
        for t in tasks:
            depth = min(10, len(t.subtasks)) / 10.0
            dur = min(1.0, (t.estimated_duration or 30) / 120.0)
            scores.append((depth * 0.4 + dur * 0.6) * 100)
        return round(sum(scores) / len(scores), 1)

    @staticmethod
    def deep_work_hours(tasks: Sequence[Task]) -> float:
        """Estimate deep work hours from high-focus completed tasks."""
        total_minutes = sum(
            t.estimated_duration or 30
            for t in tasks
            if t.status == "done" and t.focus_level == "high"
        )
        return round(total_minutes / 60, 1)

    @staticmethod
    def habit_consistency(habits: Sequence[Habit]) -> float:
        """Average habit completion rate across active habits."""
        active = [h for h in habits if h.is_active]
        if not active:
            return 0.0
        return round(sum(h.completion_rate for h in active) / len(active), 1)

    @staticmethod
    def goal_progress(goals: Sequence[Goal]) -> float:
        """Average goal progress across active/achieved goals."""
        relevant = [g for g in goals if g.status in ("active", "achieved")]
        if not relevant:
            return 0.0
        return round(sum(g.progress for g in relevant) / len(relevant), 1)

    @staticmethod
    def momentum_score(
        tasks: Sequence[Task],
        habits: Sequence[Habit],
        goals: Sequence[Goal],
    ) -> float:
        """Combined momentum: completion + habit consistency + goal progress."""
        t = AnalyticsEngine.task_completion_rate(tasks)
        h = AnalyticsEngine.habit_consistency(habits)
        g = AnalyticsEngine.goal_progress(goals)
        return round(t * 0.4 + h * 0.35 + g * 0.25, 1)

    @staticmethod
    def productivity_score(
        tasks: Sequence[Task],
        habits: Sequence[Habit],
        goals: Sequence[Goal],
    ) -> float:
        """Composite productivity score 0-100."""
        t = AnalyticsEngine.task_completion_rate(tasks) * 0.35
        h = AnalyticsEngine.habit_consistency(habits) * 0.30
        g = AnalyticsEngine.goal_progress(goals) * 0.20
        f = AnalyticsEngine.focus_score(tasks) * 0.15
        return round(t + h + g + f, 1)

    @staticmethod
    def deadline_avoidance_score(tasks: Sequence[Task]) -> float:
        """Ratio of tasks completed before due date out of tasks with due dates."""
        dated = [
            t for t in tasks
            if t.due_date is not None and t.status == "done" and t.updated_at is not None
        ]
        if not dated:
            return 100.0
        on_time = 0
        for t in dated:
            due = t.due_date if t.due_date.tzinfo else t.due_date.replace(tzinfo=timezone.utc)
            updated = t.updated_at if t.updated_at.tzinfo else t.updated_at.replace(tzinfo=timezone.utc)
            if updated <= due:
                on_time += 1
        return round(on_time / len(dated) * 100, 1)

    @staticmethod
    def time_estimation_accuracy(tasks: Sequence[Task]) -> float:
        """Placeholder: returns 75 until actual time-tracking exists."""
        return 75.0

    @staticmethod
    def daily_trend(
        tasks: Sequence[Task],
        habits: Sequence[Habit],
        days: int = 7,
    ) -> list[dict]:
        """Return per-day breakdown for the last N days."""
        today = datetime.now(timezone.utc).date()
        trend = []
        for i in range(days - 1, -1, -1):
            d = today - timedelta(days=i)
            d_tasks = [
                t for t in tasks
                if t.updated_at and t.status == "done"
                and t.updated_at.astimezone(timezone.utc).date() == d
            ]
            d_habits = [
                log
                for h in habits
                for log in h.logs
                if log.completed_at.astimezone(timezone.utc).date() == d
            ]
            task_comp = len(d_tasks)
            hab_comp = len(d_habits)
            score = min(100.0, (task_comp * 15 + hab_comp * 10))
            trend.append({
                "date": d.isoformat(),
                "productivity_score": score,
                "tasks_completed": task_comp,
                "habits_completed": hab_comp,
                "focus_hours": round(
                    sum(t.estimated_duration or 30 for t in d_tasks if t.focus_level == "high") / 60, 1
                ),
                "momentum": score,
            })
        return trend
