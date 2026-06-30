"""Priority Engine.

Heuristically computes dynamic task priority scores based on deadline urgency, baseline priority,
progress, subtask counts, and deadline risk.
"""
from __future__ import annotations

from datetime import datetime, timezone
from app.models.task import Task

PRIORITY_BASELINES = {
    "low": 20.0,
    "medium": 50.0,
    "high": 75.0,
    "urgent": 90.0,
}


class PriorityEngine:
    @staticmethod
    def calculate_priority(
        task: Task,
        risk_score: float,
        now: datetime,
    ) -> float:
        """Calculate and return a dynamic priority score (0.0 - 100.0)."""
        if task.status == "done":
            return 0.0

        # Ensure 'now' is timezone-aware
        if now.tzinfo is None:
            now = now.replace(tzinfo=timezone.utc)

        # 1. Base Priority
        base_score = PRIORITY_BASELINES.get(task.priority.lower(), 50.0)

        # 2. Urgency Adjustment
        urgency_bonus = 0.0
        if task.due_date:
            due_date = task.due_date if task.due_date.tzinfo else task.due_date.replace(tzinfo=timezone.utc)
            if due_date < now:
                # Overdue penalty/bonus
                urgency_bonus = 25.0
            else:
                time_remaining_hours = (due_date - now).total_seconds() / 3600.0
                if time_remaining_hours <= 12.0:
                    urgency_bonus = 20.0
                elif time_remaining_hours <= 24.0:
                    urgency_bonus = 15.0
                elif time_remaining_hours <= 72.0:
                    urgency_bonus = 10.0
                else:
                    urgency_bonus = 5.0

        # 3. Subtask Complexity Adjustment
        subtask_bonus = 0.0
        if task.subtasks:
            total_subtasks = len(task.subtasks)
            completed_subtasks = sum(1 for s in task.subtasks if s.is_completed)
            uncompleted_subtasks = total_subtasks - completed_subtasks
            if uncompleted_subtasks > 0:
                subtask_bonus = min(10.0, uncompleted_subtasks * 2.0)

        # 4. Progress Dampening
        # If progress is high (e.g. 90%), we reduce priority slightly because it requires very little remaining work.
        progress_dampening = 0.0
        if task.progress > 50:
            progress_dampening = -((task.progress - 50) / 50.0) * 10.0

        # 5. Risk Amplification
        # High risk increases priority to force focus
        risk_bonus = (risk_score / 100.0) * 15.0

        total_score = base_score + urgency_bonus + subtask_bonus + progress_dampening + risk_bonus
        
        # Clamp to 0.0 - 100.0
        priority_score = min(100.0, max(0.0, total_score))

        return round(priority_score, 1)
