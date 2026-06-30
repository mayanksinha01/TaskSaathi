"""Context builder.

Prepares the AI context snapshot (tasks, goals, calendar, habits, upcoming
deadlines, momentum, recent productivity). Phase 4 returns mock context; the
same interface will later assemble real data from the repositories.
"""
from __future__ import annotations

from app.schemas.ai import ContextSnapshot, DeadlineItem


class ContextBuilder:
    """Builds the :class:`ContextSnapshot` passed to the AI provider."""

    async def build(self, user_id: str | None = None) -> ContextSnapshot:
        return ContextSnapshot(
            tasks_total=6,
            tasks_in_progress=2,
            tasks_overdue=1,
            upcoming_deadlines=[
                DeadlineItem(title="DBMS Assignment", due="Today, 11:59 PM"),
                DeadlineItem(title="Interview Prep", due="Tomorrow, 6:00 PM"),
                DeadlineItem(title="Hackathon Slides", due="Wed, 6:00 PM"),
            ],
            momentum_score=80,
            focus_window="8 PM – 11 PM",
            recent_productivity=[72, 81, 68, 90, 85, 60, 77],
            goals=["Ship capstone MVP", "Complete 5 mock interviews"],
            habits=["Morning review", "Deep work block", "Evening reflection"],
        )
