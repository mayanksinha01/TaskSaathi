"""Integration tests for Profile and Settings endpoints (Phase 8)."""
from __future__ import annotations

import pytest
import httpx
import uuid

from app.main import app


@pytest.mark.asyncio
async def test_profile_settings_suite() -> None:
    """Run profile and settings integration tests in a single event loop to prevent asyncpg loop conflicts."""
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://testserver") as client:
        # ==========================================
        # PROFILE FLOW
        # ==========================================
        # 1. Get profile (should create or return default)
        res = await client.get("/api/profile")
        assert res.status_code == 200
        profile = res.json()
        assert "fullName" in profile
        assert profile["fullName"] in ("TaskSaathi User", "Alice Cooper")
        assert profile["username"] == "tasksaathi_user"

        # 2. Update profile
        update_payload = {
            "fullName": "Alice Cooper",
            "occupation": "AI Architect",
            "bio": "Building the future of Execution AI",
        }
        res = await client.put("/api/profile", json=update_payload)
        assert res.status_code == 200
        updated = res.json()
        assert updated["fullName"] == "Alice Cooper"
        assert updated["occupation"] == "AI Architect"
        assert updated["bio"] == "Building the future of Execution AI"

        # 3. Get profile stats
        res = await client.get("/api/profile/stats")
        assert res.status_code == 200
        stats = res.json()
        assert "tasksCompleted" in stats
        assert "productivityScore" in stats

        # 4. Get recent activity
        res = await client.get("/api/profile/activity")
        assert res.status_code == 200
        activities = res.json()
        assert isinstance(activities, list)

        # ==========================================
        # SETTINGS FLOW
        # ==========================================
        # 1. Get settings
        res = await client.get("/api/settings")
        assert res.status_code == 200
        settings = res.json()
        assert "theme" in settings
        assert settings["theme"] == "system"

        # 2. Update settings
        settings_payload = {
            "theme": "dark",
            "accentColor": "#8b5cf6",
            "smartNotifications": False,
        }
        res = await client.put("/api/settings", json=settings_payload)
        assert res.status_code == 200
        updated_settings = res.json()
        assert updated_settings["theme"] == "dark"
        assert updated_settings["accentColor"] == "#8b5cf6"
        assert updated_settings["smartNotifications"] is False

        # 3. Export data (JSON)
        res = await client.post("/api/settings/export")
        assert res.status_code == 200
        backup = res.json()
        assert "tasks" in backup
        assert "goals" in backup
        assert "habits" in backup

        # 4. Export CSV
        res = await client.post("/api/settings/export?format=csv")
        assert res.status_code == 200
        assert "Content-Disposition" in res.headers
        assert "text/csv" in res.headers["Content-Type"]
        assert "Task ID" in res.text

        # 5. Reset settings
        res = await client.post("/api/settings/reset")
        assert res.status_code == 200
        reset = res.json()
        assert reset["theme"] == "system"
        assert reset["accentColor"] == "#6366f1"

        # 6. Import data (danger zone restore)
        res = await client.post("/api/settings/import", json=backup)
        assert res.status_code == 200
        assert res.json()["status"] == "ok"

        # 7. Clear completed tasks
        res = await client.post("/api/settings/clear-completed")
        assert res.status_code == 200
        assert res.json()["status"] == "ok"

        # 8. Factory reset (clear all local data)
        res = await client.post("/api/settings/clear-all")
        assert res.status_code == 200
        assert res.json()["status"] == "ok"
