"""Settings Controller — shapes HTTP requests into Settings service calls (Phase 8)."""
from __future__ import annotations

import uuid
from typing import Optional, Any

from app.schemas.profile import UserSettingsRead, UserSettingsUpdate
from app.services.settings_service import SettingsService


class SettingsController:
    def __init__(self, service: SettingsService) -> None:
        self.service = service

    async def get_settings(self, user_id: Optional[uuid.UUID] = None) -> UserSettingsRead:
        return UserSettingsRead.model_validate(await self.service.get_settings(user_id))

    async def update_settings(self, data: UserSettingsUpdate, user_id: Optional[uuid.UUID] = None) -> UserSettingsRead:
        return UserSettingsRead.model_validate(await self.service.update_settings(data, user_id))

    async def reset_settings(self, user_id: Optional[uuid.UUID] = None) -> UserSettingsRead:
        return UserSettingsRead.model_validate(await self.service.reset_settings(user_id))

    async def export_json_data(self, user_id: Optional[uuid.UUID] = None) -> dict[str, Any]:
        return await self.service.export_json_data(user_id)

    async def export_csv_data(self, user_id: Optional[uuid.UUID] = None) -> str:
        return await self.service.export_csv_data(user_id)

    async def import_json_data(self, data: dict[str, Any], user_id: Optional[uuid.UUID] = None) -> dict[str, str]:
        await self.service.import_json_data(data, user_id)
        return {"status": "ok", "message": "Data imported successfully"}

    async def clear_completed_tasks(self) -> dict[str, str]:
        await self.service.clear_completed_tasks()
        return {"status": "ok", "message": "Completed tasks cleared"}

    async def clear_all_local_data(self) -> dict[str, str]:
        await self.service.clear_all_local_data()
        return {"status": "ok", "message": "All local data deleted"}
