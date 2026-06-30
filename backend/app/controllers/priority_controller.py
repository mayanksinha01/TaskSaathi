"""Priority controller."""
from __future__ import annotations

from typing import Any
from app.services.priority_service import PriorityService
from app.schemas.priorities import (
    TaskPriorityRead,
    RiskReportRead,
    MomentumReportRead,
    RecommendationsReportRead,
    FocusRecommendationRead,
)


class PriorityController:
    def __init__(self, service: PriorityService) -> None:
        self.service = service

    async def list_priorities(self) -> list[TaskPriorityRead]:
        tasks = await self.service.get_priorities()
        return [self._to_read(t) for t in tasks]

    async def get_risk_report(self) -> RiskReportRead:
        report = await self.service.get_risk_report()
        return RiskReportRead(
            high=[self._to_read(t) for t in report["high"]],
            medium=[self._to_read(t) for t in report["medium"]],
            low=[self._to_read(t) for t in report["low"]],
        )

    async def get_momentum_report(self) -> MomentumReportRead:
        data = await self.service.get_momentum_report()
        return MomentumReportRead(
            momentumScore=data["momentumScore"],
            productivityScore=data["productivityScore"],
            streak=data["streak"],
        )

    async def get_recommendations_report(self) -> RecommendationsReportRead:
        data = await self.service.get_recommendations_report()
        return RecommendationsReportRead(
            rescueModeActive=data["rescueModeActive"],
            rescueActions=data["rescueActions"],
            recommendations=[
                FocusRecommendationRead(
                    taskId=r["taskId"],
                    taskTitle=r["taskTitle"],
                    reason=r["reason"],
                    priorityScore=r["priorityScore"],
                    riskScore=r["riskScore"],
                )
                for r in data["recommendations"]
            ]
        )

    async def recalculate(self) -> dict[str, str]:
        await self.service.recalculate_all()
        return {"status": "success", "message": "Recalculated priority and deadline risk scores for all tasks."}

    def _to_read(self, task: Any) -> TaskPriorityRead:
        return TaskPriorityRead(
            id=task.id,
            title=task.title,
            priority=task.priority,
            status=task.status,
            progress=task.progress,
            dueDate=task.due_date,
            aiPriorityScore=task.ai_priority_score,
            riskScore=task.risk_score,
            momentumScore=task.momentum_score,
            estimatedCompletionProbability=task.estimated_completion_probability,
            workloadScore=task.workload_score,
            recommendationReason=task.recommendation_reason,
            lastPriorityCalculation=task.last_priority_calculation,
        )
