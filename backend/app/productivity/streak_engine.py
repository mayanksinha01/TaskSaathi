"""Streak Engine — tracks and updates habit streaks."""
from __future__ import annotations

from datetime import date, datetime, timedelta, timezone
from typing import Sequence

from app.models.productivity import Habit, HabitLog


def _to_date(dt: datetime) -> date:
    """Convert an aware datetime to a local date."""
    return dt.astimezone(timezone.utc).date()


class StreakEngine:
    """Calculates current/longest streaks and consistency for a habit."""

    @staticmethod
    def recalculate(habit: Habit) -> None:
        """Mutate habit streak / completion_rate from its logs list."""
        if not habit.logs:
            habit.current_streak = 0
            habit.completion_rate = 0.0
            return

        # Collect unique completion dates (most recent first)
        completion_dates: list[date] = sorted(
            {_to_date(log.completed_at) for log in habit.logs},
            reverse=True,
        )

        # Current streak: consecutive days ending today or yesterday
        today = datetime.now(timezone.utc).date()
        streak = 0
        expected = today

        for d in completion_dates:
            if d == expected:
                streak += 1
                expected -= timedelta(days=1)
            elif d < expected:
                # Allow missing today (not yet reached end of day)
                if d == today - timedelta(days=1) and streak == 0:
                    streak += 1
                    expected = today - timedelta(days=2)
                else:
                    break

        habit.current_streak = streak

        # Longest streak
        longest = 0
        current = 1
        for i in range(1, len(completion_dates)):
            if (completion_dates[i - 1] - completion_dates[i]).days == 1:
                current += 1
                longest = max(longest, current)
            else:
                current = 1
        habit.longest_streak = max(habit.longest_streak, longest, streak)

        # Completion rate: completed days / total days since creation
        creation_date = habit.created_at.astimezone(timezone.utc).date()
        total_days = max(1, (today - creation_date).days + 1)
        habit.total_completions = len(completion_dates)
        habit.completion_rate = round(min(100.0, habit.total_completions / total_days * 100), 1)
        habit.missed_days = max(0, total_days - habit.total_completions)
