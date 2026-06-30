"""Goal Service — business logic for goal management."""
from __future__ import annotations

import uuid
from typing import Optional, Sequence

from app.core.exceptions import NotFoundError
from app.models.productivity import Goal, GoalMilestone
from app.productivity.goal_engine import GoalEngine
from app.repositories.goal_repository import GoalRepository
from app.schemas.productivity import GoalCreate, GoalUpdate, MilestoneCreate


class GoalService:
    def __init__(self, repo: GoalRepository) -> None:
        self.repo = repo

    async def list_goals(self, *, status: Optional[str] = None) -> Sequence[Goal]:
        return await self.repo.list(status=status)

    async def get_goal(self, goal_id: uuid.UUID) -> Goal:
        goal = await self.repo.get(goal_id)
        if not goal:
            raise NotFoundError(f"Goal {goal_id} not found")
        return goal

    async def create_goal(self, data: GoalCreate) -> Goal:
        goal = Goal(
            title=data.title,
            description=data.description,
            category=data.category,
            icon=data.icon,
            color=data.color,
            tags=data.tags,
            priority=data.priority,
            target_value=data.target_value,
            target_date=data.target_date,
            related_tasks=data.related_tasks,
            related_habits=data.related_habits,
        )
        # Add initial milestones
        for i, ms in enumerate(data.milestones):
            milestone = GoalMilestone(
                title=ms.title,
                target_value=ms.target_value,
                position=ms.position or i,
            )
            goal.milestones.append(milestone)

        goal = await self.repo.create(goal)
        return goal

    async def update_goal(self, goal_id: uuid.UUID, data: GoalUpdate) -> Goal:
        goal = await self.get_goal(goal_id)
        update = data.model_dump(exclude_unset=True)  # use exclude_unset=True to support partial updates including None or empty lists
        for key, value in update.items():
            setattr(goal, key, value)
        GoalEngine.apply_progress(goal)
        return goal

    async def delete_goal(self, goal_id: uuid.UUID) -> None:
        goal = await self.get_goal(goal_id)
        await self.repo.delete(goal)

    async def add_milestone(self, goal_id: uuid.UUID, data: MilestoneCreate) -> Goal:
        goal = await self.get_goal(goal_id)
        milestone = GoalMilestone(
            title=data.title,
            target_value=data.target_value,
            position=data.position or len(goal.milestones),
        )
        goal.milestones.append(milestone)
        await self.repo.session.flush()
        await self.repo.session.refresh(goal)
        return goal

    async def complete_milestone(self, goal_id: uuid.UUID, milestone_id: uuid.UUID) -> Goal:
        goal = await self.get_goal(goal_id)
        milestone = await self.repo.get_milestone(milestone_id)
        if not milestone or milestone.goal_id != goal_id:
            raise NotFoundError(f"Milestone {milestone_id} not found for goal {goal_id}")
        GoalEngine.complete_milestone(milestone, goal)
        return goal
