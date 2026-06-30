"""UserProfile repository — data-access layer for profile."""
from __future__ import annotations

import uuid
from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.profile import UserProfile


class ProfileRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def get_by_user_id(self, user_id: Optional[uuid.UUID] = None) -> Optional[UserProfile]:
        """Fetch profile for a user ID. If user_id is None, fetch the default profile."""
        stmt = select(UserProfile).where(UserProfile.user_id == user_id)
        result = await self.session.execute(stmt)
        return result.scalars().first()

    async def create(self, profile: UserProfile) -> UserProfile:
        self.session.add(profile)
        await self.session.flush()
        await self.session.refresh(profile)
        return profile

    async def get_or_create(self, user_id: Optional[uuid.UUID] = None) -> UserProfile:
        """Get the profile for user_id. If none exists, create a default one."""
        profile = await self.get_by_user_id(user_id)
        if not profile:
            profile = UserProfile(
                user_id=user_id,
                full_name="TaskSaathi User",
                email="user@tasksaathi.ai",
                username="tasksaathi_user",
                occupation="Developer",
                organization="TaskSaathi",
                bio="Productivity enthusiast using TaskSaathi to optimize my focus.",
                timezone="UTC",
                avatar_url="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80",
            )
            profile = await self.create(profile)
        return profile
