"""Goal Engine — computes goal progress and milestone completion."""
from __future__ import annotations

from app.models.productivity import Goal, GoalMilestone


class GoalEngine:
    """Handles goal progress calculations."""

    @staticmethod
    def recalculate_progress(goal: Goal) -> float:
        """Return progress 0-100 based on current_value / target_value."""
        if goal.target_value <= 0:
            return 100.0
        pct = (goal.current_value / goal.target_value) * 100.0
        return round(min(100.0, max(0.0, pct)), 1)

    @staticmethod
    def apply_progress(goal: Goal) -> None:
        """Mutate goal.progress and auto-achieve if 100%."""
        goal.progress = GoalEngine.recalculate_progress(goal)
        if goal.progress >= 100.0 and goal.status == "active":
            goal.status = "achieved"

    @staticmethod
    def complete_milestone(milestone: GoalMilestone, goal: Goal) -> None:
        """Mark milestone complete and bump goal current_value by its target_value."""
        from datetime import datetime, timezone

        if not milestone.is_completed:
            milestone.is_completed = True
            milestone.completed_at = datetime.now(timezone.utc)
            goal.current_value += milestone.target_value
            GoalEngine.apply_progress(goal)

    @staticmethod
    def completion_rate(goals: list[Goal]) -> float:
        """Return % of goals that are achieved."""
        if not goals:
            return 0.0
        achieved = sum(1 for g in goals if g.status == "achieved")
        return round(achieved / len(goals) * 100, 1)
