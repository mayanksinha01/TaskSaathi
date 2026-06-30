"""Deterministic mock AI provider.

Generates intelligent-looking responses and structured action cards from the
context snapshot so the full assistant experience works without any external
API. Keyword routing maps the user's intent to the right action card.
"""
from __future__ import annotations

from app.ai.provider import AIProvider, ChatTurn, ProviderResult
from app.schemas.ai import ActionCard, ActionItem, ActionType, ContextSnapshot


class MockAIProvider(AIProvider):
    name = "mock"

    # ---- Action card builders ----
    def _prioritize_today(self, ctx: ContextSnapshot) -> ActionCard:
        return ActionCard(
            type="prioritize_today",
            title="Today's priority order",
            description=f"Ranked by deadline and impact across {ctx.tasks_total} tasks.",
            items=[
                ActionItem(label="1. Finish DBMS assignment", detail="Due today · high impact", meta="~1h left"),
                ActionItem(label="2. Interview prep — system design", detail="Urgent · tomorrow", meta="2h"),
                ActionItem(label="3. Draft hackathon slides", detail="High priority", meta="1h 30m"),
            ],
            cta="Apply this plan",
        )

    def _study_schedule(self, ctx: ContextSnapshot) -> ActionCard:
        return ActionCard(
            type="study_schedule",
            title="Study schedule",
            description=f"Built around your focus window ({ctx.focus_window}).",
            items=[
                ActionItem(label="4:00 – 5:30 PM", detail="System design fundamentals", meta="Deep focus"),
                ActionItem(label="8:00 – 9:00 PM", detail="DBMS revision", meta="Peak energy"),
                ActionItem(label="9:15 – 10:00 PM", detail="Practice problems", meta="Active recall"),
            ],
            cta="Add to calendar",
        )

    def _break_down_task(self, ctx: ContextSnapshot, prompt: str | None = None) -> ActionCard:
        target = prompt or "the task"
        return ActionCard(
            type="break_down_task",
            title="Suggested subtasks",
            description=f"A breakdown of {target} into focused steps.",
            items=[
                ActionItem(label="Outline requirements", meta="15m"),
                ActionItem(label="Draft the core solution", meta="45m"),
                ActionItem(label="Review & test edge cases", meta="30m"),
                ActionItem(label="Polish and submit", meta="20m"),
            ],
            cta="Create subtasks",
        )

    def _reschedule_overdue(self, ctx: ContextSnapshot) -> ActionCard:
        return ActionCard(
            type="reschedule_overdue",
            title="Rescue plan for overdue work",
            description=f"You have {ctx.tasks_overdue} overdue item(s). Here's how to recover.",
            items=[
                ActionItem(label="Move 'AI Assignment' to tonight", detail="8:00 PM block", meta="High risk"),
                ActionItem(label="Shorten reading sprint", detail="40m → 20m", meta="Low impact"),
                ActionItem(label="Protect a 60m focus block", detail="No meetings", meta="Recommended"),
            ],
            cta="Reschedule now",
        )

    def _weekly_planning(self, ctx: ContextSnapshot) -> ActionCard:
        deadlines = ctx.upcoming_deadlines[:3]
        items = [ActionItem(label=d.title, detail=d.due) for d in deadlines] or [
            ActionItem(label="No deadlines this week", detail="Great time to get ahead"),
        ]
        return ActionCard(
            type="weekly_planning",
            title="This week's plan",
            description="Balanced across deadlines, study, and recovery.",
            items=items,
            cta="Plan my week",
        )

    def _productivity_insights(self, ctx: ContextSnapshot) -> ActionCard:
        return ActionCard(
            type="productivity_insights",
            title="Productivity insights",
            description=f"Momentum is at {ctx.momentum_score}. Here's what stands out.",
            items=[
                ActionItem(label=f"Peak focus: {ctx.focus_window}", detail="Schedule deep work here"),
                ActionItem(label="Best day: Thursday", detail="90% completion rate"),
                ActionItem(label="Watch-out: Saturday dips", detail="Plan lighter tasks"),
            ],
            cta="See full analytics",
        )

    def _goal_recommendations(self, ctx: ContextSnapshot) -> ActionCard:
        return ActionCard(
            type="goal_recommendations",
            title="Goal recommendations",
            description="Based on your recent activity and momentum.",
            items=[
                ActionItem(label="Ship the capstone MVP", detail="2 weeks", meta="On track"),
                ActionItem(label="Complete 5 mock interviews", detail="This month", meta="2/5 done"),
                ActionItem(label="Read 3 system-design chapters", detail="Weekly", meta="New"),
            ],
            cta="Track these goals",
        )

    def _import_assignment(self, ctx: ContextSnapshot) -> ActionCard:
        return ActionCard(
            type="import_assignment",
            title="Import assignment",
            description="Detected a parsed assignment. Ready to import directly into the planner.",
            items=[
                ActionItem(label="Math 101 Homework", detail="Calculus basics", meta="High priority"),
            ],
            cta="Import to Planner",
        )

    def _create_planner(self, ctx: ContextSnapshot) -> ActionCard:
        return ActionCard(
            type="create_planner",
            title="Rebuild planner schedule",
            description="Optimal schedule generated based on outstanding deadlines and habits.",
            items=[
                ActionItem(label="Math Assignment block", detail="Tomorrow at 3:00 PM", meta="90m"),
                ActionItem(label="Lit Essay review block", detail="Friday at 4:30 PM", meta="120m"),
            ],
            cta="Rebuild Schedule",
        )

    def _split_assignment(self, ctx: ContextSnapshot) -> ActionCard:
        return ActionCard(
            type="split_assignment",
            title="Milestones to create",
            description="Split assignment into bite-sized milestones.",
            items=[
                ActionItem(label="Milestone 1: Outline draft", detail="Due in 2 days", meta="30m"),
                ActionItem(label="Milestone 2: Write section 1 & 2", detail="Due in 4 days", meta="60m"),
                ActionItem(label="Milestone 3: Final edit & check", detail="Due in 6 days", meta="30m"),
            ],
            cta="Create Milestones",
        )

    def _generate_subtasks(self, ctx: ContextSnapshot) -> ActionCard:
        return ActionCard(
            type="generate_subtasks",
            title="Subtasks to generate",
            description="AI-generated checklist steps based on parsed syllabus file.",
            items=[
                ActionItem(label="Read syllabus chapters 1-3", meta="15m"),
                ActionItem(label="Complete lecture homework sheet 1", meta="45m"),
                ActionItem(label="Submit scan to portal", meta="10m"),
            ],
            cta="Insert Subtasks",
        )

    def build_action(
        self, action_type: ActionType, context: ContextSnapshot, prompt: str | None = None
    ) -> ActionCard:
        builders = {
            "prioritize_today": lambda: self._prioritize_today(context),
            "study_schedule": lambda: self._study_schedule(context),
            "break_down_task": lambda: self._break_down_task(context, prompt),
            "reschedule_overdue": lambda: self._reschedule_overdue(context),
            "weekly_planning": lambda: self._weekly_planning(context),
            "productivity_insights": lambda: self._productivity_insights(context),
            "goal_recommendations": lambda: self._goal_recommendations(context),
            "import_assignment": lambda: self._import_assignment(context),
            "create_planner": lambda: self._create_planner(context),
            "split_assignment": lambda: self._split_assignment(context),
            "generate_subtasks": lambda: self._generate_subtasks(context),
        }
        return builders[action_type]()

    # ---- Chat completion ----
    async def complete(
        self, message: str, context: ContextSnapshot, history: list[ChatTurn]
    ) -> ProviderResult:
        text = message.lower()

        def reply(body: str, action: ActionType | None, followups: list[str]) -> ProviderResult:
            actions = [self.build_action(action, context, message)] if action else []
            return ProviderResult(text=body, actions=actions, followups=followups)

        if "import" in text or "upload" in text or "ocr" in text:
            return reply(
                "I detected a recently parsed document/syllabus. Here is the **import card** to add it directly to your planner.",
                "import_assignment",
                ["Create planner schedule", "Generate subtasks"],
            )
        if "create planner" in text or "rebuild" in text or "planner" in text:
            return reply(
                "Here is an optimal **planner schedule** I generated for you based on your upcoming deadlines and habits.",
                "create_planner",
                ["Split assignment", "Show productivity insights"],
            )
        if "split" in text or "milestone" in text:
            return reply(
                "I can split large assignments into smaller milestones. Here are the **suggested milestones** to track.",
                "split_assignment",
                ["Import assignment", "Prioritize today's work"],
            )
        if "generate subtask" in text or "subtask" in text or "checklist" in text:
            return reply(
                "Here are the **suggested subtask steps** I generated from your parsed files to help you stay organized.",
                "generate_subtasks",
                ["Prioritize today's work", "Create a study schedule"],
            )

        if "priorit" in text:
            return reply(
                "Here's how I'd **prioritize today**. Your DBMS assignment is due tonight with "
                "only an hour of work left — it goes first. I've ordered the rest by deadline and impact.",
                "prioritize_today",
                ["Reschedule overdue work", "Plan my week"],
            )
        if "study" in text or ("schedule" in text and "resched" not in text):
            return reply(
                f"I built a **study schedule** around your peak focus window ({context.focus_window}). "
                "Short, high-intensity blocks with breaks keep retention high.",
                "study_schedule",
                ["Break this into subtasks", "Show productivity insights"],
            )
        if "break" in text and ("down" in text or "task" in text or "subtask" in text):
            return reply(
                "Good call — large tasks stall when they aren't broken down. Here's a **step-by-step "
                "breakdown** you can turn into subtasks in one click.",
                "break_down_task",
                ["Prioritize today's work", "Create a study schedule"],
            )
        if "resched" in text or "overdue" in text:
            return reply(
                f"You have **{context.tasks_overdue} overdue** item(s). Here's a rescue plan that "
                "raises your completion probability without overloading tonight.",
                "reschedule_overdue",
                ["Prioritize today's work", "Plan my week"],
            )
        if "week" in text and "plan" in text:
            return reply(
                "Here's a **weekly plan** balanced across your deadlines, study, and recovery time.",
                "weekly_planning",
                ["Prioritize today's work", "Goal recommendations"],
            )
        if "insight" in text or "productiv" in text or "momentum" in text:
            return reply(
                f"Your momentum is **{context.momentum_score}/100** and trending up. A few patterns "
                f"stand out — most notably you do your best work between {context.focus_window}.",
                "productivity_insights",
                ["Create a study schedule", "Plan my week"],
            )
        if "goal" in text:
            return reply(
                "Based on your recent work, here are a few **goals** worth committing to this cycle.",
                "goal_recommendations",
                ["Plan my week", "Prioritize today's work"],
            )

        # Default: proactive, context-aware summary.
        deadline_count = len(context.upcoming_deadlines)
        return ProviderResult(
            text=(
                f"I've reviewed your day. You have **{context.tasks_in_progress} task(s) in progress**, "
                f"**{deadline_count} deadline(s)** coming up, and your momentum is **{context.momentum_score}/100**. "
                "Tell me what you'd like to tackle — I can prioritize today, build a study schedule, "
                "break down a task, or plan your week."
            ),
            actions=[],
            followups=[
                "Prioritize today's work",
                "Create a study schedule",
                "Plan my week",
                "Show productivity insights",
            ],
        )
