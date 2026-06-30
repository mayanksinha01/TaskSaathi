"""Goal repository — data-access layer for goals and milestones."""
from __future__ import annotations

import uuid
from typing import Optional, Sequence

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.productivity import Goal, GoalMilestone


class GoalRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def create(self, goal: Goal) -> Goal:
        self.session.add(goal)
        await self.session.flush()
        await self.session.refresh(goal)
        return goal

    async def get(self, goal_id: uuid.UUID) -> Optional[Goal]:
        return await self.session.get(Goal, goal_id)

    async def list(self, *, status: Optional[str] = None) -> Sequence[Goal]:
        stmt = select(Goal).order_by(Goal.created_at.desc())
        if status:
            stmt = stmt.where(Goal.status == status)
        result = await self.session.execute(stmt)
        return result.scalars().unique().all()

    async def delete(self, goal: Goal) -> None:
        await self.session.delete(goal)
        await self.session.flush()

    async def get_milestone(self, milestone_id: uuid.UUID) -> Optional[GoalMilestone]:
        return await self.session.get(GoalMilestone, milestone_id)

    async def add_milestone(self, milestone: GoalMilestone) -> GoalMilestone:
        self.session.add(milestone)
        await self.session.flush()
        await self.session.refresh(milestone)
        return milestone
