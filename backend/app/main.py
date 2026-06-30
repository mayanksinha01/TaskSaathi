"""FastAPI application factory and entrypoint.

Run locally with:
    uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
"""
from __future__ import annotations

from contextlib import asynccontextmanager
from collections.abc import AsyncGenerator

from fastapi import FastAPI

from app.api.v1.health import router as health_router
from app.api.v1.router import api_router
from app.config import settings
from app.core.exceptions import register_exception_handlers
from app.core.logging import configure_logging, get_logger
from app.core.redis import close_redis
from app.database import dispose_engine
from app.middleware import register_middleware

logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncGenerator[None, None]:
    """Manage startup/shutdown resources."""
    configure_logging()
    logger.info("Starting %s (env=%s)", settings.APP_NAME, settings.ENVIRONMENT)
    yield
    logger.info("Shutting down %s", settings.APP_NAME)
    await close_redis()
    await dispose_engine()


def create_app() -> FastAPI:
    """Application factory: build and configure the FastAPI instance."""
    configure_logging()

    app = FastAPI(
        title=settings.APP_NAME,
        version="1.0.0",
        debug=settings.DEBUG,
        lifespan=lifespan,
        docs_url="/docs",
        redoc_url="/redoc",
        openapi_url="/openapi.json",
    )

    register_middleware(app)
    register_exception_handlers(app)

    # Health endpoint at the root (Phase 1 contract).
    app.include_router(health_router)
    # Versioned feature API (populated in later phases).
    app.include_router(api_router, prefix=settings.API_V1_PREFIX)

    return app


app = create_app()
