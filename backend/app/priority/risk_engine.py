"""Deadline Risk Engine.

Heuristically computes task deadline risk, completion probability, and workload scores.
"""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Sequence

from app.models.calendar_event import CalendarEvent
from app.models.task import Task


class DeadlineRiskEngine:
    @staticmethod
    def calculate_risk(
        task: Task,
        other_tasks: Sequence[Task],
        calendar_events: Sequence[CalendarEvent],
        now: datetime,
    ) -> tuple[float, float, float]:
        """Calculate and return (risk_score, completion_probability, workload_score).

        All scores are in the range 0.0 - 100.0.
        """
        # Ensure 'now' is timezone-aware
        if now.tzinfo is None:
            now = now.replace(tzinfo=timezone.utc)

        # 1. Done status defaults
        if task.status == "done":
            return 0.0, 100.0, 0.0

        # 2. No due date defaults
        if not task.due_date:
            # Low baseline risk, high probability
            return 10.0, 90.0, 10.0

        # Ensure due_date is timezone-aware
        due_date = task.due_date if task.due_date.tzinfo else task.due_date.replace(tzinfo=timezone.utc)

        # 3. Overdue check
        if due_date < now:
            return 100.0, 0.0, 100.0

        # 4. Active calculations
        time_remaining_mins = (due_date - now).total_seconds() / 60.0
        remaining_duration = (task.estimated_duration or 30) * (1.0 - (task.progress / 100.0))

        # Approximate working minutes available (9 hours focus per day)
        days_remaining = max(0.1, time_remaining_mins / 1440.0)
        working_minutes_available = days_remaining * 540.0

        # Calculate calendar workload in this window
        busy_minutes = 0.0
        for event in calendar_events:
            e_start = event.start_time if event.start_time.tzinfo else event.start_time.replace(tzinfo=timezone.utc)
            e_end = event.end_time if event.end_time.tzinfo else event.end_time.replace(tzinfo=timezone.utc) if event.end_time else e_start
            
            # If event is within the window from now to due_date
            if e_start >= now and e_start <= due_date:
                duration = (e_end - e_start).total_seconds() / 60.0
                busy_minutes += max(0.0, duration)

        # Calculate other task workload in this window (uncompleted tasks due before this task's due date)
        other_task_minutes = 0.0
        colliding_deadlines = 0
        for ot in other_tasks:
            if ot.id == task.id or ot.status == "done" or not ot.due_date:
                continue
            ot_due = ot.due_date if ot.due_date.tzinfo else ot.due_date.replace(tzinfo=timezone.utc)
            if now <= ot_due <= due_date:
                other_task_minutes += (ot.estimated_duration or 30) * (1.0 - (ot.progress / 100.0))
                # Count colliding deadlines
                if abs((ot_due - due_date).total_seconds()) < 10800:  # within 3 hours
                    colliding_deadlines += 1

        # Workload score (own task + calendar events relative to available time)
        workload_score = min(
            100.0,
            max(0.0, ((remaining_duration + busy_minutes) / max(1.0, working_minutes_available)) * 100.0),
        )

        # Total workload includes other tasks due before this one
        total_required_minutes = remaining_duration + busy_minutes + other_task_minutes
        
        # Risk score calculation
        base_risk = (total_required_minutes / max(1.0, working_minutes_available)) * 100.0
        
        # Amplify risk if deadlines collide
        if colliding_deadlines > 0:
            base_risk += colliding_deadlines * 15.0

        risk_score = min(100.0, max(0.0, base_risk))
        completion_probability = max(0.0, 100.0 - risk_score)

        return round(risk_score, 1), round(completion_probability, 1), round(workload_score, 1)
