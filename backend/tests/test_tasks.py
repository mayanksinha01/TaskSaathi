"""Unit tests for task schemas and service heuristics (no database required)."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone

from app.models.task import Subtask, Task
from app.schemas.task import TaskCreate, TaskRead
from app.services.task_service import TaskService


def test_task_create_accepts_camelcase_aliases() -> None:
    data = TaskCreate.model_validate(
        {
            "title": "Write report",
            "estimatedDuration": 90,
            "energyRequirement": "high",
            "aiGenerated": True,
        }
    )
    assert data.estimated_duration == 90
    assert data.energy_requirement == "high"
    assert data.ai_generated is True
    # Defaults
    assert data.status == "todo"
    assert data.priority == "medium"
    assert data.tags == []


def test_apply_ai_defaults_sets_scores() -> None:
    task = Task(title="x", priority="urgent", estimated_duration=60, progress=0)
    task.due_date = datetime.now(timezone.utc) + timedelta(hours=5)
    TaskService._apply_ai_defaults(task)
    assert 0 < task.ai_priority_score <= 1
    assert 0 <= task.risk_score <= 1
    assert task.predicted_completion_time is not None
    assert task.suggested_start_time is not None


def test_recompute_progress_from_subtasks() -> None:
    task = Task(title="x", status="todo", progress=0)
    task.subtasks = [
        Subtask(title="a", is_completed=True),
        Subtask(title="b", is_completed=True),
        Subtask(title="c", is_completed=False),
    ]
    TaskService._recompute_progress(task)
    assert task.progress == 67


def test_task_read_serializes_camelcase() -> None:
    task = Task(
        title="x",
        status="todo",
        priority="medium",
        category="General",
        tags=[],
        estimated_duration=30,
        progress=0,
        ai_priority_score=0.5,
        risk_score=0.1,
        energy_requirement="medium",
        focus_level="medium",
        ai_generated=False,
    )
    import uuid

    task.id = uuid.uuid4()
    task.created_at = datetime.now(timezone.utc)
    task.updated_at = datetime.now(timezone.utc)
    dumped = TaskRead.model_validate(task).model_dump(by_alias=True)
    assert "aiPriorityScore" in dumped
    assert "estimatedDuration" in dumped
