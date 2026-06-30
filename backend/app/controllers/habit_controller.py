"""Habit Controller — shapes HTTP requests into Habit service calls."""
from __future__ import annotations

import uuid
from typing import Optional

from app.schemas.productivity import HabitCreate, HabitLogCreate, HabitRead, HabitUpdate
from app.services.habit_service import HabitService


class HabitController:
    def __init__(self, service: HabitService) -> None:
        self.service = service

    async def list_habits(self, *, is_active: Optional[bool] = None) -> list[HabitRead]:
        habits = await self.service.list_habits(is_active=is_active)
        return [HabitRead.model_validate(h) for h in habits]

    async def get_habit(self, habit_id: uuid.UUID) -> HabitRead:
        return HabitRead.model_validate(await self.service.get_habit(habit_id))

    async def create_habit(self, data: HabitCreate) -> HabitRead:
        return HabitRead.model_validate(await self.service.create_habit(data))

    async def update_habit(self, habit_id: uuid.UUID, data: HabitUpdate) -> HabitRead:
        return HabitRead.model_validate(await self.service.update_habit(habit_id, data))

    async def delete_habit(self, habit_id: uuid.UUID) -> None:
        await self.service.delete_habit(habit_id)

    async def log_completion(self, habit_id: uuid.UUID, data: HabitLogCreate) -> HabitRead:
        return HabitRead.model_validate(await self.service.log_completion(habit_id, data))

    async def today_status(self) -> list[dict]:
        return await self.service.today_status()
