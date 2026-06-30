"""Goal Controller — shapes HTTP requests into Goal service calls."""
from __future__ import annotations

import uuid
from typing import Optional

from app.schemas.productivity import GoalCreate, GoalRead, GoalUpdate, MilestoneCreate, MilestoneRead
from app.services.goal_service import GoalService


class GoalController:
    def __init__(self, service: GoalService) -> None:
        self.service = service

    async def list_goals(self, *, status: Optional[str] = None) -> list[GoalRead]:
        goals = await self.service.list_goals(status=status)
        return [GoalRead.model_validate(g) for g in goals]

    async def get_goal(self, goal_id: uuid.UUID) -> GoalRead:
        return GoalRead.model_validate(await self.service.get_goal(goal_id))

    async def create_goal(self, data: GoalCreate) -> GoalRead:
        return GoalRead.model_validate(await self.service.create_goal(data))

    async def update_goal(self, goal_id: uuid.UUID, data: GoalUpdate) -> GoalRead:
        return GoalRead.model_validate(await self.service.update_goal(goal_id, data))

    async def delete_goal(self, goal_id: uuid.UUID) -> None:
        await self.service.delete_goal(goal_id)

    async def add_milestone(self, goal_id: uuid.UUID, data: MilestoneCreate) -> GoalRead:
        return GoalRead.model_validate(await self.service.add_milestone(goal_id, data))

    async def complete_milestone(self, goal_id: uuid.UUID, milestone_id: uuid.UUID) -> GoalRead:
        return GoalRead.model_validate(await self.service.complete_milestone(goal_id, milestone_id))
