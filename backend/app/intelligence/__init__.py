"""Intelligence module package for OCR & Voice processing services."""
from __future__ import annotations

from app.intelligence.controller import OCRController
from app.intelligence.repository import OCRRepository
from app.intelligence.service import OCRService

__all__ = ["OCRController", "OCRService", "OCRRepository"]
