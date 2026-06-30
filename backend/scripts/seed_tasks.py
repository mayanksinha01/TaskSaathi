"""Seed the database with demo tasks and calendar events.

Usage (from the backend/ directory, with the DB migrated):
    python -m scripts.seed_tasks
"""
from __future__ import annotations

import asyncio
from datetime import datetime, timedelta, timezone, time

from app.database import AsyncSessionLocal
from app.repositories.task_repository import TaskRepository
from app.repositories.calendar_repository import CalendarRepository
from app.models.calendar_event import CalendarEvent
from app.schemas.task import SubtaskCreate, TaskCreate
from app.services.task_service import TaskService


def _in(hours: int) -> datetime:
    return datetime.now(timezone.utc) + timedelta(hours=hours)


now_dt = datetime.now(timezone.utc)
monday_dt = now_dt - timedelta(days=now_dt.weekday())


def _week_day_time(day_offset: int, hour: int, minute: int) -> datetime:
    """Return a datetime for a specific day of this week (0=Mon, 6=Sun) and time."""
    d = monday_dt + timedelta(days=day_offset)
    return datetime.combine(d.date(), time(hour, minute)).replace(tzinfo=timezone.utc)


DEMO_TASKS = [
    TaskCreate(
        title="Finish DBMS assignment (ER diagrams)",
        description="Complete the entity-relationship diagrams and normalization section.",
        status="in_progress",
        priority="high",
        category="Coursework",
        tags=["university", "database"],
        due_date=_in(6),
        estimated_duration=180,
        focus_level="high",
        subtasks=[
            SubtaskCreate(title="Draw ER diagram", is_completed=True, position=0),
            SubtaskCreate(title="Normalize to 3NF", is_completed=False, position=1),
            SubtaskCreate(title="Write summary", is_completed=False, position=2),
        ],
    ),
    TaskCreate(
        title="Interview preparation — system design",
        priority="urgent",
        category="Career",
        tags=["interview", "system-design"],
        due_date=_in(30),
        estimated_duration=120,
        energy_requirement="high",
        focus_level="high",
    ),
    TaskCreate(
        title="Draft slides for hackathon demo",
        priority="high",
        category="Project",
        tags=["hackathon"],
        due_date=_in(54),
        estimated_duration=90,
    ),
    TaskCreate(
        title="Read 20 pages of Designing Data-Intensive Apps",
        priority="low",
        category="Learning",
        tags=["reading"],
        estimated_duration=40,
        energy_requirement="low",
    ),
    TaskCreate(
        title="Review pull requests for capstone repo",
        status="done",
        priority="medium",
        category="Project",
        tags=["code-review"],
        estimated_duration=45,
    ),
]


DEMO_CALENDAR_EVENTS = [
    {
        "title": "Standup",
        "kind": "meeting",
        "start_time": _week_day_time(0, 9, 30),
        "end_time": _week_day_time(0, 10, 0),
    },
    {
        "title": "Study: System Design",
        "kind": "study",
        "start_time": _week_day_time(0, 15, 0),
        "end_time": _week_day_time(0, 17, 0),
    },
    {
        "title": "Mock Interview",
        "kind": "meeting",
        "start_time": _week_day_time(1, 11, 0),
        "end_time": _week_day_time(1, 12, 0),
    },
    {
        "title": "Team Sync",
        "kind": "meeting",
        "start_time": _week_day_time(2, 14, 0),
        "end_time": _week_day_time(2, 14, 30),
    },
    {
        "title": "Study: Algorithms",
        "kind": "study",
        "start_time": _week_day_time(3, 16, 0),
        "end_time": _week_day_time(3, 18, 0),
    },
    {
        "title": "Capstone Review",
        "kind": "meeting",
        "start_time": _week_day_time(4, 13, 0),
        "end_time": _week_day_time(4, 14, 0),
    },
    {
        "title": "Gym",
        "kind": "personal",
        "start_time": _week_day_time(4, 18, 0),
        "end_time": _week_day_time(4, 19, 0),
    },
]


async def main() -> None:
    async with AsyncSessionLocal() as session:
        # Seed tasks
        task_service = TaskService(TaskRepository(session))
        for payload in DEMO_TASKS:
            await task_service.create_task(payload)
        
        # Seed calendar events
        calendar_repo = CalendarRepository(session)
        for evt_data in DEMO_CALENDAR_EVENTS:
            event = CalendarEvent(**evt_data)
            await calendar_repo.create(event)

        await session.commit()
    print(f"Seeded {len(DEMO_TASKS)} demo tasks and {len(DEMO_CALENDAR_EVENTS)} calendar events.")


if __name__ == "__main__":
    asyncio.run(main())
