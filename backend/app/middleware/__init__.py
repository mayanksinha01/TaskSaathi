"""HTTP middleware registration."""
from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.middleware.request_context import RequestContextMiddleware


def register_middleware(app: FastAPI) -> None:
    """Attach all application middleware to the FastAPI app.

    Order matters: middleware added last runs first on the request path.
    """
    app.add_middleware(RequestContextMiddleware)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
        expose_headers=["X-Request-ID", "X-Process-Time-ms"],
    )


__all__ = ["register_middleware", "RequestContextMiddleware"]
