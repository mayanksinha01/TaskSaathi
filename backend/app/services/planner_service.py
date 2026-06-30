"""Planner business logic.

Loads scheduling inputs from the repository, maps ORM tasks into the engine's
ORM-free :class:`PlannerTask`, and delegates schedule generation + breakdown to
the injected :class:`PlannerEngine`.
"""
from __future__ import annotations

import uuid
from datetime import datetime, timedelta, timezone, date
from typing import Optional, Sequence

from app.core.exceptions import AppException, NotFoundError
from app.models.task import Task
from app.models.calendar_event import CalendarEvent
from app.planner.engine import PlannerEngine, PlannerTask, PlannerEvent
from app.repositories.planner_repository import PlannerRepository
from app.repositories.calendar_repository import CalendarRepository
from app.repositories.task_repository import TaskRepository
from app.schemas.planner import (
    BreakdownRequest,
    BreakdownResponse,
    DaySchedule,
    WeekSchedule,
    WorkingWindow,
    ScheduleBlock,
)


def _to_planner_task(task: Task) -> PlannerTask:
    return PlannerTask(
        id=str(task.id),
        title=task.title,
        priority=task.priority,
        status=task.status,
        estimated_duration=task.estimated_duration,
        category=task.category,
        ai_priority_score=task.ai_priority_score,
        due_date=task.due_date,
    )


def _to_planner_event(event: CalendarEvent) -> PlannerEvent:
    return PlannerEvent(
        id=str(event.id),
        title=event.title,
        kind=event.kind,
        start_time=event.start_time,
        end_time=event.end_time or (event.start_time + timedelta(minutes=30)),
    )


class PlannerService:
    def __init__(
        self,
        repo: PlannerRepository,
        calendar_repo: CalendarRepository,
        task_repo: TaskRepository,
        engine: PlannerEngine,
    ) -> None:
        self.repo = repo
        self.calendar_repo = calendar_repo
        self.task_repo = task_repo
        self.engine = engine

    async def _planner_tasks(self) -> list[PlannerTask]:
        tasks: Sequence[Task] = await self.repo.get_schedulable_tasks()
        return [_to_planner_task(t) for t in tasks]

    async def _planner_events(self, start_dt: datetime, end_dt: datetime) -> list[PlannerEvent]:
        events = await self.calendar_repo.list(start_date=start_dt, end_date=end_dt)
        return [_to_planner_event(e) for e in events]

    async def generate_daily(self, date_key: str, window: WorkingWindow) -> DaySchedule:
        ref_date = date.fromisoformat(date_key)
        start_dt = datetime.combine(ref_date, datetime.min.time()).replace(tzinfo=timezone.utc)
        end_dt = datetime.combine(ref_date, datetime.max.time()).replace(tzinfo=timezone.utc)
        
        events = await self._planner_events(start_dt, end_dt)
        tasks = await self._planner_tasks()
        return self.engine.generate_daily(tasks, events, date_key, window)

    async def generate_weekly(self, week_start_key: str, window: WorkingWindow) -> WeekSchedule:
        ref_date = date.fromisoformat(week_start_key)
        start_dt = datetime.combine(ref_date, datetime.min.time()).replace(tzinfo=timezone.utc)
        end_dt = datetime.combine(ref_date + timedelta(days=7), datetime.max.time()).replace(tzinfo=timezone.utc)
        
        events = await self._planner_events(start_dt, end_dt)
        tasks = await self._planner_tasks()
        return self.engine.generate_weekly(tasks, events, week_start_key, window)

    async def _persist_blocks(self, blocks: list[ScheduleBlock]) -> None:
        for b in blocks:
            if b.type == "task" and b.task_id:
                task = await self.task_repo.get(uuid.UUID(b.task_id))
                if task and task.status != "done":
                    # Update suggested times
                    task.suggested_start_time = datetime.fromisoformat(b.start).replace(tzinfo=timezone.utc)
                    task.predicted_completion_time = datetime.fromisoformat(b.end).replace(tzinfo=timezone.utc)
        await self.task_repo.session.flush()

    async def regenerate_daily(self, date_key: str, window: WorkingWindow) -> DaySchedule:
        schedule = await self.generate_daily(date_key, window)
        await self._persist_blocks(schedule.blocks)
        return schedule

    async def regenerate_weekly(self, week_start_key: str, window: WorkingWindow) -> WeekSchedule:
        schedule = await self.generate_weekly(week_start_key, window)
        for day in schedule.days:
            await self._persist_blocks(day.blocks)
        return schedule

    async def breakdown(self, req: BreakdownRequest) -> BreakdownResponse:
        title = req.title
        description = req.description
        estimated = req.estimated_duration
        task_id: Optional[uuid.UUID] = req.task_id

        if task_id is not None:
            task = await self.repo.get_task(task_id)
            if task is None:
                raise NotFoundError("Task not found")
            title = title or task.title
            description = description or task.description
            estimated = estimated or task.estimated_duration

        if not title:
            raise AppException(
                "A title or task id is required to break down work", status_code=400
            )

        subtasks = self.engine.breakdown(title, description, estimated)
        return BreakdownResponse(
            task_id=task_id,
            title=title,
            total_minutes=sum(s.estimated_minutes for s in subtasks),
            subtasks=subtasks,
        )
