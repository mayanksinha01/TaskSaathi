"""Pydantic schemas for OCR & Voice operations.

Serializes/deserializes HTTP payloads using camelCase matching frontend expectations.
"""
from __future__ import annotations

import uuid
from datetime import datetime
from typing import Any, Optional

from pydantic import Field

from app.schemas.task import CamelModel, PriorityT


class UploadedDocumentRead(CamelModel):
    id: uuid.UUID
    filename: str
    content_type: str
    file_size: int
    created_at: datetime


class VoiceNoteRead(CamelModel):
    id: uuid.UUID
    filename: str
    content_type: str
    file_size: int
    duration_seconds: Optional[int] = None
    transcript: Optional[str] = None
    created_at: datetime


class ExtractionHistoryRead(CamelModel):
    id: uuid.UUID
    source_type: str
    source_id: uuid.UUID
    filename: str
    extracted_data: Optional[dict[str, Any]] = None
    status: str
    error_message: Optional[str] = None
    created_at: datetime


class UploadResponse(CamelModel):
    file_id: uuid.UUID
    filename: str
    content_type: str
    file_size: int
    type: str  # "document" or "voice"


class OcrRequest(CamelModel):
    file_id: uuid.UUID


class VoiceRequest(CamelModel):
    file_id: uuid.UUID


class ExtractTaskRequest(CamelModel):
    text: str


# OCR Extracted structured Task Details (matching the required fields)
class ExtractedTask(CamelModel):
    title: str = Field(min_length=1, max_length=255)
    assignment_name: Optional[str] = None
    deadline: Optional[datetime] = None
    subject: Optional[str] = None
    priority: PriorityT = "medium"
    estimated_duration: int = 30  # minutes
    checklist_items: list[str] = Field(default_factory=list)
    suggested_subtasks: list[str] = Field(default_factory=list)
    description: Optional[str] = None


class OCRResultResponse(CamelModel):
    raw_text: str
    extracted: ExtractedTask


# Voice Extracted structured details
class ExtractedVoiceData(CamelModel):
    task_title: str
    due_date: Optional[datetime] = None
    priority: PriorityT = "medium"
    duration: int = 30  # minutes
    reminder: Optional[str] = None
    category: Optional[str] = None


class VoiceResultResponse(CamelModel):
    transcript: str
    extracted: ExtractedVoiceData
    suggestions: list[str] = Field(default_factory=list)
