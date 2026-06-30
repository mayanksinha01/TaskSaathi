"""Profile Controller — shapes HTTP requests into Profile service calls (Phase 8)."""
from __future__ import annotations

import uuid
from typing import Optional

from app.schemas.profile import UserProfileRead, UserProfileUpdate, ProductivityStatsRead, RecentActivityRead
from app.services.profile_service import ProfileService


class ProfileController:
    def __init__(self, service: ProfileService) -> None:
        self.service = service

    async def get_profile(self, user_id: Optional[uuid.UUID] = None) -> UserProfileRead:
        return UserProfileRead.model_validate(await self.service.get_profile(user_id))

    async def update_profile(self, data: UserProfileUpdate, user_id: Optional[uuid.UUID] = None) -> UserProfileRead:
        return UserProfileRead.model_validate(await self.service.update_profile(data, user_id))

    async def get_productivity_stats(self, user_id: Optional[uuid.UUID] = None) -> ProductivityStatsRead:
        return await self.service.get_productivity_stats(user_id)

    async def get_recent_activity(self, user_id: Optional[uuid.UUID] = None) -> list[RecentActivityRead]:
        return await self.service.get_recent_activity(user_id)
