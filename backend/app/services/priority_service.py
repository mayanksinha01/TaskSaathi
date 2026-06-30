"""Priority service coordinate calculations and updates."""
from __future__ import annotations

import uuid
from datetime import datetime, timezone, timedelta
from typing import Optional, Sequence

from app.models.task import Task
from app.repositories.calendar_repository import CalendarRepository
from app.repositories.task_repository import TaskRepository
from app.priority.risk_engine import DeadlineRiskEngine
from app.priority.priority_engine import PriorityEngine
from app.priority.momentum_engine import MomentumEngine
from app.priority.rescue_engine import RescueModeEngine
from app.priority.recommendation_engine import RecommendationEngine


class PriorityService:
    def __init__(
        self,
        task_repo: TaskRepository,
        calendar_repo: CalendarRepository,
    ) -> None:
        self.task_repo = task_repo
        self.calendar_repo = calendar_repo

    async def recalculate_all(self) -> None:
        """Run calculations on all tasks and flush updates to the DB."""
        now = datetime.now(timezone.utc)

        # 1. Fetch all tasks and calendar events
        # We query tasks using standard repository. (List with large page size or specific fetch)
        # To maintain Repository Pattern, we retrieve tasks. Let's do a large list fetch
        tasks_seq, _ = await self.task_repo.list(page_size=1000)
        tasks = list(tasks_seq)

        # Query calendar events from 14 days ago to 30 days in the future
        start_date = now - timedelta(days=14)
        end_date = now + timedelta(days=30)
        calendar_events = await self.calendar_repo.list(start_date=start_date, end_date=end_date)

        active_tasks = [t for t in tasks if t.status != "done"]

        # 2. Compute risk, probability, workload, priority score for each task
        for task in active_tasks:
            risk_score, completion_prob, workload_score = DeadlineRiskEngine.calculate_risk(
                task, active_tasks, calendar_events, now
            )
            priority_score = PriorityEngine.calculate_priority(task, risk_score, now)

            task.risk_score = risk_score
            task.estimated_completion_probability = completion_prob
            task.workload_score = workload_score
            task.ai_priority_score = priority_score
            task.last_priority_calculation = now

        # 3. Generate recommendations and reason strings
        recs = RecommendationEngine.generate_recommendations(tasks, now, limit=len(tasks))
        rec_reasons = {t.id: reason for t, reason in recs}
        
        for task in active_tasks:
            task.recommendation_reason = rec_reasons.get(task.id, "Standard priority backlog item.")

        # 4. Generate momentum / productivity scores and apply to tasks
        momentum_score, productivity_score, _ = MomentumEngine.calculate_momentum(tasks, now)
        for task in tasks:
            task.momentum_score = momentum_score

        await self.task_repo.session.flush()

    async def get_priorities(self) -> list[Task]:
        """Return active tasks sorted by priority score."""
        tasks_seq, _ = await self.task_repo.list(page_size=1000)
        active_tasks = [t for t in tasks_seq if t.status != "done"]
        active_tasks.sort(key=lambda t: t.ai_priority_score, reverse=True)
        return active_tasks

    async def get_risk_report(self) -> dict[str, list[Task]]:
        """Return tasks classified by risk level."""
        tasks_seq, _ = await self.task_repo.list(page_size=1000)
        active_tasks = [t for t in tasks_seq if t.status != "done"]
        
        high_risk = []
        medium_risk = []
        low_risk = []

        for t in active_tasks:
            if t.risk_score >= 70.0:
                high_risk.append(t)
            elif t.risk_score >= 30.0:
                medium_risk.append(t)
            else:
                low_risk.append(t)

        # Sort each list by score descending
        high_risk.sort(key=lambda x: x.risk_score, reverse=True)
        medium_risk.sort(key=lambda x: x.risk_score, reverse=True)
        low_risk.sort(key=lambda x: x.risk_score, reverse=True)

        return {
            "high": high_risk,
            "medium": medium_risk,
            "low": low_risk,
        }

    async def get_momentum_report(self) -> dict[str, float | int]:
        """Return current user momentum and productivity metrics."""
        tasks_seq, _ = await self.task_repo.list(page_size=1000)
        now = datetime.now(timezone.utc)
        
        momentum_score, productivity_score, streak = MomentumEngine.calculate_momentum(
            list(tasks_seq), now
        )

        return {
            "momentumScore": momentum_score,
            "productivityScore": productivity_score,
            "streak": streak,
        }

    async def get_recommendations_report(self) -> dict:
        """Return active AI recommendations, Rescue Mode status, and action recommendations."""
        now = datetime.now(timezone.utc)
        tasks_seq, _ = await self.task_repo.list(page_size=1000)
        tasks = list(tasks_seq)

        start_date = now - timedelta(days=1)
        end_date = now + timedelta(days=1)
        calendar_events = await self.calendar_repo.list(start_date=start_date, end_date=end_date)

        # Detect Rescue Mode
        rescue_active, rescue_actions = RescueModeEngine.detect_rescue_mode(tasks, calendar_events, now)

        # Generate focus recommendations
        top_recs = RecommendationEngine.generate_recommendations(tasks, now, limit=3)

        return {
            "rescueModeActive": rescue_active,
            "rescueActions": rescue_actions,
            "recommendations": [
                {
                    "taskId": str(t.id),
                    "taskTitle": t.title,
                    "reason": reason,
                    "priorityScore": t.ai_priority_score,
                    "riskScore": t.risk_score,
                }
                for t, reason in top_recs
            ]
        }
