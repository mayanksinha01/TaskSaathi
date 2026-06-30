"""SQLAlchemy declarative base.

All ORM models (added in later phases) must inherit from ``Base`` so that
Alembic autogeneration can discover their metadata. No application models
are defined in Phase 1.
"""
from __future__ import annotations

from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Shared declarative base for all ORM models."""
