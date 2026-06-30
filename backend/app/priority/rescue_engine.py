"""Rescue Mode Engine.

Automatically detects impossible schedules, overload, overdue tasks accumulation,
and colliding deadlines, generating specific mitigation strategies.
"""
from __future__ import annotations

from datetime import datetime, timezone, timedelta
from typing import Sequence
from app.models.task import Task
from app.models.calendar_event import CalendarEvent


class RescueModeEngine:
    @staticmethod
    def detect_rescue_mode(
        tasks: Sequence[Task],
        calendar_events: Sequence[CalendarEvent],
        now: datetime,
    ) -> tuple[bool, list[str]]:
        """Evaluate schedule state and return (rescue_mode_active, recommendations)."""
        # Ensure timezone awareness
        if now.tzinfo is None:
            now = now.replace(tzinfo=timezone.utc)

        rescue_mode_active = False
        recommendations: list[str] = []

        # 1. Check for impossible deadlines (risk_score >= 90)
        impossible_tasks = []
        overdue_high_priority = []
        for t in tasks:
            if t.status == "done":
                continue
            
            # Check risk score
            if t.risk_score >= 90.0:
                impossible_tasks.append(t)
            
            # Check overdue high priority
            if t.due_date:
                t_due = t.due_date if t.due_date.tzinfo else t.due_date.replace(tzinfo=timezone.utc)
                if t_due < now and t.priority in ("high", "urgent"):
                    overdue_high_priority.append(t)

        if impossible_tasks:
            rescue_mode_active = True
            for t in impossible_tasks:
                recommendations.append(
                    f"Reduce duration of “{t.title}” by 25% or split it into smaller subtasks to meet its deadline."
                )

        # 2. Check for overdue tasks accumulation (overdue count >= 2)
        if len(overdue_high_priority) >= 2:
            rescue_mode_active = True
            recommendations.append(
                f"You have {len(overdue_high_priority)} overdue high-priority tasks. Start on “{overdue_high_priority[0].title}” immediately and postpone non-essential work."
            )

        # 3. Check workload capacity (focus minutes + calendar events today)
        today_start = datetime.combine(now.date(), datetime.min.time()).replace(tzinfo=timezone.utc)
        today_end = datetime.combine(now.date(), datetime.max.time()).replace(tzinfo=timezone.utc)
        
        today_task_minutes = 0.0
        for t in tasks:
            if t.status == "done" or not t.due_date:
                continue
            t_due = t.due_date if t.due_date.tzinfo else t.due_date.replace(tzinfo=timezone.utc)
            if today_start <= t_due <= today_end:
                today_task_minutes += (t.estimated_duration or 30) * (1.0 - (t.progress / 100.0))

        today_event_minutes = 0.0
        for e in calendar_events:
            e_start = e.start_time if e.start_time.tzinfo else e.start_time.replace(tzinfo=timezone.utc)
            e_end = e.end_time if e.end_time.tzinfo else e.end_time.replace(tzinfo=timezone.utc) if e.end_time else e_start
            if today_start <= e_start <= today_end:
                today_event_minutes += (e_end - e_start).total_seconds() / 60.0

        total_workload_today = today_task_minutes + today_event_minutes
        if total_workload_today > 540.0:  # Workload exceeds 9 hours
            rescue_mode_active = True
            recommendations.append(
                f"Today's total workload ({round(total_workload_today / 60.0, 1)} hours) exceeds standard capacity. Reschedule non-urgent tasks to tomorrow."
            )

        # 4. Check for colliding deadlines (2+ high-priority tasks due within 3 hours)
        high_tasks_today = []
        for t in tasks:
            if t.status == "done" or not t.due_date or t.priority not in ("high", "urgent"):
                continue
            t_due = t.due_date if t.due_date.tzinfo else t.due_date.replace(tzinfo=timezone.utc)
            if today_start <= t_due <= today_end:
                high_tasks_today.append((t_due, t))

        high_tasks_today.sort(key=lambda x: x[0])
        colliding_pair = None
        for i in range(len(high_tasks_today) - 1):
            t1_due, t1 = high_tasks_today[i]
            t2_due, t2 = high_tasks_today[i+1]
            if (t2_due - t1_due).total_seconds() < 10800:  # < 3 hours
                colliding_pair = (t1, t2)
                break

        if colliding_pair:
            rescue_mode_active = True
            t1, t2 = colliding_pair
            recommendations.append(
                f"Deadlines collide: “{t1.title}” and “{t2.title}” are due within 3 hours. Postpone or reschedule one of them to avoid missing the deadline."
            )

        return rescue_mode_active, recommendations
