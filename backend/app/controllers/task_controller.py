"""Task controller — orchestrates requests into service calls and shapes
responses. Holds no business logic of its own.
"""
from __future__ import annotations

import uuid
from typing import Optional

from app.schemas.task import (
    SubtaskCreate,
    SubtaskUpdate,
    TaskCreate,
    TaskListResponse,
    TaskRead,
    TaskStats,
    TaskUpdate,
)
from app.services.task_service import TaskService


class TaskController:
    def __init__(self, service: TaskService) -> None:
        self.service = service

    async def list_tasks(
        self,
        *,
        search: Optional[str],
        status: Optional[str],
        priority: Optional[str],
        category: Optional[str],
        tag: Optional[str],
        sort_by: str,
        order: str,
        page: int,
        page_size: int,
    ) -> TaskListResponse:
        items, total = await self.service.list_tasks(
            search=search,
            status=status,
            priority=priority,
            category=category,
            tag=tag,
            sort_by=sort_by,
            order=order,
            page=page,
            page_size=page_size,
        )
        return TaskListResponse(
            items=[TaskRead.model_validate(t) for t in items],
            total=total,
            page=page,
            page_size=page_size,
        )

    async def get_task(self, task_id: uuid.UUID) -> TaskRead:
        return TaskRead.model_validate(await self.service.get_task(task_id))

    async def create_task(self, data: TaskCreate) -> TaskRead:
        return TaskRead.model_validate(await self.service.create_task(data))

    async def update_task(self, task_id: uuid.UUID, data: TaskUpdate) -> TaskRead:
        return TaskRead.model_validate(await self.service.update_task(task_id, data))

    async def delete_task(self, task_id: uuid.UUID) -> None:
        await self.service.delete_task(task_id)

    async def get_stats(self) -> TaskStats:
        return TaskStats.model_validate(await self.service.get_stats())

    async def add_subtask(self, task_id: uuid.UUID, data: SubtaskCreate) -> TaskRead:
        return TaskRead.model_validate(await self.service.add_subtask(task_id, data))

    async def update_subtask(self, subtask_id: uuid.UUID, data: SubtaskUpdate) -> TaskRead:
        return TaskRead.model_validate(await self.service.update_subtask(subtask_id, data))

    async def delete_subtask(self, subtask_id: uuid.UUID) -> TaskRead:
        return TaskRead.model_validate(await self.service.delete_subtask(subtask_id))
