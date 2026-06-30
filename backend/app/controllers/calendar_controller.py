"""Calendar controller."""
from __future__ import annotations

from datetime import datetime, timezone, timedelta
from typing import Optional

from app.schemas.calendar import CalendarEventRead
from app.services.calendar_service import CalendarService


class CalendarController:
    def __init__(self, service: CalendarService) -> None:
        self.service = service

    async def list_events(
        self, start_date_str: Optional[str] = None, end_date_str: Optional[str] = None
    ) -> list[CalendarEventRead]:
        # Parse or default start/end dates
        if start_date_str:
            try:
                start_date = datetime.fromisoformat(start_date_str.replace("Z", "+00:00"))
            except ValueError:
                start_date = datetime.combine(datetime.fromisoformat(start_date_str).date(), datetime.min.time()).replace(tzinfo=timezone.utc)
        else:
            # Default to beginning of today
            now = datetime.now(timezone.utc)
            start_date = datetime.combine(now.date(), datetime.min.time()).replace(tzinfo=timezone.utc)

        if end_date_str:
            try:
                end_date = datetime.fromisoformat(end_date_str.replace("Z", "+00:00"))
            except ValueError:
                end_date = datetime.combine(datetime.fromisoformat(end_date_str).date(), datetime.max.time()).replace(tzinfo=timezone.utc)
        else:
            # Default to 7 days from start
            end_date = start_date + timedelta(days=7)

        return await self.service.get_events(start_date, end_date)
