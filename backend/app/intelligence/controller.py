"""OCR & Voice controller orchestrating request-scoped routes to business services."""
from __future__ import annotations

import uuid

from app.intelligence.service import OCRService
from app.schemas.intelligence import (
    ExtractedTask,
    ExtractionHistoryRead,
    OCRResultResponse,
    UploadResponse,
    VoiceResultResponse,
)


class OCRController:
    """Controller directing REST requests into OCR/Voice intelligence actions."""

    def __init__(self, service: OCRService) -> None:
        self.service = service

    async def upload(self, filename: str, content_type: str, file_bytes: bytes) -> UploadResponse:
        """Process local upload and create files records."""
        res = await self.service.save_uploaded_file(filename, content_type, file_bytes)
        return UploadResponse.model_validate(res)

    async def ocr(self, file_id: uuid.UUID) -> OCRResultResponse:
        """Run document text parsing and structure extraction."""
        res = await self.service.extract_ocr(file_id)
        return OCRResultResponse.model_validate(res)

    async def voice(self, file_id: uuid.UUID) -> VoiceResultResponse:
        """Run speech transcription and task parameter extraction."""
        res = await self.service.process_voice(file_id)
        return VoiceResultResponse.model_validate(res)

    async def extract_task(self, text: str) -> ExtractedTask:
        """Run raw text parsing directly."""
        res = await self.service.extract_task_from_text(text)
        return ExtractedTask.model_validate(res)

    async def get_history(self) -> list[ExtractionHistoryRead]:
        """Fetch all logs for document/voice processing history."""
        history = await self.service.get_history()
        return [ExtractionHistoryRead.model_validate(h) for h in history]

    async def delete_history(self, history_id: uuid.UUID) -> None:
        """Remove a log from extraction history."""
        await self.service.delete_history(history_id)
