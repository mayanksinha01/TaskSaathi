"""Task business logic.

Coordinates the repository, computes sensible defaults for the AI-oriented
fields (real models arrive in later phases), and keeps task progress in sync
with its subtasks.
"""
from __future__ import annotations

import uuid
from datetime import datetime, timedelta, timezone
from typing import Optional, Sequence

from app.core.exceptions import NotFoundError
from app.models.task import Subtask, Task
from app.repositories.task_repository import TaskRepository
from app.schemas.task import SubtaskCreate, SubtaskUpdate, TaskCreate, TaskUpdate

# Heuristic weights used to seed the AI fields until the engine exists.
_PRIORITY_SCORE = {"low": 0.25, "medium": 0.5, "high": 0.75, "urgent": 0.95}


class TaskService:
    def __init__(self, repo: TaskRepository) -> None:
        self.repo = repo

    # ---- AI defaults (placeholder heuristics) ----
    @staticmethod
    def _apply_ai_defaults(task: Task) -> None:
        base = _PRIORITY_SCORE.get(task.priority, 0.5)

        now = datetime.now(timezone.utc)
        # Urgency bump when a near deadline meets low progress.
        urgency = 0.0
        if task.due_date is not None:
            due = task.due_date if task.due_date.tzinfo else task.due_date.replace(tzinfo=timezone.utc)
            hours_left = (due - now).total_seconds() / 3600
            if hours_left <= 24:
                urgency = 0.2
            elif hours_left <= 72:
                urgency = 0.1

        task.ai_priority_score = round(min(1.0, base + urgency), 2)
        task.risk_score = round(min(1.0, (1 - task.progress / 100) * (base + urgency)), 2)

        # Suggested schedule: start now (or keep), finish after the estimate.
        duration = timedelta(minutes=task.estimated_duration or 30)
        if task.suggested_start_time is None:
            task.suggested_start_time = now
        task.predicted_completion_time = (task.suggested_start_time or now) + duration

    @staticmethod
    def _recompute_progress(task: Task) -> None:
        if task.subtasks:
            done = sum(1 for s in task.subtasks if s.is_completed)
            task.progress = round(done / len(task.subtasks) * 100)
            if task.progress == 100 and task.status != "done":
                task.status = "done"

    # ---- Tasks ----
    async def create_task(self, data: TaskCreate) -> Task:
        payload = data.model_dump(exclude={"subtasks"})
        task = Task(**payload)
        task.subtasks = [
            Subtask(title=s.title, is_completed=s.is_completed, position=s.position or i)
            for i, s in enumerate(data.subtasks)
        ]
        self._recompute_progress(task)
        self._apply_ai_defaults(task)
        return await self.repo.create(task)

    async def get_task(self, task_id: uuid.UUID) -> Task:
        task = await self.repo.get(task_id)
        if task is None:
            raise NotFoundError("Task not found")
        return task

    async def list_tasks(self, **kwargs) -> tuple[Sequence[Task], int]:
        return await self.repo.list(**kwargs)

    async def update_task(self, task_id: uuid.UUID, data: TaskUpdate) -> Task:
        task = await self.get_task(task_id)
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(task, field, value)
        self._recompute_progress(task)
        self._apply_ai_defaults(task)
        await self.repo.session.flush()
        await self.repo.session.refresh(task)
        return task

    async def delete_task(self, task_id: uuid.UUID) -> None:
        task = await self.get_task(task_id)
        await self.repo.delete(task)

    async def get_stats(self) -> dict[str, float | int]:
        counts = await self.repo.stats()
        total = counts["todo"] + counts["in_progress"] + counts["done"]
        completion_rate = round(counts["done"] / total * 100, 1) if total else 0.0
        return {**counts, "total": total, "completion_rate": completion_rate}

    # ---- Subtasks ----
    async def add_subtask(self, task_id: uuid.UUID, data: SubtaskCreate) -> Task:
        task = await self.get_task(task_id)
        position = data.position or len(task.subtasks)
        await self.repo.add_subtask(
            Subtask(task_id=task.id, title=data.title, is_completed=data.is_completed, position=position)
        )
        await self.repo.session.refresh(task)
        self._recompute_progress(task)
        self._apply_ai_defaults(task)
        await self.repo.session.flush()
        await self.repo.session.refresh(task)
        return task

    async def update_subtask(self, subtask_id: uuid.UUID, data: SubtaskUpdate) -> Task:
        subtask = await self.repo.get_subtask(subtask_id)
        if subtask is None:
            raise NotFoundError("Subtask not found")
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(subtask, field, value)
        await self.repo.session.flush()
        task = await self.get_task(subtask.task_id)
        self._recompute_progress(task)
        self._apply_ai_defaults(task)
        await self.repo.session.flush()
        await self.repo.session.refresh(task)
        return task

    async def delete_subtask(self, subtask_id: uuid.UUID) -> Task:
        subtask = await self.repo.get_subtask(subtask_id)
        if subtask is None:
            raise NotFoundError("Subtask not found")
        task_id = subtask.task_id
        await self.repo.delete_subtask(subtask)
        task = await self.get_task(task_id)
        await self.repo.session.refresh(task)
        self._recompute_progress(task)
        self._apply_ai_defaults(task)
        await self.repo.session.flush()
        await self.repo.session.refresh(task)
        return task
