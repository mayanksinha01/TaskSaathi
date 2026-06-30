"""Pydantic schemas for the Priority Engine (camelCase JSON)."""
from __future__ import annotations

import uuid
from typing import Optional
from datetime import datetime
from app.schemas.task import CamelModel


class TaskPriorityRead(CamelModel):
    id: uuid.UUID
    title: str
    priority: str
    status: str
    progress: int
    dueDate: Optional[datetime] = None
    aiPriorityScore: float
    riskScore: float
    momentumScore: float
    estimatedCompletionProbability: float
    workloadScore: float
    recommendationReason: Optional[str] = None
    lastPriorityCalculation: Optional[datetime] = None


class RiskReportRead(CamelModel):
    high: list[TaskPriorityRead]
    medium: list[TaskPriorityRead]
    low: list[TaskPriorityRead]


class MomentumReportRead(CamelModel):
    momentumScore: float
    productivityScore: float
    streak: int


class FocusRecommendationRead(CamelModel):
    taskId: str
    taskTitle: str
    reason: str
    priorityScore: float
    riskScore: float


class RecommendationsReportRead(CamelModel):
    rescueModeActive: bool
    rescueActions: list[str]
    recommendations: list[FocusRecommendationRead]
