"""Profile API router."""
from __future__ import annotations

from fastapi import APIRouter, status

from app.api.deps import ProfileCtrl
from app.schemas.profile import UserProfileRead, UserProfileUpdate, ProductivityStatsRead, RecentActivityRead

router = APIRouter(prefix="/profile", tags=["Profile"])


@router.get("", response_model=UserProfileRead)
async def get_profile(ctrl: ProfileCtrl):
    return await ctrl.get_profile()


@router.put("", response_model=UserProfileRead)
async def update_profile(data: UserProfileUpdate, ctrl: ProfileCtrl):
    return await ctrl.update_profile(data)


@router.get("/stats", response_model=ProductivityStatsRead)
async def get_productivity_stats(ctrl: ProfileCtrl):
    return await ctrl.get_productivity_stats()


@router.get("/activity", response_model=list[RecentActivityRead])
async def get_recent_activity(ctrl: ProfileCtrl):
    return await ctrl.get_recent_activity()
