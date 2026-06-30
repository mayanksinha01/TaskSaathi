"""Intelligence API endpoints mounted under ``/api/intelligence``."""
from __future__ import annotations

import uuid

from fastapi import APIRouter, File, Response, UploadFile, status

from app.api.deps import OCRCtrl
from app.schemas.intelligence import (
    ExtractedTask,
    ExtractTaskRequest,
    ExtractionHistoryRead,
    OcrRequest,
    OCRResultResponse,
    UploadResponse,
    VoiceRequest,
    VoiceResultResponse,
)

router = APIRouter(prefix="/intelligence", tags=["intelligence"])


@router.post(
    "/upload",
    response_model=UploadResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Upload document or audio note",
)
async def upload_file(controller: OCRCtrl, file: UploadFile = File(...)) -> UploadResponse:
    file_bytes = await file.read()
    return await controller.upload(
        filename=file.filename or "upload.dat",
        content_type=file.content_type or "application/octet-stream",
        file_bytes=file_bytes,
    )


@router.post(
    "/ocr",
    response_model=OCRResultResponse,
    summary="Process document text extraction (OCR)",
)
async def process_ocr(controller: OCRCtrl, req: OcrRequest) -> OCRResultResponse:
    return await controller.ocr(req.file_id)


@router.post(
    "/voice",
    response_model=VoiceResultResponse,
    summary="Process audio transcription and task suggestion",
)
async def process_voice(controller: OCRCtrl, req: VoiceRequest) -> VoiceResultResponse:
    return await controller.voice(req.file_id)


@router.post(
    "/extract-task",
    response_model=ExtractedTask,
    summary="Directly parse raw text into structured task details",
)
async def extract_task(controller: OCRCtrl, req: ExtractTaskRequest) -> ExtractedTask:
    return await controller.extract_task(req.text)


@router.get(
    "/history",
    response_model=list[ExtractionHistoryRead],
    summary="Get document/voice extraction log history",
)
async def list_history(controller: OCRCtrl) -> list[ExtractionHistoryRead]:
    return await controller.get_history()


@router.delete(
    "/history/{history_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a log entry from extraction history",
)
async def delete_history(controller: OCRCtrl, history_id: uuid.UUID) -> Response:
    await controller.delete_history(history_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
