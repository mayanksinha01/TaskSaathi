"""Calendar endpoints (mounted under ``/api/calendar``)."""
from __future__ import annotations

from typing import Optional
from fastapi import APIRouter, Query

from app.api.deps import CalendarCtrl
from app.schemas.calendar import CalendarEventRead

router = APIRouter(prefix="/calendar", tags=["calendar"])


@router.get("/events", response_model=list[CalendarEventRead], summary="List calendar events and task blocks")
async def list_events(
    controller: CalendarCtrl,
    start_date: Optional[str] = Query(None, alias="startDate"),
    end_date: Optional[str] = Query(None, alias="endDate"),
) -> list[CalendarEventRead]:
    return await controller.list_events(start_date, end_date)
