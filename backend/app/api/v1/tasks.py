"""Task & subtask REST endpoints (mounted under ``/api/tasks``)."""
from __future__ import annotations

import uuid
from typing import Optional

from fastapi import APIRouter, Query, Response, status

from app.api.deps import TaskCtrl
from app.schemas.task import (
    SubtaskCreate,
    SubtaskUpdate,
    TaskCreate,
    TaskListResponse,
    TaskRead,
    TaskStats,
    TaskUpdate,
)

router = APIRouter(prefix="/tasks", tags=["tasks"])

SortBy = Query("created_at", description="Field to sort by")
Order = Query("desc", pattern="^(asc|desc)$")


@router.get("", response_model=TaskListResponse, summary="List tasks")
async def list_tasks(
    controller: TaskCtrl,
    search: Optional[str] = Query(None, description="Search title/description"),
    status_: Optional[str] = Query(None, alias="status"),
    priority: Optional[str] = None,
    category: Optional[str] = None,
    tag: Optional[str] = None,
    sort_by: str = SortBy,
    order: str = Order,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
) -> TaskListResponse:
    return await controller.list_tasks(
        search=search,
        status=status_,
        priority=priority,
        category=category,
        tag=tag,
        sort_by=sort_by,
        order=order,
        page=page,
        page_size=page_size,
    )


@router.get("/stats", response_model=TaskStats, summary="Task statistics")
async def task_stats(controller: TaskCtrl) -> TaskStats:
    return await controller.get_stats()


@router.post("", response_model=TaskRead, status_code=status.HTTP_201_CREATED, summary="Create task")
async def create_task(controller: TaskCtrl, data: TaskCreate) -> TaskRead:
    return await controller.create_task(data)


@router.get("/{task_id}", response_model=TaskRead, summary="Get a task")
async def get_task(controller: TaskCtrl, task_id: uuid.UUID) -> TaskRead:
    return await controller.get_task(task_id)


@router.patch("/{task_id}", response_model=TaskRead, summary="Update a task")
async def update_task(controller: TaskCtrl, task_id: uuid.UUID, data: TaskUpdate) -> TaskRead:
    return await controller.update_task(task_id, data)


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete a task")
async def delete_task(controller: TaskCtrl, task_id: uuid.UUID) -> Response:
    await controller.delete_task(task_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---- Subtasks ----
@router.post(
    "/{task_id}/subtasks",
    response_model=TaskRead,
    status_code=status.HTTP_201_CREATED,
    summary="Add a subtask",
)
async def add_subtask(controller: TaskCtrl, task_id: uuid.UUID, data: SubtaskCreate) -> TaskRead:
    return await controller.add_subtask(task_id, data)


@router.patch("/subtasks/{subtask_id}", response_model=TaskRead, summary="Update a subtask")
async def update_subtask(controller: TaskCtrl, subtask_id: uuid.UUID, data: SubtaskUpdate) -> TaskRead:
    return await controller.update_subtask(subtask_id, data)


@router.delete("/subtasks/{subtask_id}", response_model=TaskRead, summary="Delete a subtask")
async def delete_subtask(controller: TaskCtrl, subtask_id: uuid.UUID) -> TaskRead:
    return await controller.delete_subtask(subtask_id)
