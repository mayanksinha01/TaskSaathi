"""Settings API router."""
from __future__ import annotations

from typing import Any, Optional
from fastapi import APIRouter, status, Query
from fastapi.responses import PlainTextResponse

from app.api.deps import SettingsCtrl
from app.schemas.profile import UserSettingsRead, UserSettingsUpdate

router = APIRouter(prefix="/settings", tags=["Settings"])


@router.get("", response_model=UserSettingsRead)
async def get_settings(ctrl: SettingsCtrl):
    return await ctrl.get_settings()


@router.put("", response_model=UserSettingsRead)
async def update_settings(data: UserSettingsUpdate, ctrl: SettingsCtrl):
    return await ctrl.update_settings(data)


@router.post("/reset", response_model=UserSettingsRead)
async def reset_settings(ctrl: SettingsCtrl):
    return await ctrl.reset_settings()


@router.post("/export")
async def export_data(
    ctrl: SettingsCtrl,
    format: Optional[str] = Query(default="json"),
):
    if format == "csv":
        csv_data = await ctrl.export_csv_data()
        return PlainTextResponse(
            content=csv_data,
            headers={
                "Content-Disposition": "attachment; filename=tasksaathi_tasks_export.csv",
                "Content-Type": "text/csv",
            }
        )
    return await ctrl.export_json_data()


@router.post("/import")
async def import_data(data: dict[str, Any], ctrl: SettingsCtrl):
    return await ctrl.import_json_data(data)


@router.post("/clear-completed")
async def clear_completed_tasks(ctrl: SettingsCtrl):
    return await ctrl.clear_completed_tasks()


@router.post("/clear-all")
async def clear_all_local_data(ctrl: SettingsCtrl):
    return await ctrl.clear_all_local_data()
