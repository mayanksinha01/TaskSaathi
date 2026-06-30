"""Calendar business logic."""
from __future__ import annotations

import uuid
from datetime import datetime, timedelta
from typing import Optional, Sequence

from app.models.calendar_event import CalendarEvent
from app.models.task import Task
from app.repositories.calendar_repository import CalendarRepository
from app.repositories.task_repository import TaskRepository
from app.schemas.calendar import CalendarEventRead


class CalendarService:
    def __init__(
        self, calendar_repo: CalendarRepository, task_repo: TaskRepository
    ) -> None:
        self.calendar_repo = calendar_repo
        self.task_repo = task_repo

    async def get_events(
        self, start_date: datetime, end_date: datetime
    ) -> list[CalendarEventRead]:
        # Fetch fixed calendar events
        fixed_events = await self.calendar_repo.list(
            start_date=start_date, end_date=end_date
        )

        # Fetch scheduled tasks
        tasks = await self.task_repo.get_scheduled_tasks(start_date, end_date)

        events: list[CalendarEventRead] = []

        # Format fixed events
        for fe in fixed_events:
            events.append(
                CalendarEventRead(
                    id=str(fe.id),
                    title=fe.title,
                    kind=fe.kind,
                    date=fe.start_time.date().isoformat(),
                    start=fe.start_time.strftime("%H:%M"),
                    end=fe.end_time.strftime("%H:%M") if fe.end_time else None,
                )
            )

        # Format task blocks
        for t in tasks:
            # Determine start time (suggested_start_time preferred, fall back to due_date)
            start_dt = t.suggested_start_time or t.due_date
            if not start_dt:
                continue

            end_dt = start_dt + timedelta(minutes=t.estimated_duration or 30)

            # Exclude tasks that are completed
            if t.status == "done":
                # Wait, do we want to exclude them or show them?
                # Usually completed tasks are shown or kept as tasks, but let's show them!
                pass

            events.append(
                CalendarEventRead(
                    id=f"task-evt-{t.id}",
                    title=t.title,
                    kind="task",
                    date=start_dt.date().isoformat(),
                    start=start_dt.strftime("%H:%M"),
                    end=end_dt.strftime("%H:%M"),
                    taskId=t.id,
                )
            )

        # Sort all events by date and start time
        events.sort(key=lambda e: (e.date, e.start))
        return events

    async def create_event(
        self, title: str, kind: str, start_time: datetime, end_time: Optional[datetime] = None
    ) -> CalendarEvent:
        event = CalendarEvent(
            title=title,
            kind=kind,
            start_time=start_time,
            end_time=end_time,
        )
        return await self.calendar_repo.create(event)
