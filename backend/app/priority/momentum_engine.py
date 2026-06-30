"""Momentum Engine.

Tracks user productivity streaks and momentum scores based on historical task completion.
"""
from __future__ import annotations

from datetime import datetime, timezone, timedelta
from typing import Sequence
from app.models.task import Task


class MomentumEngine:
    @staticmethod
    def calculate_momentum(
        tasks: Sequence[Task],
        now: datetime,
    ) -> tuple[float, float, int]:
        """Calculate and return (momentum_score, productivity_score, current_streak).

        - momentum_score: 0.0 - 100.0
        - productivity_score: 0.0 - 100.0
        - current_streak: integer days
        """
        # Ensure 'now' is timezone-aware
        if now.tzinfo is None:
            now = now.replace(tzinfo=timezone.utc)

        today_start = datetime.combine(now.date(), datetime.min.time()).replace(tzinfo=timezone.utc)

        # 1. Count tasks completed today vs active tasks
        completed_today = 0
        active_today = 0
        completed_past_week = []

        for task in tasks:
            if task.status == "done":
                # Check if completed today or recently
                # If updated_at is today
                t_updated = task.updated_at if task.updated_at.tzinfo else task.updated_at.replace(tzinfo=timezone.utc)
                if t_updated >= today_start:
                    completed_today += 1
                if t_updated >= now - timedelta(days=7):
                    completed_past_week.append(t_updated.date())
            else:
                active_today += 1

        # Calculate productivity score: percentage of completed tasks today
        total_today = completed_today + active_today
        productivity_score = (completed_today / max(1, total_today)) * 100.0

        # 2. Calculate streak (consecutive days of completed tasks)
        # Find unique completion dates in the last 14 days
        completion_dates = sorted(list(set(completed_past_week)), reverse=True)
        
        streak = 0
        check_date = now.date()
        
        # If no tasks completed today, check if yesterday was completed to preserve streak
        if now.date() not in completion_dates:
            check_date = now.date() - timedelta(days=1)

        while True:
            if check_date in completion_dates:
                streak += 1
                check_date -= timedelta(days=1)
            else:
                break

        # Calculate momentum score based on today's completions and streak
        # completed tasks today gives a huge boost, streak gives a sustained baseline
        momentum = (completed_today * 20.0) + (streak * 10.0)
        
        # If no tasks completed recently, decay momentum
        if completed_today == 0 and streak == 0:
            momentum = 5.0
        
        momentum_score = min(100.0, max(5.0, momentum))

        return round(momentum_score, 1), round(productivity_score, 1), streak
