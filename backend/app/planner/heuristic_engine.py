"""Deterministic heuristic planning engine.

Smart scheduling that ranks tasks by priority, deadline urgency, and the
AI priority score, then greedily fills the working window with focus blocks,
breaks, and a lunch break. Pure and side-effect free.
"""
from __future__ import annotations

from datetime import date, datetime, timedelta

from app.planner.engine import PlannerEngine, PlannerTask, PlannerEvent
from app.schemas.planner import (
    DaySchedule,
    DaySummary,
    ScheduleBlock,
    SubtaskSuggestion,
    WeekSchedule,
    WeekSummary,
    WorkingWindow,
    SchedulingConflict,
    PlannerRecommendation,
)

PRIORITY_WEIGHT = {"urgent": 1.0, "high": 0.75, "medium": 0.5, "low": 0.25}

MIN_BLOCK = 5
MAX_BLOCK = 180
BREAK_MINUTES = 10
LUNCH_MINUTES = 45
LUNCH_HOUR = 13
LONG_BLOCK_THRESHOLD = 50  # add a break after focus blocks this long


class HeuristicPlannerEngine(PlannerEngine):
    name = "heuristic"

    # ---- Scoring ----
    def _urgency(self, task: PlannerTask, ref: date) -> float:
        if not task.due_date:
            return 0.15
        days = (task.due_date.date() - ref).days
        if days < 0:
            return 1.0
        if days == 0:
            return 0.9
        if days <= 1:
            return 0.7
        if days <= 3:
            return 0.5
        if days <= 7:
            return 0.35
        return 0.2

    def _score(self, task: PlannerTask, ref: date) -> float:
        pw = PRIORITY_WEIGHT.get(task.priority, 0.5)
        ai = max(0.0, min(1.0, task.ai_priority_score))
        return 0.5 * pw + 0.4 * self._urgency(task, ref) + 0.1 * ai

    def _order(self, tasks: list[PlannerTask], ref: date) -> list[PlannerTask]:
        def key(t: PlannerTask) -> tuple[float, int]:
            due_ord = t.due_date.date().toordinal() if t.due_date else 10**7
            return (-self._score(t, ref), due_ord)

        return sorted(tasks, key=key)

    def _reason(self, task: PlannerTask, ref: date) -> str:
        parts: list[str] = []
        if task.due_date:
            days = (task.due_date.date() - ref).days
            if days < 0:
                parts.append("Overdue")
            elif days == 0:
                parts.append("Due today")
            elif days == 1:
                parts.append("Due tomorrow")
            else:
                parts.append(f"Due in {days}d")
        parts.append(f"{task.priority.capitalize()} priority")
        return " · ".join(parts)

    @staticmethod
    def _iso(date_key: str, minute_of_day: int) -> str:
        base = datetime.fromisoformat(f"{date_key}T00:00:00")
        return (base + timedelta(minutes=minute_of_day)).isoformat()

    # ---- Core placement ----
    def _place_day(
        self,
        date_key: str,
        ordered: list[PlannerTask],
        events: list[PlannerEvent],
        window: WorkingWindow,
        ref: date,
        all_tasks: list[PlannerTask],
    ) -> DaySchedule:
        start_min = window.start_hour * 60
        end_min = window.end_hour * 60
        lunch_min = LUNCH_HOUR * 60

        cursor = start_min
        lunch_added = False
        counter = 0
        blocks: list[ScheduleBlock] = []
        scheduled: list[str] = []
        unscheduled: list[str] = []
        focus_minutes = 0

        # Parse fixed events
        fixed_event_intervals = []
        for e in events:
            # Get start and end minutes relative to date_key
            s_m = e.start_time.hour * 60 + e.start_time.minute
            e_m = e.end_time.hour * 60 + e.end_time.minute if e.end_time else s_m + 30
            fixed_event_intervals.append((s_m, e_m, e))
            
            # Pre-add the event block
            block = ScheduleBlock(
                id=f"evt-{e.id}",
                title=e.title,
                start=self._iso(date_key, s_m),
                end=self._iso(date_key, e_m),
                duration_minutes=e_m - s_m,
                type=e.kind,
            )
            blocks.append(block)

        fixed_event_intervals.sort(key=lambda x: x[0])

        def add_block(title, dur, btype, task=None) -> None:
            nonlocal cursor, counter
            block = ScheduleBlock(
                id=f"{date_key}-{counter}",
                task_id=task.id if task else None,
                title=title,
                start=self._iso(date_key, cursor),
                end=self._iso(date_key, cursor + dur),
                duration_minutes=dur,
                type=btype,
                priority=task.priority if task else None,
                category=task.category if task else None,
                reason=self._reason(task, ref) if task else None,
            )
            blocks.append(block)
            cursor += dur
            counter += 1

        for index, task in enumerate(ordered):
            dur = min(max(task.estimated_duration or 30, MIN_BLOCK), MAX_BLOCK)

            placed = False
            while cursor + dur <= end_min:
                # Insert a lunch break once we reach lunch time.
                if not lunch_added and start_min <= lunch_min < end_min and cursor >= lunch_min:
                    if cursor + LUNCH_MINUTES <= end_min:
                        add_block("Lunch", LUNCH_MINUTES, "lunch")
                    lunch_added = True
                    continue

                # Check overlap with fixed events
                overlap_event = None
                for s_m, e_m, e in fixed_event_intervals:
                    if max(cursor, s_m) < min(cursor + dur, e_m):
                        overlap_event = (s_m, e_m, e)
                        break

                if overlap_event:
                    cursor = overlap_event[1]
                    continue

                # Fits!
                add_block(task.title, dur, "task", task)
                scheduled.append(task.id)
                focus_minutes += dur
                placed = True

                # Space out long focus blocks with a short break (if work remains).
                more_remaining = index < len(ordered) - 1
                if dur >= LONG_BLOCK_THRESHOLD and more_remaining and cursor + BREAK_MINUTES <= end_min:
                    break_overlap = False
                    for s_m, e_m, e in fixed_event_intervals:
                        if max(cursor, s_m) < min(cursor + BREAK_MINUTES, e_m):
                            break_overlap = True
                            break
                    if not break_overlap:
                        add_block("Break", BREAK_MINUTES, "break")
                break

            if not placed:
                unscheduled.append(task.id)

        blocks.sort(key=lambda b: b.start)

        available = max(1, end_min - start_min)
        overdue = sum(
            1 for t in ordered if t.due_date and t.due_date.date() < ref and t.status != "done"
        )
        summary = DaySummary(
            date=date_key,
            candidates=len(ordered),
            scheduled=len(scheduled),
            unscheduled=len(unscheduled),
            focus_minutes=focus_minutes,
            utilization=round(focus_minutes / available * 100, 1),
            overdue=overdue,
        )

        # ---- Conflict & Recommendation Detection ----
        conflicts: list[SchedulingConflict] = []
        recommendations: list[PlannerRecommendation] = []

        # 1. Overload
        util = round(focus_minutes / available * 100, 1)
        if util > 85.0:
            conflicts.append(
                SchedulingConflict(
                    id=f"{date_key}-conflict-overload",
                    type="overload",
                    title="High workload overload",
                    message=f"Schedule utilization is {util}%. Consider postponing some tasks.",
                    severity="high",
                )
            )
            recommendations.append(
                PlannerRecommendation(
                    id=f"{date_key}-rec-overload",
                    title="Shorten or Postpone Tasks",
                    message="Shorten focus blocks or postpone lower priority tasks to keep workload balanced.",
                    action_type="rebalance",
                )
            )

        # 2. Overdue and Missed Deadlines
        task_slots = {b.task_id: (b.start, b.end) for b in blocks if b.type == "task" and b.task_id}
        for task in all_tasks:
            # Only consider tasks relevant to this day (either scheduled for today or due today)
            task_ref_date = None
            if task.id in task_slots:
                task_ref_date = date.fromisoformat(task_slots[task.id][0][:10])
            elif task.due_date:
                task_ref_date = task.due_date.date()

            if task_ref_date != ref:
                continue

            if task.due_date and task.due_date.date() < ref and task.status != "done":
                conflicts.append(
                    SchedulingConflict(
                        id=f"conflict-overdue-{task.id}",
                        type="deadline_risk",
                        title="Task is overdue",
                        message=f"“{task.title}” was due on {task.due_date.date().isoformat()}.",
                        severity="high",
                        task_id=task.id,
                    )
                )
                recommendations.append(
                    PlannerRecommendation(
                        id=f"rec-overdue-{task.id}",
                        title="Reschedule overdue task",
                        message=f"Schedule “{task.title}” for today to avoid further delay.",
                        action_type="reschedule",
                        task_id=task.id,
                    )
                )
            elif task.due_date and task.id in task_slots:
                start_str, end_str = task_slots[task.id]
                end_dt = datetime.fromisoformat(end_str)
                task_due = task.due_date if task.due_date.tzinfo else task.due_date.replace(tzinfo=timezone.utc)
                if end_dt.tzinfo is None:
                    end_dt = end_dt.replace(tzinfo=timezone.utc)
                if end_dt > task_due:
                    conflicts.append(
                        SchedulingConflict(
                            id=f"conflict-miss-due-{task.id}",
                            type="deadline_risk",
                            title="Deadline risk detected",
                            message=f"“{task.title}” will complete after its due date.",
                            severity="medium",
                            task_id=task.id,
                        )
                    )
                    recommendations.append(
                        PlannerRecommendation(
                            id=f"rec-miss-due-{task.id}",
                            title="Prioritize this task",
                            message=f"Postpone other tasks to prioritize “{task.title}” before it is due.",
                            action_type="reschedule",
                            task_id=task.id,
                        )
                    )

        # 3. Overlaps (checked against active_tasks/calendar events of today)
        active_tasks = [t for t in all_tasks if t.status != "done" and t.due_date is not None and t.due_date.date() == ref]
        for i, t1 in enumerate(active_tasks):
            t1_start = t1.due_date if t1.due_date.tzinfo else t1.due_date.replace(tzinfo=timezone.utc)
            t1_end = t1_start + timedelta(minutes=t1.estimated_duration or 30)

            # Task-to-task overlap
            for j in range(i + 1, len(active_tasks)):
                t2 = active_tasks[j]
                t2_start = t2.due_date if t2.due_date.tzinfo else t2.due_date.replace(tzinfo=timezone.utc)
                t2_end = t2_start + timedelta(minutes=t2.estimated_duration or 30)

                if max(t1_start, t2_start) < min(t1_end, t2_end):
                    conflicts.append(
                        SchedulingConflict(
                            id=f"conflict-overlap-{t1.id}-{t2.id}",
                            type="overlap",
                            title="Scheduling conflict",
                            message=f"“{t1.title}” overlaps with “{t2.title}”.",
                            severity="medium",
                            task_id=t1.id,
                        )
                    )
                    rec_time = t1_end.strftime("%H:%M")
                    recommendations.append(
                        PlannerRecommendation(
                            id=f"rec-overlap-{t1.id}-{t2.id}",
                            title="Resolve overlap conflict",
                            message=f"Move “{t2.title}” to start after “{t1.title}” at {rec_time}.",
                            action_type="reschedule",
                            task_id=t2.id,
                            alternative_slots=[t1_end.isoformat()],
                        )
                    )

            # Task-to-event overlap
            for s_m, e_m, e in fixed_event_intervals:
                e_start = e.start_time if e.start_time.tzinfo else e.start_time.replace(tzinfo=timezone.utc)
                e_end = e.end_time if e.end_time.tzinfo else e.end_time.replace(tzinfo=timezone.utc) if e.end_time else e_start + timedelta(minutes=30)

                if max(t1_start, e_start) < min(t1_end, e_end):
                    conflicts.append(
                        SchedulingConflict(
                            id=f"conflict-event-overlap-{t1.id}-{e.id}",
                            type="overlap",
                            title="Overlap with event",
                            message=f"“{t1.title}” overlaps with calendar event “{e.title}”.",
                            severity="medium",
                            task_id=t1.id,
                        )
                    )
                    rec_time = e_end.strftime("%H:%M")
                    recommendations.append(
                        PlannerRecommendation(
                            id=f"rec-event-overlap-{t1.id}-{e.id}",
                            title="Avoid event conflict",
                            message=f"Postpone “{t1.title}” to start after “{e.title}” at {rec_time}.",
                            action_type="reschedule",
                            task_id=t1.id,
                            alternative_slots=[e_end.isoformat()],
                        )
                    )

        # 4. Unscheduled High Priority (if ref is today)
        if ref == date.today():
            for task in all_tasks:
                if task.status != "done" and task.priority in ("high", "urgent") and task.due_date is None and task.suggested_start_time is None:
                    conflicts.append(
                        SchedulingConflict(
                            id=f"conflict-unsched-{task.id}",
                            type="unscheduled",
                            title="Unscheduled high priority work",
                            message=f"“{task.title}” is in your backlog but has no scheduled time.",
                            severity="medium",
                            task_id=task.id,
                        )
                    )
                    recommendations.append(
                        PlannerRecommendation(
                            id=f"rec-unsched-{task.id}",
                            title="Schedule from backlog",
                            message=f"Block out time for “{task.title}” on your planner today.",
                            action_type="reschedule",
                            task_id=task.id,
                        )
                    )

        return DaySchedule(
            date=date_key,
            blocks=blocks,
            unscheduled_task_ids=unscheduled,
            summary=summary,
            conflicts=conflicts,
            recommendations=recommendations,
        )

    # ---- Public API ----
    def generate_daily(
        self,
        tasks: list[PlannerTask],
        events: list[PlannerEvent],
        date_key: str,
        window: WorkingWindow,
    ) -> DaySchedule:
        ref = date.fromisoformat(date_key)
        # Filter calendar events of this specific day
        day_events = [e for e in events if e.start_time.date() == ref]
        return self._place_day(date_key, self._order(tasks, ref), day_events, window, ref, tasks)

    def generate_weekly(
        self,
        tasks: list[PlannerTask],
        events: list[PlannerEvent],
        week_start_key: str,
        window: WorkingWindow,
    ) -> WeekSchedule:
        start = date.fromisoformat(week_start_key)
        day_keys = [(start + timedelta(days=i)).isoformat() for i in range(7)]
        window_minutes = (window.end_hour - window.start_hour) * 60

        capacity = {k: window_minutes for k in day_keys}
        assigned: dict[str, list[PlannerTask]] = {k: [] for k in day_keys}
        unscheduled_ids: set[str] = set()

        # Group calendar events by day key
        events_by_day = {k: [] for k in day_keys}
        for e in events:
            ekey = e.start_time.date().isoformat()
            if ekey in events_by_day:
                events_by_day[ekey].append(e)

        for task in self._order(tasks, start):
            dur = min(max(task.estimated_duration or 30, MIN_BLOCK), MAX_BLOCK)
            cost = dur + (BREAK_MINUTES if dur >= LONG_BLOCK_THRESHOLD else 0)

            preferred: str | None = None
            if task.due_date:
                due_key = task.due_date.date().isoformat()
                if due_key in assigned:
                    preferred = due_key
                elif task.due_date.date() < start:
                    preferred = day_keys[0]

            target_day: str | None = None
            if preferred and capacity[preferred] >= cost:
                target_day = preferred
            else:
                for k in day_keys:
                    if capacity[k] >= cost:
                        target_day = k
                        break

            if target_day is None:
                unscheduled_ids.add(task.id)
            else:
                assigned[target_day].append(task)
                capacity[target_day] -= cost

        days: list[DaySchedule] = []
        for k in day_keys:
            ref = date.fromisoformat(k)
            day = self._place_day(
                k,
                self._order(assigned[k], ref),
                events_by_day[k],
                window,
                ref,
                tasks,
            )
            days.append(day)
            unscheduled_ids.update(day.unscheduled_task_ids)

        scheduled = sum(d.summary.scheduled for d in days)
        focus = sum(d.summary.focus_minutes for d in days)
        summary = WeekSummary(
            scheduled=scheduled, unscheduled=len(unscheduled_ids), focus_minutes=focus
        )

        # Aggregate weekly conflicts and recommendations
        weekly_conflicts = []
        weekly_recs = []
        for d in days:
            weekly_conflicts.extend(d.conflicts)
            weekly_recs.extend(d.recommendations)

        return WeekSchedule(
            week_start=week_start_key,
            days=days,
            summary=summary,
            conflicts=weekly_conflicts,
            recommendations=weekly_recs,
        )

    def breakdown(
        self, title: str, description: str | None, estimated_duration: int | None
    ) -> list[SubtaskSuggestion]:
        total = estimated_duration or 60
        tl = (title or "").lower()

        if any(k in tl for k in ("assignment", "essay", "report", "paper", "write", "draft", "thesis")):
            steps = [
                ("Research and gather sources", 0.25),
                ("Outline the structure", 0.15),
                ("Write the first draft", 0.35),
                ("Revise and edit", 0.15),
                ("Finalize and submit", 0.10),
            ]
        elif any(k in tl for k in ("code", "implement", "build", "feature", "bug", "develop", "api", "refactor")):
            steps = [
                ("Clarify requirements", 0.15),
                ("Design the approach", 0.15),
                ("Implement core logic", 0.40),
                ("Write tests", 0.18),
                ("Review and polish", 0.12),
            ]
        elif any(k in tl for k in ("study", "revise", "exam", "prepare", "interview", "learn", "practice")):
            steps = [
                ("Review key concepts", 0.30),
                ("Practice problems", 0.40),
                ("Summarize notes", 0.15),
                ("Self-test", 0.15),
            ]
        else:
            steps = [
                ("Plan and outline", 0.20),
                ("Do the main work", 0.50),
                ("Review", 0.20),
                ("Wrap up", 0.10),
            ]

        return [
            SubtaskSuggestion(
                title=label,
                estimated_minutes=max(MIN_BLOCK, round(total * weight / 5) * 5),
                order=i,
            )
            for i, (label, weight) in enumerate(steps)
        ]
