"""OCR & Voice intelligence service orchestrating business workflows and db persistence."""
from __future__ import annotations

import os
import uuid
from typing import Sequence

from fastapi import status

from app.core.exceptions import AppException, NotFoundError
from app.intelligence.repository import OCRRepository
from app.intelligence.task_extraction_engine import TaskExtractionEngine
from app.intelligence.voice_task_engine import VoiceTaskEngine
from app.models.intelligence import ExtractionHistory, UploadedDocument, VoiceNote


class OCRService:
    """Service layer coordinating OCR processing, transcription, and history logs."""

    def __init__(
        self,
        repo: OCRRepository,
        ocr_engine: TaskExtractionEngine,
        voice_engine: VoiceTaskEngine,
    ) -> None:
        self.repo = repo
        self.ocr_engine = ocr_engine
        self.voice_engine = voice_engine

    async def save_uploaded_file(
        self, filename: str, content_type: str, file_bytes: bytes
    ) -> dict:
        """Parse extension, save file to local uploads directory, and record in DB."""
        ext = os.path.splitext(filename)[1].lower()
        is_voice = ext in (".wav", ".mp3", ".m4a", ".ogg")
        is_doc = ext in (".png", ".jpg", ".jpeg", ".webp", ".pdf")

        if not is_voice and not is_doc:
            raise AppException(
                f"Unsupported file extension: '{ext}'",
                status_code=status.HTTP_400_BAD_REQUEST,
            )

        file_size = len(file_bytes)
        os.makedirs("uploads", exist_ok=True)
        storage_path = f"uploads/{uuid.uuid4()}{ext}"

        try:
            with open(storage_path, "wb") as f:
                f.write(file_bytes)
        except Exception as e:
            raise AppException(
                f"Failed to write uploaded file to storage: {e}",
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        if is_voice:
            vn = VoiceNote(
                filename=filename,
                content_type=content_type,
                file_size=file_size,
                storage_path=storage_path,
            )
            vn = await self.repo.create_voice_note(vn)
            return {
                "file_id": vn.id,
                "filename": vn.filename,
                "content_type": vn.content_type,
                "file_size": vn.file_size,
                "type": "voice",
            }
        else:
            doc = UploadedDocument(
                filename=filename,
                content_type=content_type,
                file_size=file_size,
                storage_path=storage_path,
            )
            doc = await self.repo.create_document(doc)
            return {
                "file_id": doc.id,
                "filename": doc.filename,
                "content_type": doc.content_type,
                "file_size": doc.file_size,
                "type": "document",
            }

    async def extract_ocr(self, file_id: uuid.UUID) -> dict:
        """Process OCR text extraction and structured parsing for a document."""
        doc = await self.repo.get_document(file_id)
        if not doc:
            raise NotFoundError("Uploaded document not found")

        # Read file bytes from local uploads
        file_bytes = b""
        if os.path.exists(doc.storage_path):
            try:
                with open(doc.storage_path, "rb") as f:
                    file_bytes = f.read()
            except Exception:
                pass

        try:
            result = await self.ocr_engine.extract_task_from_document(file_bytes, doc.filename)
            # Log success to history
            hist = ExtractionHistory(
                source_type="document",
                source_id=doc.id,
                filename=doc.filename,
                extracted_data=result["extracted"],
                status="success",
            )
            await self.repo.create_history(hist)
            return result
        except Exception as e:
            # Log failure to history
            hist = ExtractionHistory(
                source_type="document",
                source_id=doc.id,
                filename=doc.filename,
                status="failed",
                error_message=str(e),
            )
            await self.repo.create_history(hist)
            raise

    async def process_voice(self, file_id: uuid.UUID) -> dict:
        """Transcribe and extract structured task fields for a voice note."""
        vn = await self.repo.get_voice_note(file_id)
        if not vn:
            raise NotFoundError("Voice note not found")

        # Read audio file bytes from local uploads
        file_bytes = b""
        if os.path.exists(vn.storage_path):
            try:
                with open(vn.storage_path, "rb") as f:
                    file_bytes = f.read()
            except Exception:
                pass

        try:
            result = await self.voice_engine.extract_task_from_voice(file_bytes, vn.filename)
            # Update voice note details
            vn.transcript = result["transcript"]
            vn.duration_seconds = max(5, int(vn.file_size / 16000))  # rough mock duration
            # Log success to history
            hist = ExtractionHistory(
                source_type="voice",
                source_id=vn.id,
                filename=vn.filename,
                extracted_data=result["extracted"],
                status="success",
            )
            await self.repo.create_history(hist)
            return result
        except Exception as e:
            # Log failure to history
            hist = ExtractionHistory(
                source_type="voice",
                source_id=vn.id,
                filename=vn.filename,
                status="failed",
                error_message=str(e),
            )
            await self.repo.create_history(hist)
            raise

    async def extract_task_from_text(self, text: str) -> dict:
        """Direct parsing of arbitrary raw text into structured task fields."""
        extractor = self.ocr_engine.extractor
        return await extractor.extract(text)

    async def get_history(self) -> Sequence[ExtractionHistory]:
        """Fetch all extraction history records ordered by date."""
        return await self.repo.list_history()

    async def delete_history(self, history_id: uuid.UUID) -> None:
        """Delete an extraction history record."""
        hist = await self.repo.get_history_item(history_id)
        if not hist:
            raise NotFoundError("History log not found")
        await self.repo.delete_history(hist)
