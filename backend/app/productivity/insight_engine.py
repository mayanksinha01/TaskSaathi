"""Insight Engine — generates deterministic AI-like insights.

All logic is heuristic-based (no LLM). Insights are seeded from observed
patterns in tasks, habits and goals.
"""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Sequence

from app.models.productivity import Goal, Habit
from app.models.task import Task
from app.productivity.analytics_engine import AnalyticsEngine


class InsightEngine:
    """Deterministic insight generation from usage patterns."""

    def generate_daily(
        self,
        tasks: Sequence[Task],
        habits: Sequence[Habit],
        goals: Sequence[Goal],
    ) -> list[dict]:
        insights: list[dict] = []

        # Task completion insight
        comp_rate = AnalyticsEngine.task_completion_rate(tasks)
        if comp_rate >= 80:
            insights.append({
                "title": "Excellent task completion!",
                "message": f"You completed {comp_rate:.0f}% of your tasks — great momentum!",
                "category": "tasks",
                "icon": "check-circle",
            })
        elif comp_rate < 40 and tasks:
            insights.append({
                "title": "Task completion needs attention",
                "message": f"Only {comp_rate:.0f}% of tasks completed. Consider breaking them into smaller steps.",
                "category": "tasks",
                "icon": "alert-triangle",
            })

        # Habit streak insight
        streaking = [h for h in habits if h.current_streak >= 3 and h.is_active]
        if streaking:
            h = max(streaking, key=lambda x: x.current_streak)
            insights.append({
                "title": f"{h.current_streak}-day streak!",
                "message": f"You're on a {h.current_streak}-day streak for '{h.title}'. Keep it up!",
                "category": "habits",
                "icon": "flame",
            })

        # Focus insight
        high_focus = [t for t in tasks if t.focus_level == "high" and t.status == "done"]
        if len(high_focus) >= 2:
            hours = sum(t.estimated_duration or 30 for t in high_focus) / 60
            insights.append({
                "title": "Deep work achieved",
                "message": f"You did {hours:.1f} hours of high-focus work today. Outstanding!",
                "category": "focus",
                "icon": "brain",
            })

        # Goal progress insight
        near_complete = [g for g in goals if g.progress >= 80 and g.status == "active"]
        if near_complete:
            g = near_complete[0]
            insights.append({
                "title": "Goal almost achieved!",
                "message": f"'{g.title}' is {g.progress:.0f}% complete — almost there!",
                "category": "goals",
                "icon": "target",
            })

        if not insights:
            insights.append({
                "title": "Stay consistent",
                "message": "Complete tasks and habits consistently to unlock deeper insights.",
                "category": "general",
                "icon": "sparkles",
            })

        return insights

    def generate_weekly(
        self,
        tasks: Sequence[Task],
        habits: Sequence[Habit],
        goals: Sequence[Goal],
    ) -> list[dict]:
        insights: list[dict] = []
        now = datetime.now(timezone.utc)

        # Identify most productive category
        cat_counts: dict[str, int] = {}
        for t in tasks:
            if t.status == "done":
                cat_counts[t.category] = cat_counts.get(t.category, 0) + 1
        if cat_counts:
            top_cat = max(cat_counts, key=lambda k: cat_counts[k])
            insights.append({
                "title": f"You excel at {top_cat} tasks",
                "message": f"Most of your completed tasks this week were '{top_cat}'. You have strong momentum there.",
                "category": "tasks",
                "icon": "bar-chart-3",
            })

        # Weekend habit miss detection
        weekend_logs = [
            log
            for h in habits
            for log in h.logs
            if log.completed_at.astimezone(timezone.utc).weekday() in (5, 6)
        ]
        weekend_expected = sum(
            1 for h in habits
            if h.is_active and not (h.target_days and not any(d in h.target_days for d in (5, 6)))
        ) * 2
        if weekend_expected > 0 and len(weekend_logs) < weekend_expected * 0.5:
            insights.append({
                "title": "Weekend habit dips noticed",
                "message": "You tend to miss habits on weekends. Try setting a weekend reminder.",
                "category": "habits",
                "icon": "calendar",
            })

        # Deadline avoidance
        avoid_score = AnalyticsEngine.deadline_avoidance_score(tasks)
        if avoid_score >= 90:
            insights.append({
                "title": "Always ahead of deadlines",
                "message": f"You completed {avoid_score:.0f}% of tasks before their deadline this week!",
                "category": "tasks",
                "icon": "clock",
            })

        # Goal milestone celebration
        completed_milestones = sum(
            1 for g in goals
            for m in g.milestones
            if m.is_completed
        )
        if completed_milestones > 0:
            insights.append({
                "title": f"{completed_milestones} milestone(s) reached",
                "message": "You hit milestone checkpoints this week. Your long-term goals are progressing.",
                "category": "goals",
                "icon": "trophy",
            })

        if not insights:
            insights.append({
                "title": "Build your weekly rhythm",
                "message": "Complete tasks and habits regularly to get personalized weekly insights.",
                "category": "general",
                "icon": "sparkles",
            })

        return insights

    def generate_monthly(
        self,
        tasks: Sequence[Task],
        habits: Sequence[Habit],
        goals: Sequence[Goal],
    ) -> list[dict]:
        insights = []

        # Overall productivity
        score = AnalyticsEngine.productivity_score(tasks, habits, goals)
        if score >= 75:
            insights.append({
                "title": "High-performing month!",
                "message": f"Your productivity score this month is {score:.0f}/100 — you're thriving!",
                "category": "productivity",
                "icon": "trending-up",
            })
        elif score < 40:
            insights.append({
                "title": "Time to reset and refocus",
                "message": f"Your productivity score was {score:.0f}/100. Identify your top blockers and simplify.",
                "category": "productivity",
                "icon": "refresh-cw",
            })

        # Habit longest streaks
        top_habit = max(habits, key=lambda h: h.longest_streak, default=None)
        if top_habit and top_habit.longest_streak >= 7:
            insights.append({
                "title": f"Best streak: {top_habit.longest_streak} days",
                "message": f"'{top_habit.title}' is your most consistent habit with a {top_habit.longest_streak}-day best streak.",
                "category": "habits",
                "icon": "award",
            })

        # Goal achievements
        achieved = [g for g in goals if g.status == "achieved"]
        if achieved:
            insights.append({
                "title": f"{len(achieved)} goal(s) achieved!",
                "message": f"You completed {len(achieved)} goal(s) this month. Incredible focus!",
                "category": "goals",
                "icon": "star",
            })

        if not insights:
            insights.append({
                "title": "Set ambitious monthly goals",
                "message": "Define clear goals and habits to get personalized monthly progress reports.",
                "category": "general",
                "icon": "sparkles",
            })

        return insights
