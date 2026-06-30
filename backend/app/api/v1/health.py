"""Health check endpoint (the only API exposed in Phase 1)."""
from __future__ import annotations

from fastapi import APIRouter

from app.config import settings
from app.schemas.health import HealthResponse

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse, summary="Service health check")
async def health() -> HealthResponse:
    """Return basic liveness information for the backend service."""
    return HealthResponse(status="ok", service=settings.APP_NAME)
