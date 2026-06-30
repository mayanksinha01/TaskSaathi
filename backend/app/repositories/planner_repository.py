"""Data access for the planner — reads the tasks used as scheduling inputs."""
from __future__ import annotations

import uuid
from typing import Optional, Sequence

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.task import Task


class PlannerRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def get_schedulable_tasks(self) -> Sequence[Task]:
        """Tasks eligible for scheduling (everything not yet done)."""
        stmt = select(Task).where(Task.status != "done")
        result = await self.session.execute(stmt)
        return result.scalars().unique().all()

    async def get_task(self, task_id: uuid.UUID) -> Optional[Task]:
        return await self.session.get(Task, task_id)
