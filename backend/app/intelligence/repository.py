"""Data-access repository for uploaded files and extraction history logs."""
from __future__ import annotations

import uuid
from typing import Optional, Sequence

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.intelligence import ExtractionHistory, UploadedDocument, VoiceNote


class OCRRepository:
    """Repository handling database access for intelligence models."""

    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def create_document(self, doc: UploadedDocument) -> UploadedDocument:
        self.session.add(doc)
        await self.session.flush()
        await self.session.refresh(doc)
        return doc

    async def get_document(self, doc_id: uuid.UUID) -> Optional[UploadedDocument]:
        return await self.session.get(UploadedDocument, doc_id)

    async def create_voice_note(self, vn: VoiceNote) -> VoiceNote:
        self.session.add(vn)
        await self.session.flush()
        await self.session.refresh(vn)
        return vn

    async def get_voice_note(self, vn_id: uuid.UUID) -> Optional[VoiceNote]:
        return await self.session.get(VoiceNote, vn_id)

    async def create_history(self, hist: ExtractionHistory) -> ExtractionHistory:
        self.session.add(hist)
        await self.session.flush()
        await self.session.refresh(hist)
        return hist

    async def get_history_item(self, hist_id: uuid.UUID) -> Optional[ExtractionHistory]:
        return await self.session.get(ExtractionHistory, hist_id)

    async def list_history(self) -> Sequence[ExtractionHistory]:
        stmt = select(ExtractionHistory).order_by(ExtractionHistory.created_at.desc())
        res = await self.session.execute(stmt)
        return res.scalars().all()

    async def delete_history(self, hist: ExtractionHistory) -> None:
        await self.session.delete(hist)
        await self.session.flush()
