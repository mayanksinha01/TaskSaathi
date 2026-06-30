"""Habits API router."""
from __future__ import annotations

import uuid
from typing import Optional

from fastapi import APIRouter, Query, status

from app.api.deps import HabitCtrl
from app.schemas.productivity import HabitCreate, HabitLogCreate, HabitRead, HabitUpdate, HabitTodayStatus

router = APIRouter(prefix="/habits", tags=["Habits"])


@router.get("", response_model=list[HabitRead])
async def list_habits(
    ctrl: HabitCtrl,
    is_active: Optional[bool] = Query(default=None),
):
    return await ctrl.list_habits(is_active=is_active)


@router.get("/today", response_model=list[HabitTodayStatus])
async def today_status(ctrl: HabitCtrl):
    return await ctrl.today_status()


@router.get("/{habit_id}", response_model=HabitRead)
async def get_habit(habit_id: uuid.UUID, ctrl: HabitCtrl):
    return await ctrl.get_habit(habit_id)


@router.post("", response_model=HabitRead, status_code=status.HTTP_201_CREATED)
async def create_habit(data: HabitCreate, ctrl: HabitCtrl):
    return await ctrl.create_habit(data)


@router.put("/{habit_id}", response_model=HabitRead)
async def update_habit(habit_id: uuid.UUID, data: HabitUpdate, ctrl: HabitCtrl):
    return await ctrl.update_habit(habit_id, data)


@router.delete("/{habit_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_habit(habit_id: uuid.UUID, ctrl: HabitCtrl):
    await ctrl.delete_habit(habit_id)


@router.post("/{habit_id}/log", response_model=HabitRead, status_code=status.HTTP_201_CREATED)
async def log_completion(habit_id: uuid.UUID, data: HabitLogCreate, ctrl: HabitCtrl):
    return await ctrl.log_completion(habit_id, data)
