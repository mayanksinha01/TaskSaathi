"""Data-access layer for calendar events (Repository Pattern)."""
from __future__ import annotations

import uuid
from datetime import datetime
from typing import Optional, Sequence

from sqlalchemy import select, or_, and_
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.calendar_event import CalendarEvent


class CalendarRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def create(self, event: CalendarEvent) -> CalendarEvent:
        self.session.add(event)
        await self.session.flush()
        await self.session.refresh(event)
        return event

    async def get(self, event_id: uuid.UUID) -> Optional[CalendarEvent]:
        return await self.session.get(CalendarEvent, event_id)

    async def list(
        self,
        *,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None,
    ) -> Sequence[CalendarEvent]:
        stmt = select(CalendarEvent)
        if start_date and end_date:
            # Overlaps with the range [start_date, end_date]
            stmt = stmt.where(
                and_(
                    CalendarEvent.start_time <= end_date,
                    or_(
                        CalendarEvent.end_time.is_(None),
                        CalendarEvent.end_time >= start_date,
                    ),
                )
            )
        elif start_date:
            stmt = stmt.where(
                or_(
                    CalendarEvent.start_time >= start_date,
                    CalendarEvent.end_time >= start_date,
                )
            )
        elif end_date:
            stmt = stmt.where(CalendarEvent.start_time <= end_date)

        stmt = stmt.order_by(CalendarEvent.start_time.asc())
        result = await self.session.execute(stmt)
        return result.scalars().unique().all()

    async def delete(self, event: CalendarEvent) -> None:
        await self.session.delete(event)
        await self.session.flush()
