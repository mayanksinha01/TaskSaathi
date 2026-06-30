"""Aggregated API v1 router.

Feature routers (auth, tasks, calendar, chat, ...) are mounted here as they
are built in later phases. This router is mounted under ``settings.API_V1_PREFIX``
(default ``/api``). The health endpoint is mounted separately at the app root.
"""
from __future__ import annotations

from fastapi import APIRouter

from app.api.v1 import assistant, planner, tasks, calendar, priorities, intelligence, goals, habits, analytics, profile, settings

api_router = APIRouter()
api_router.include_router(tasks.router)
api_router.include_router(assistant.router)
api_router.include_router(planner.router)
api_router.include_router(calendar.router)
api_router.include_router(priorities.router)
api_router.include_router(intelligence.router)
api_router.include_router(goals.router)
api_router.include_router(habits.router)
api_router.include_router(analytics.router)
api_router.include_router(profile.router)
api_router.include_router(settings.router)

# Further feature routers (auth, ...) are added in later phases.
