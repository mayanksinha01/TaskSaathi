"""Habit Engine — checks if a habit should be completed on a given day."""
from __future__ import annotations

from datetime import date, datetime, timezone
from typing import Sequence

from app.models.productivity import Habit, HabitLog
from app.productivity.streak_engine import StreakEngine


class HabitEngine:
    """Business logic for habit completion and consistency."""

    @staticmethod
    def is_due_today(habit: Habit) -> bool:
        """Return True if the habit should be completed today."""
        today = datetime.now(timezone.utc).date()
        weekday = today.weekday()  # 0=Mon, 6=Sun

        if habit.frequency == "daily":
            if not habit.target_days:
                return True
            return weekday in habit.target_days

        if habit.frequency == "weekly":
            # Due on specified days or Monday by default
            target = habit.target_days or [0]
            return weekday in target

        if habit.frequency == "monthly":
            target = habit.target_days or [1]
            return today.day in target

        return True  # custom — always show

    @staticmethod
    def completed_today(habit: Habit) -> bool:
        """Return True if the habit already has a log entry for today."""
        today = datetime.now(timezone.utc).date()
        for log in habit.logs:
            log_date = log.completed_at.astimezone(timezone.utc).date()
            if log_date == today:
                return True
        return False

    @staticmethod
    def consistency_score(habits: Sequence[Habit]) -> float:
        """Average completion rate across all active habits."""
        active = [h for h in habits if h.is_active]
        if not active:
            return 0.0
        return round(sum(h.completion_rate for h in active) / len(active), 1)

    @staticmethod
    def log_completion(habit: Habit, log: HabitLog) -> None:
        """Add log and recalculate streak."""
        habit.logs.append(log)
        StreakEngine.recalculate(habit)
