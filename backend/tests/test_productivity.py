"""Integration tests for Goals, Habits, and Analytics endpoints (Phase 8)."""
from __future__ import annotations

import pytest
import httpx
import uuid

from app.main import app


@pytest.mark.asyncio
async def test_productivity_flow() -> None:
    """Run all productivity module tests sequentially in a single event loop to prevent asyncpg pool lifetime conflicts on Windows."""
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://testserver") as client:
        # ==========================================
        # GOALS FLOW
        # ==========================================
        goal_payload = {
            "title": "Master Python Asyncio",
            "description": "Learn advanced async patterns",
            "category": "learning",
            "icon": "target",
            "color": "#6366f1",
            "tags": ["python", "backend"],
            "priority": "high",
            "targetValue": 100.0,
            "milestones": [
                {"title": "Read standard library docs", "targetValue": 25.0, "position": 0},
                {"title": "Build a test server", "targetValue": 75.0, "position": 1}
            ]
        }
        res = await client.post("/api/goals", json=goal_payload)
        assert res.status_code == 201
        goal_data = res.json()
        assert "id" in goal_data
        assert goal_data["title"] == "Master Python Asyncio"
        assert len(goal_data["milestones"]) == 2
        assert goal_data["progress"] == 0.0
        assert goal_data["completionPercentage"] == 0.0

        goal_id = goal_data["id"]

        # Get the goal
        res = await client.get(f"/api/goals/{goal_id}")
        assert res.status_code == 200
        assert res.json()["title"] == "Master Python Asyncio"

        # Complete a milestone
        milestone_id = goal_data["milestones"][0]["id"]
        res = await client.post(f"/api/goals/{goal_id}/milestones/{milestone_id}/complete")
        assert res.status_code == 200
        updated_goal = res.json()
        assert updated_goal["currentValue"] == 25.0
        assert updated_goal["progress"] == 25.0
        assert updated_goal["milestones"][0]["isCompleted"] is True

        # Add a milestone
        res = await client.post(
            f"/api/goals/{goal_id}/milestones",
            json={"title": "Write blog post", "targetValue": 10.0}
        )
        assert res.status_code == 201
        goal_with_ms = res.json()
        assert len(goal_with_ms["milestones"]) == 3

        # List goals
        res = await client.get("/api/goals")
        assert res.status_code == 200
        assert len(res.json()) >= 1

        # Update the goal (including related tasks)
        task_uuid = str(uuid.uuid4())
        res = await client.put(
            f"/api/goals/{goal_id}",
            json={"title": "Master Python Asyncio & Web", "relatedTasks": [task_uuid]}
        )
        assert res.status_code == 200
        assert res.json()["title"] == "Master Python Asyncio & Web"
        assert task_uuid in res.json()["relatedTasks"]

        # ==========================================
        # HABITS FLOW
        # ==========================================
        habit_payload = {
            "title": "Morning Meditation",
            "description": "10 minutes of breathing",
            "icon": "zap",
            "color": "#10b981",
            "frequency": "daily",
            "targetDays": [0, 1, 2, 3, 4, 5, 6]
        }
        res = await client.post("/api/habits", json=habit_payload)
        assert res.status_code == 201
        habit_data = res.json()
        assert "id" in habit_data
        assert habit_data["title"] == "Morning Meditation"
        assert habit_data["currentStreak"] == 0

        habit_id = habit_data["id"]

        # Get the habit
        res = await client.get(f"/api/habits/{habit_id}")
        assert res.status_code == 200
        assert res.json()["title"] == "Morning Meditation"

        # Log a completion
        res = await client.post(f"/api/habits/{habit_id}/log", json={"mood": 5, "notes": "Great session"})
        assert res.status_code == 201
        logged_habit = res.json()
        assert len(logged_habit["logs"]) == 1
        assert logged_habit["logs"][0]["mood"] == 5

        # Get habits for today
        res = await client.get("/api/habits/today")
        assert res.status_code == 200
        today_list = res.json()
        assert len(today_list) >= 1
        today_med = [h for h in today_list if h["id"] == habit_id][0]
        assert today_med["completedToday"] is True

        # List all habits
        res = await client.get("/api/habits")
        assert res.status_code == 200
        assert len(res.json()) >= 1

        # ==========================================
        # ANALYTICS FLOW
        # ==========================================
        # Recalculate
        res = await client.post("/api/analytics/recalculate")
        assert res.status_code == 200
        assert res.json()["status"] == "ok"

        # Get summary
        res = await client.get("/api/analytics")
        assert res.status_code == 200
        summary = res.json()
        assert "productivityScore" in summary
        assert "momentumScore" in summary

        # Get productivity trend
        res = await client.get("/api/analytics/productivity")
        assert res.status_code == 200
        prod = res.json()
        assert "trend" in prod
        assert "deadlineAvoidanceScore" in prod

        # Get insights
        res = await client.get("/api/analytics/insights?type=daily")
        assert res.status_code == 200
        insights = res.json()
        assert isinstance(insights, list)

        # Get reports
        res = await client.get("/api/analytics/reports?period=weekly")
        assert res.status_code == 200
        report = res.json()
        assert "productivityScore" in report
        assert "achievements" in report

        # ==========================================
        # CLEANUP
        # ==========================================
        # Delete goal
        res = await client.delete(f"/api/goals/{goal_id}")
        assert res.status_code == 204

        # Delete habit
        res = await client.delete(f"/api/habits/{habit_id}")
        assert res.status_code == 204
