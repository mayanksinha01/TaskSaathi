"""Suggestion engine.

Produces proactive, context-aware suggestions surfaced in the assistant UI.
Each suggestion can carry an ``action_type`` so the UI can turn it into an
action card on click.
"""
from __future__ import annotations

from app.schemas.ai import ContextSnapshot, SuggestionCard


class SuggestionEngine:
    """Generates proactive suggestions from the context snapshot."""

    def generate(self, context: ContextSnapshot) -> list[SuggestionCard]:
        suggestions: list[SuggestionCard] = []

        deadline_count = len(context.upcoming_deadlines)
        if deadline_count:
            suggestions.append(
                SuggestionCard(
                    id="sg_deadlines",
                    type="deadline",
                    title="Deadlines ahead",
                    message=f"You have {deadline_count} deadline(s) this week. Want me to plan them?",
                    action_type="weekly_planning",
                )
            )

        if context.tasks_overdue:
            suggestions.append(
                SuggestionCard(
                    id="sg_overdue",
                    type="risk",
                    title="Overdue work",
                    message="You haven't worked on AI Assignment in 4 days. Reschedule it tonight?",
                    action_type="reschedule_overdue",
                )
            )

        suggestions.append(
            SuggestionCard(
                id="sg_breakdown",
                type="tip",
                title="Break it down",
                message="This task looks large — it should be broken into subtasks.",
                action_type="break_down_task",
            )
        )

        suggestions.append(
            SuggestionCard(
                id="sg_focus",
                type="insight",
                title="Your focus window",
                message=f"You are most productive between {context.focus_window}.",
                action_type="productivity_insights",
            )
        )

        # Intelligence-driven action suggestions (Phase 7)
        suggestions.append(
            SuggestionCard(
                id="sg_import_assignment",
                type="tip",
                title="Import assignment",
                message="Import parsed assignment directly into your planner.",
                action_type="import_assignment",
            )
        )
        suggestions.append(
            SuggestionCard(
                id="sg_create_planner",
                type="insight",
                title="Create planner",
                message="Let me rebuild a planner schedule based on deadlines.",
                action_type="create_planner",
            )
        )
        suggestions.append(
            SuggestionCard(
                id="sg_split_assignment",
                type="tip",
                title="Split assignment",
                message="Split large assignments into multiple milestone tasks.",
                action_type="split_assignment",
            )
        )
        suggestions.append(
            SuggestionCard(
                id="sg_generate_subtasks",
                type="tip",
                title="Generate subtasks",
                message="Generate subtasks dynamically from extracted documents.",
                action_type="generate_subtasks",
            )
        )

        return suggestions
