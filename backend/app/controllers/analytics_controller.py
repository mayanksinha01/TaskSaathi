"""Analytics Controller — shapes HTTP requests into Analytics service calls."""
from __future__ import annotations

from app.services.analytics_service import AnalyticsService


class AnalyticsController:
    def __init__(self, service: AnalyticsService) -> None:
        self.service = service

    async def get_summary(self) -> dict:
        return await self.service.get_summary()

    async def get_productivity(self) -> dict:
        return await self.service.get_productivity()

    async def get_insights(self, *, insight_type: str = "daily") -> list[dict]:
        return await self.service.get_insights(insight_type=insight_type)

    async def get_report(self, *, period: str = "weekly") -> dict:
        return await self.service.get_report(period=period)

    async def recalculate(self) -> dict:
        return await self.service.recalculate()
