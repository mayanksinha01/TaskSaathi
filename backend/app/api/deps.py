"""Shared FastAPI dependencies (Dependency Injection entrypoints).

Controllers depend on these callables rather than constructing
infrastructure directly. This keeps the request layer thin and makes
services/repositories trivially testable in later phases.
"""
from __future__ import annotations

from collections.abc import AsyncGenerator
from typing import Annotated

from fastapi import Depends
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession

from app.ai.context_builder import ContextBuilder
from app.ai.mock_provider import MockAIProvider
from app.ai.provider import AIProvider
from app.ai.suggestion_engine import SuggestionEngine
from app.controllers.ai_controller import AIController
from app.controllers.planner_controller import PlannerController
from app.controllers.task_controller import TaskController
from app.controllers.calendar_controller import CalendarController
from app.controllers.priority_controller import PriorityController
from app.controllers.goal_controller import GoalController
from app.controllers.habit_controller import HabitController
from app.controllers.analytics_controller import AnalyticsController
from app.controllers.profile_controller import ProfileController
from app.controllers.settings_controller import SettingsController
from app.intelligence import OCRController
from app.core.redis import get_redis
from app.database import get_db
from app.planner.engine import PlannerEngine
from app.planner.heuristic_engine import HeuristicPlannerEngine
from app.repositories.ai_repository import AIRepository
from app.repositories.planner_repository import PlannerRepository
from app.repositories.task_repository import TaskRepository
from app.repositories.calendar_repository import CalendarRepository
from app.repositories.goal_repository import GoalRepository
from app.repositories.habit_repository import HabitRepository
from app.repositories.analytics_repository import AnalyticsRepository
from app.repositories.profile_repository import ProfileRepository
from app.repositories.settings_repository import SettingsRepository
from app.services.ai_service import AIService
from app.services.planner_service import PlannerService
from app.services.task_service import TaskService
from app.services.calendar_service import CalendarService
from app.services.priority_service import PriorityService
from app.services.goal_service import GoalService
from app.services.habit_service import HabitService
from app.services.analytics_service import AnalyticsService
from app.services.profile_service import ProfileService
from app.services.settings_service import SettingsService


async def get_db_session() -> AsyncGenerator[AsyncSession, None]:
    """Yield a request-scoped database session."""
    async for session in get_db():
        yield session


def get_redis_client() -> Redis:
    """Return the shared async Redis client."""
    return get_redis()


# Reusable typed dependency aliases for controllers.
DbSession = Annotated[AsyncSession, Depends(get_db_session)]
RedisClient = Annotated[Redis, Depends(get_redis_client)]


def get_task_controller(session: DbSession) -> TaskController:
    """Build the task controller with a request-scoped service + repository."""
    return TaskController(TaskService(TaskRepository(session)))


TaskCtrl = Annotated[TaskController, Depends(get_task_controller)]


def get_ai_provider() -> AIProvider:
    """Provider factory — swap MockAIProvider for an OpenAI provider later."""
    return MockAIProvider()


def get_ai_controller(session: DbSession) -> AIController:
    """Build the AI controller with a request-scoped service graph."""
    service = AIService(
        repo=AIRepository(session),
        provider=get_ai_provider(),
        context_builder=ContextBuilder(),
        suggestion_engine=SuggestionEngine(),
    )
    return AIController(service)


AICtrl = Annotated[AIController, Depends(get_ai_controller)]


def get_planner_engine() -> PlannerEngine:
    """Engine factory — swap HeuristicPlannerEngine for a LangGraph engine later."""
    return HeuristicPlannerEngine()


def get_planner_controller(session: DbSession) -> PlannerController:
    """Build the planner controller with a request-scoped service graph."""
    service = PlannerService(
        PlannerRepository(session),
        CalendarRepository(session),
        TaskRepository(session),
        get_planner_engine(),
    )
    return PlannerController(service)


PlannerCtrl = Annotated[PlannerController, Depends(get_planner_controller)]


def get_calendar_controller(session: DbSession) -> CalendarController:
    """Build the calendar controller with request-scoped dependencies."""
    service = CalendarService(CalendarRepository(session), TaskRepository(session))
    return CalendarController(service)


CalendarCtrl = Annotated[CalendarController, Depends(get_calendar_controller)]


def get_priority_controller(session: DbSession) -> PriorityController:
    """Build the priority controller with request-scoped dependencies."""
    service = PriorityService(TaskRepository(session), CalendarRepository(session))
    return PriorityController(service)


PriorityCtrl = Annotated[PriorityController, Depends(get_priority_controller)]


def get_ocr_controller(session: DbSession) -> OCRController:
    """Build the OCR/Intelligence controller with request-scoped dependencies."""
    from app.intelligence.assignment_extractor import AssignmentExtractor
    from app.intelligence.document_parser import DocumentParser
    from app.intelligence.providers import MockOCRProvider, MockVoiceProvider
    from app.intelligence.repository import OCRRepository
    from app.intelligence.service import OCRService
    from app.intelligence.task_extraction_engine import TaskExtractionEngine
    from app.intelligence.voice_task_engine import VoiceTaskEngine

    ocr_provider = MockOCRProvider()
    voice_provider = MockVoiceProvider()

    doc_parser = DocumentParser(ocr_provider)
    extractor = AssignmentExtractor()
    ocr_engine = TaskExtractionEngine(doc_parser, extractor)
    voice_engine = VoiceTaskEngine(voice_provider)

    repo = OCRRepository(session)
    service = OCRService(repo, ocr_engine, voice_engine)
    return OCRController(service)


OCRCtrl = Annotated[OCRController, Depends(get_ocr_controller)]


def get_goal_controller(session: DbSession) -> GoalController:
    """Build the goal controller with request-scoped dependencies."""
    return GoalController(GoalService(GoalRepository(session)))


GoalCtrl = Annotated[GoalController, Depends(get_goal_controller)]


def get_habit_controller(session: DbSession) -> HabitController:
    """Build the habit controller with request-scoped dependencies."""
    return HabitController(HabitService(HabitRepository(session)))


HabitCtrl = Annotated[HabitController, Depends(get_habit_controller)]


def get_analytics_controller(session: DbSession) -> AnalyticsController:
    """Build the analytics controller with request-scoped dependencies."""
    service = AnalyticsService(
        analytics_repo=AnalyticsRepository(session),
        task_repo=TaskRepository(session),
        habit_repo=HabitRepository(session),
        goal_repo=GoalRepository(session),
    )
    return AnalyticsController(service)


AnalyticsCtrl = Annotated[AnalyticsController, Depends(get_analytics_controller)]


def get_profile_controller(session: DbSession) -> ProfileController:
    """Build the profile controller with request-scoped dependencies."""
    service = ProfileService(
        profile_repo=ProfileRepository(session),
        task_repo=TaskRepository(session),
        goal_repo=GoalRepository(session),
        habit_repo=HabitRepository(session),
        analytics_repo=AnalyticsRepository(session),
    )
    return ProfileController(service)


ProfileCtrl = Annotated[ProfileController, Depends(get_profile_controller)]


def get_settings_controller(session: DbSession) -> SettingsController:
    """Build the settings controller with request-scoped dependencies."""
    service = SettingsService(
        settings_repo=SettingsRepository(session),
        task_repo=TaskRepository(session),
        goal_repo=GoalRepository(session),
        habit_repo=HabitRepository(session),
    )
    return SettingsController(service)


SettingsCtrl = Annotated[SettingsController, Depends(get_settings_controller)]
