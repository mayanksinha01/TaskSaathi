"""Data-access layer for tasks and subtasks (Repository Pattern).

Encapsulates all persistence concerns behind a typed interface so the service
layer never touches the ORM/session directly.
"""
from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import Optional, Sequence

from sqlalchemy import Select, func, or_, select, and_
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.task import Subtask, Task

# Whitelist of sortable columns to avoid arbitrary attribute access.
SORTABLE = {
    "created_at": Task.created_at,
    "updated_at": Task.updated_at,
    "due_date": Task.due_date,
    "priority": Task.priority,
    "title": Task.title,
    "progress": Task.progress,
    "ai_priority_score": Task.ai_priority_score,
    "risk_score": Task.risk_score,
}


class TaskRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    # ---- Tasks ----
    async def create(self, task: Task) -> Task:
        self.session.add(task)
        await self.session.flush()
        await self.session.refresh(task)
        return task

    async def get(self, task_id: uuid.UUID) -> Optional[Task]:
        return await self.session.get(Task, task_id)

    def _apply_filters(
        self,
        stmt: Select,
        *,
        search: Optional[str],
        status: Optional[str],
        priority: Optional[str],
        category: Optional[str],
        tag: Optional[str],
    ) -> Select:
        if search:
            pattern = f"%{search.strip()}%"
            stmt = stmt.where(or_(Task.title.ilike(pattern), Task.description.ilike(pattern)))
        if status:
            stmt = stmt.where(Task.status == status)
        if priority:
            stmt = stmt.where(Task.priority == priority)
        if category:
            stmt = stmt.where(Task.category == category)
        if tag:
            stmt = stmt.where(Task.tags.any(tag))
        return stmt

    async def list(
        self,
        *,
        search: Optional[str] = None,
        status: Optional[str] = None,
        priority: Optional[str] = None,
        category: Optional[str] = None,
        tag: Optional[str] = None,
        sort_by: str = "created_at",
        order: str = "desc",
        page: int = 1,
        page_size: int = 20,
    ) -> tuple[Sequence[Task], int]:
        base = self._apply_filters(
            select(Task),
            search=search,
            status=status,
            priority=priority,
            category=category,
            tag=tag,
        )

        # Total count (without ordering / pagination).
        count_stmt = self._apply_filters(
            select(func.count(Task.id)),
            search=search,
            status=status,
            priority=priority,
            category=category,
            tag=tag,
        )
        total = (await self.session.execute(count_stmt)).scalar_one()

        column = SORTABLE.get(sort_by, Task.created_at)
        base = base.order_by(column.asc() if order == "asc" else column.desc())
        base = base.offset((page - 1) * page_size).limit(page_size)

        result = await self.session.execute(base)
        return result.scalars().unique().all(), total

    async def delete(self, task: Task) -> None:
        await self.session.delete(task)
        await self.session.flush()

    async def stats(self) -> dict[str, int]:
        rows = await self.session.execute(select(Task.status, func.count(Task.id)).group_by(Task.status))
        by_status = {status: count for status, count in rows.all()}

        now = datetime.now(timezone.utc)
        overdue_stmt = select(func.count(Task.id)).where(
            Task.due_date.is_not(None), Task.due_date < now, Task.status != "done"
        )
        overdue = (await self.session.execute(overdue_stmt)).scalar_one()

        return {
            "todo": by_status.get("todo", 0),
            "in_progress": by_status.get("in_progress", 0),
            "done": by_status.get("done", 0),
            "overdue": overdue,
        }

    # ---- Subtasks ----
    async def get_subtask(self, subtask_id: uuid.UUID) -> Optional[Subtask]:
        return await self.session.get(Subtask, subtask_id)

    async def add_subtask(self, subtask: Subtask) -> Subtask:
        self.session.add(subtask)
        await self.session.flush()
        await self.session.refresh(subtask)
        return subtask

    async def delete_subtask(self, subtask: Subtask) -> None:
        await self.session.delete(subtask)
        await self.session.flush()

    async def get_scheduled_tasks(
        self, start_date: datetime, end_date: datetime
    ) -> Sequence[Task]:
        stmt = select(Task).where(
            or_(
                and_(
                    Task.due_date.is_not(None),
                    Task.due_date >= start_date,
                    Task.due_date <= end_date,
                ),
                and_(
                    Task.suggested_start_time.is_not(None),
                    Task.suggested_start_time >= start_date,
                    Task.suggested_start_time <= end_date,
                ),
            )
        )
        result = await self.session.execute(stmt)
        return result.scalars().unique().all()
