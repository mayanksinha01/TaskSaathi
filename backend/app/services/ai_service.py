"""Executive AI Assistant business logic.

Coordinates the AI repository, the provider abstraction, the context builder,
and the suggestion engine. Knows nothing about HTTP or streaming — the
controller turns the resulting :class:`AssistantReply` into a stream.
"""
from __future__ import annotations

import uuid
from typing import Optional

from app.ai.context_builder import ContextBuilder
from app.ai.provider import AIProvider, ChatTurn
from app.ai.suggestion_engine import SuggestionEngine
from app.core.exceptions import NotFoundError
from app.repositories.ai_repository import AIRepository
from app.schemas.ai import (
    ActionCard,
    ActionType,
    AssistantReply,
    ConversationRead,
    HistoryResponse,
    MessageRead,
    SuggestionCard,
)


def _title_from(message: str) -> str:
    title = message.strip().splitlines()[0][:60]
    return title or "New conversation"


class AIService:
    def __init__(
        self,
        repo: AIRepository,
        provider: AIProvider,
        context_builder: ContextBuilder,
        suggestion_engine: SuggestionEngine,
    ) -> None:
        self.repo = repo
        self.provider = provider
        self.context_builder = context_builder
        self.suggestion_engine = suggestion_engine

    async def generate_reply(
        self, message: str, conversation_id: Optional[uuid.UUID]
    ) -> AssistantReply:
        # Resolve (or create) the conversation.
        if conversation_id is not None:
            conversation = await self.repo.get_conversation(conversation_id)
            if conversation is None:
                raise NotFoundError("Conversation not found")
        else:
            conversation = await self.repo.create_conversation(title=_title_from(message))

        history = [ChatTurn(role=m.role, content=m.content) for m in conversation.messages]

        # Persist the user's message.
        await self.repo.add_message(conversation_id=conversation.id, role="user", content=message)

        # Build context and generate the assistant reply.
        context = await self.context_builder.build()
        result = await self.provider.complete(message, context, history)

        assistant_message = await self.repo.add_message(
            conversation_id=conversation.id,
            role="assistant",
            content=result.text,
            context_metadata={
                "actions": [a.model_dump(by_alias=True) for a in result.actions],
                "followups": result.followups,
            },
        )

        return AssistantReply(
            conversation_id=conversation.id,
            message=MessageRead.model_validate(assistant_message),
            actions=result.actions,
            followups=result.followups,
        )

    async def get_history(self) -> HistoryResponse:
        conversations = await self.repo.list_conversations()
        return HistoryResponse(
            conversations=[ConversationRead.model_validate(c) for c in conversations]
        )

    async def clear_history(self, conversation_id: Optional[uuid.UUID]) -> None:
        if conversation_id is None:
            await self.repo.clear_conversations()
            return
        conversation = await self.repo.get_conversation(conversation_id)
        if conversation is None:
            raise NotFoundError("Conversation not found")
        await self.repo.delete_conversation(conversation)

    async def get_suggestions(self) -> list[SuggestionCard]:
        context = await self.context_builder.build()
        return self.suggestion_engine.generate(context)

    async def run_action(
        self, action_type: ActionType, prompt: Optional[str] = None
    ) -> ActionCard:
        context = await self.context_builder.build()
        return self.provider.build_action(action_type, context, prompt)
