"""Pydantic schemas for the Calendar module (camelCase JSON)."""
from __future__ import annotations

import uuid
from typing import Literal, Optional
from datetime import datetime

from app.schemas.task import CamelModel

CalendarEventKind = Literal["meeting", "study", "task", "personal", "deadline"]


class CalendarEventRead(CamelModel):
    id: str
    title: str
    kind: CalendarEventKind
    date: str  # YYYY-MM-DD
    start: str  # HH:MM
    end: Optional[str] = None
    taskId: Optional[uuid.UUID] = None
