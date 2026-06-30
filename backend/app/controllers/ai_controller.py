"""AI assistant controller — orchestrates requests into service calls."""
from __future__ import annotations

import uuid
from typing import Optional

from app.schemas.ai import (
    ActionRequest,
    ActionResponse,
    AssistantReply,
    ChatRequest,
    HistoryResponse,
    SuggestionsResponse,
)
from app.services.ai_service import AIService


class AIController:
    def __init__(self, service: AIService) -> None:
        self.service = service

    async def chat(self, req: ChatRequest) -> AssistantReply:
        return await self.service.generate_reply(req.message, req.conversation_id)

    async def history(self) -> HistoryResponse:
        return await self.service.get_history()

    async def clear_history(self, conversation_id: Optional[uuid.UUID]) -> None:
        await self.service.clear_history(conversation_id)

    async def suggestions(self) -> SuggestionsResponse:
        return SuggestionsResponse(suggestions=await self.service.get_suggestions())

    async def run_action(self, req: ActionRequest) -> ActionResponse:
        card = await self.service.run_action(req.action_type, req.prompt)
        return ActionResponse(action=card)
