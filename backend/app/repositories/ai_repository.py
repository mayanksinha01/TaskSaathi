"""Data-access layer for conversations, messages, and assistant memory."""
from __future__ import annotations

import uuid
from typing import Any, Optional, Sequence

from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.conversation import AssistantMemory, Conversation, Message


class AIRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    # ---- Conversations ----
    async def create_conversation(self, *, title: str, user_id: Optional[uuid.UUID] = None) -> Conversation:
        conversation = Conversation(title=title, user_id=user_id)
        self.session.add(conversation)
        await self.session.flush()
        await self.session.refresh(conversation)
        return conversation

    async def get_conversation(self, conversation_id: uuid.UUID) -> Optional[Conversation]:
        return await self.session.get(Conversation, conversation_id)

    async def list_conversations(self) -> Sequence[Conversation]:
        stmt = select(Conversation).order_by(Conversation.updated_at.desc())
        result = await self.session.execute(stmt)
        return result.scalars().unique().all()

    async def delete_conversation(self, conversation: Conversation) -> None:
        await self.session.delete(conversation)
        await self.session.flush()

    async def clear_conversations(self) -> None:
        await self.session.execute(delete(Conversation))
        await self.session.flush()

    # ---- Messages ----
    async def add_message(
        self,
        *,
        conversation_id: uuid.UUID,
        role: str,
        content: str,
        context_metadata: Optional[dict[str, Any]] = None,
    ) -> Message:
        message = Message(
            conversation_id=conversation_id,
            role=role,
            content=content,
            context_metadata=context_metadata,
        )
        self.session.add(message)
        await self.session.flush()
        await self.session.refresh(message)
        return message

    # ---- Memory (pgvector-ready) ----
    async def add_memory(
        self,
        *,
        content: str,
        kind: str = "note",
        conversation_id: Optional[uuid.UUID] = None,
        context_metadata: Optional[dict[str, Any]] = None,
    ) -> AssistantMemory:
        memory = AssistantMemory(
            content=content,
            kind=kind,
            conversation_id=conversation_id,
            context_metadata=context_metadata,
        )
        self.session.add(memory)
        await self.session.flush()
        return memory
