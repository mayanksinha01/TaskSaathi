"""Engine coordinating document parsing and assignment metadata extraction."""
from __future__ import annotations

from typing import Any

from app.intelligence.assignment_extractor import AssignmentExtractor
from app.intelligence.document_parser import DocumentParser


class TaskExtractionEngine:
    """Combines DocumentParser and AssignmentExtractor into a unified workflow."""

    def __init__(self, parser: DocumentParser, extractor: AssignmentExtractor) -> None:
        self.parser = parser
        self.extractor = extractor

    async def extract_task_from_document(self, file_bytes: bytes, filename: str) -> dict[str, Any]:
        """Extract text content and parse structured task details."""
        raw_text = await self.parser.parse_document(file_bytes, filename)
        extracted = await self.extractor.extract(raw_text)
        return {
            "raw_text": raw_text,
            "extracted": extracted,
        }
