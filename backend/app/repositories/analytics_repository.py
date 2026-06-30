"""Analytics repository — stores and retrieves productivity snapshots and insights."""
from __future__ import annotations

import uuid
from datetime import datetime
from typing import Optional, Sequence

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.productivity import InsightHistory, ProductivitySnapshot, WeeklyReport


class AnalyticsRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    # ---- Productivity Snapshots ----
    async def create_snapshot(self, snapshot: ProductivitySnapshot) -> ProductivitySnapshot:
        self.session.add(snapshot)
        await self.session.flush()
        await self.session.refresh(snapshot)
        return snapshot

    async def list_snapshots(self, *, days: int = 30) -> Sequence[ProductivitySnapshot]:
        stmt = (
            select(ProductivitySnapshot)
            .order_by(ProductivitySnapshot.snapshot_date.desc())
            .limit(days)
        )
        result = await self.session.execute(stmt)
        return result.scalars().all()

    # ---- Insights ----
    async def create_insight(self, insight: InsightHistory) -> InsightHistory:
        self.session.add(insight)
        await self.session.flush()
        await self.session.refresh(insight)
        return insight

    async def list_insights(self, *, insight_type: Optional[str] = None, limit: int = 20) -> Sequence[InsightHistory]:
        stmt = select(InsightHistory).order_by(InsightHistory.created_at.desc()).limit(limit)
        if insight_type:
            stmt = stmt.where(InsightHistory.insight_type == insight_type)
        result = await self.session.execute(stmt)
        return result.scalars().all()

    # ---- Weekly Reports ----
    async def create_weekly_report(self, report: WeeklyReport) -> WeeklyReport:
        self.session.add(report)
        await self.session.flush()
        await self.session.refresh(report)
        return report

    async def list_weekly_reports(self, *, limit: int = 12) -> Sequence[WeeklyReport]:
        stmt = (
            select(WeeklyReport).order_by(WeeklyReport.week_start.desc()).limit(limit)
        )
        result = await self.session.execute(stmt)
        return result.scalars().all()
