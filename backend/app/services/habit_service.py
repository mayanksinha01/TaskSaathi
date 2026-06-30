"""Habit Service — business logic for habits and completion logging."""
from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import Optional, Sequence

from app.core.exceptions import NotFoundError
from app.models.productivity import Habit, HabitLog
from app.productivity.habit_engine import HabitEngine
from app.productivity.streak_engine import StreakEngine
from app.repositories.habit_repository import HabitRepository
from app.schemas.productivity import HabitCreate, HabitLogCreate, HabitUpdate


class HabitService:
    def __init__(self, repo: HabitRepository) -> None:
        self.repo = repo

    async def list_habits(self, *, is_active: Optional[bool] = None) -> Sequence[Habit]:
        return await self.repo.list(is_active=is_active)

    async def get_habit(self, habit_id: uuid.UUID) -> Habit:
        habit = await self.repo.get(habit_id)
        if not habit:
            raise NotFoundError(f"Habit {habit_id} not found")
        return habit

    async def create_habit(self, data: HabitCreate) -> Habit:
        habit = Habit(
            title=data.title,
            description=data.description,
            icon=data.icon,
            color=data.color,
            frequency=data.frequency,
            target_days=data.target_days,
            reminder_time=data.reminder_time,
        )
        return await self.repo.create(habit)

    async def update_habit(self, habit_id: uuid.UUID, data: HabitUpdate) -> Habit:
        habit = await self.get_habit(habit_id)
        update = data.model_dump(exclude_none=True)
        for key, value in update.items():
            setattr(habit, key, value)
        return habit

    async def delete_habit(self, habit_id: uuid.UUID) -> None:
        habit = await self.get_habit(habit_id)
        await self.repo.delete(habit)

    async def log_completion(self, habit_id: uuid.UUID, data: HabitLogCreate) -> Habit:
        habit = await self.get_habit(habit_id)
        log = HabitLog(
            mood=data.mood,
            notes=data.notes,
            completed_at=data.completed_at or datetime.now(timezone.utc),
        )
        habit.logs.append(log)
        await self.repo.session.flush()
        await self.repo.session.refresh(habit)
        StreakEngine.recalculate(habit)
        return habit

    async def today_status(self) -> list[dict]:
        """Return all habits with today's due/completed status."""
        habits = await self.repo.list(is_active=True)
        result = []
        for h in habits:
            result.append({
                "id": str(h.id),
                "title": h.title,
                "icon": h.icon,
                "color": h.color,
                "is_due": HabitEngine.is_due_today(h),
                "completed_today": HabitEngine.completed_today(h),
                "current_streak": h.current_streak,
            })
        return result
