"""Recommendation Engine.

Generates dynamic focus recommendations with detailed justifications for the top tasks.
"""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Sequence
from app.models.task import Task


class RecommendationEngine:
    @staticmethod
    def generate_recommendations(
        tasks: Sequence[Task],
        now: datetime,
        limit: int = 3,
    ) -> list[tuple[Task, str]]:
        """Identify and return the top focus recommendations with reasoning.

        Returns a list of tuples: (Task, reason_string).
        """
        # Ensure timezone awareness
        if now.tzinfo is None:
            now = now.replace(tzinfo=timezone.utc)

        # Filter active tasks
        active_tasks = [t for t in tasks if t.status != "done"]

        # Sort tasks by ai_priority_score descending
        active_tasks.sort(key=lambda t: t.ai_priority_score, reverse=True)

        recommendations = []
        for task in active_tasks[:limit]:
            reason = "Focus priority based on urgency and priority score."

            if task.due_date:
                due_date = task.due_date if task.due_date.tzinfo else task.due_date.replace(tzinfo=timezone.utc)
                if due_date < now:
                    reason = f"Overdue task (due {due_date.date().isoformat()}). Needs immediate attention."
                else:
                    time_remaining_hours = (due_date - now).total_seconds() / 3600.0
                    if time_remaining_hours <= 12.0:
                        reason = f"Urgent deadline: due in {round(time_remaining_hours, 1)} hours."
                    elif task.risk_score > 70.0:
                        reason = f"High deadline risk ({round(task.risk_score, 0)}% risk). Spend time on this now."
                    elif task.progress > 75:
                        reason = f"Almost complete ({task.progress}% progress). Finish this task to build momentum."
                    else:
                        reason = f"Due soon (in {round(time_remaining_hours / 24.0, 1)} days) with low progress."
            else:
                if task.priority in ("high", "urgent"):
                    reason = "High-priority backlog item with no due date. Plan this slot."
                elif task.progress > 75:
                    reason = f"Almost finished ({task.progress}% progress). Quick win to complete this."

            recommendations.append((task, reason))

        return recommendations
