"""Document parser extracting raw text content using OCR providers."""
from __future__ import annotations

import os

from fastapi import status

from app.core.exceptions import AppException
from app.intelligence.providers import OCRProvider


class DocumentParser:
    """Handles file validation and delegates text extraction to an OCR provider."""

    def __init__(self, ocr_provider: OCRProvider) -> None:
        self.ocr_provider = ocr_provider

    async def parse_document(self, file_bytes: bytes, filename: str) -> str:
        """Validate extension and extract text content from document bytes."""
        ext = os.path.splitext(filename)[1].lower()
        allowed_extensions = (".png", ".jpg", ".jpeg", ".webp", ".pdf")
        if ext not in allowed_extensions:
            raise AppException(
                f"Unsupported document format: '{ext}'. Allowed formats: {', '.join(allowed_extensions)}",
                status_code=status.HTTP_400_BAD_REQUEST,
            )

        return await self.ocr_provider.extract_text(file_bytes, filename)
