"""Goals API router."""
from __future__ import annotations

import uuid
from typing import Annotated, Optional

from fastapi import APIRouter, Depends, Query, status

from app.api.deps import GoalCtrl
from app.schemas.productivity import GoalCreate, GoalRead, GoalUpdate, MilestoneCreate

router = APIRouter(prefix="/goals", tags=["Goals"])


@router.get("", response_model=list[GoalRead])
async def list_goals(
    ctrl: GoalCtrl,
    status: Optional[str] = Query(default=None),
):
    return await ctrl.list_goals(status=status)


@router.get("/{goal_id}", response_model=GoalRead)
async def get_goal(goal_id: uuid.UUID, ctrl: GoalCtrl):
    return await ctrl.get_goal(goal_id)


@router.post("", response_model=GoalRead, status_code=status.HTTP_201_CREATED)
async def create_goal(data: GoalCreate, ctrl: GoalCtrl):
    return await ctrl.create_goal(data)


@router.put("/{goal_id}", response_model=GoalRead)
async def update_goal(goal_id: uuid.UUID, data: GoalUpdate, ctrl: GoalCtrl):
    return await ctrl.update_goal(goal_id, data)


@router.delete("/{goal_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_goal(goal_id: uuid.UUID, ctrl: GoalCtrl):
    await ctrl.delete_goal(goal_id)


@router.post("/{goal_id}/milestones", response_model=GoalRead, status_code=status.HTTP_201_CREATED)
async def add_milestone(goal_id: uuid.UUID, data: MilestoneCreate, ctrl: GoalCtrl):
    return await ctrl.add_milestone(goal_id, data)


@router.post("/{goal_id}/milestones/{milestone_id}/complete", response_model=GoalRead)
async def complete_milestone(goal_id: uuid.UUID, milestone_id: uuid.UUID, ctrl: GoalCtrl):
    return await ctrl.complete_milestone(goal_id, milestone_id)
