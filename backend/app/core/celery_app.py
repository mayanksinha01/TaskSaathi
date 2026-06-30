"""Celery application instance.

Phase 1 wires up the broker/result backend only. Task modules will be
registered in later phases via ``celery_app.autodiscover_tasks``.
"""
from __future__ import annotations

from celery import Celery

from app.config import settings


def create_celery() -> Celery:
    """Create and configure the Celery application."""
    celery_app = Celery(
        "prodigy_ai",
        broker=settings.CELERY_BROKER_URL,
        backend=settings.CELERY_RESULT_BACKEND,
    )
    celery_app.conf.update(
        task_serializer="json",
        result_serializer="json",
        accept_content=["json"],
        timezone="UTC",
        enable_utc=True,
        task_track_started=True,
    )
    return celery_app


celery_app = create_celery()
