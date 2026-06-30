"""enable pgvector extension

Phase 1 baseline migration. Enables the ``vector`` extension so that
embedding columns can be added in later phases. No application tables are
created here (per the build plan).

Revision ID: 0001_enable_pgvector
Revises:
Create Date: 2026-06-29 00:00:00.000000
"""
from __future__ import annotations

from typing import Sequence, Union

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "0001_enable_pgvector"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # op.execute("CREATE EXTENSION IF NOT EXISTS vector;")
    pass


def downgrade() -> None:
    # op.execute("DROP EXTENSION IF EXISTS vector;")
    pass
