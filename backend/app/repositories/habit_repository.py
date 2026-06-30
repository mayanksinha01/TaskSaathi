"""Habit repository — data-access layer for habits and habit logs."""
from __future__ import annotations

import uuid
from typing import Optional, Sequence

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.productivity import Habit, HabitLog


class HabitRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def create(self, habit: Habit) -> Habit:
        self.session.add(habit)
        await self.session.flush()
        await self.session.refresh(habit)
        return habit

    async def get(self, habit_id: uuid.UUID) -> Optional[Habit]:
        return await self.session.get(Habit, habit_id)

    async def list(self, *, is_active: Optional[bool] = None) -> Sequence[Habit]:
        stmt = select(Habit).order_by(Habit.created_at.desc())
        if is_active is not None:
            stmt = stmt.where(Habit.is_active == is_active)
        result = await self.session.execute(stmt)
        return result.scalars().unique().all()

    async def delete(self, habit: Habit) -> None:
        await self.session.delete(habit)
        await self.session.flush()

    async def add_log(self, log: HabitLog) -> HabitLog:
        self.session.add(log)
        await self.session.flush()
        await self.session.refresh(log)
        return log
