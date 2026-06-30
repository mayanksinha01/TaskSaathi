"""Executive AI Assistant endpoints (mounted under ``/api/assistant``).

Chat is streamed as newline-delimited JSON (NDJSON): a series of
``{"type":"chunk","delta":...}`` events followed by a single
``{"type":"final","reply":{...}}`` event carrying the persisted message,
action cards, and follow-up prompts.
"""
from __future__ import annotations

import asyncio
import json
import uuid
from collections.abc import AsyncGenerator
from typing import Optional

from fastapi import APIRouter, Query, Response, status
from fastapi.responses import StreamingResponse

from app.api.deps import AICtrl
from app.schemas.ai import (
    ActionRequest,
    ActionResponse,
    AssistantReply,
    ChatRequest,
    HistoryResponse,
    SuggestionsResponse,
)

router = APIRouter(prefix="/assistant", tags=["assistant"])

# Tuning for the mock stream cadence.
_WORDS_PER_CHUNK = 3
_CHUNK_DELAY_SECONDS = 0.045


async def _stream_reply(reply: AssistantReply) -> AsyncGenerator[bytes, None]:
    """Replay a completed reply as an LLM-style token stream (NDJSON)."""
    words = reply.message.content.split(" ")
    groups = [words[i : i + _WORDS_PER_CHUNK] for i in range(0, len(words), _WORDS_PER_CHUNK)]

    for index, group in enumerate(groups):
        delta = " ".join(group)
        if index < len(groups) - 1:
            delta += " "
        yield (json.dumps({"type": "chunk", "delta": delta}) + "\n").encode("utf-8")
        await asyncio.sleep(_CHUNK_DELAY_SECONDS)

    final = {"type": "final", "reply": reply.model_dump(by_alias=True, mode="json")}
    yield (json.dumps(final) + "\n").encode("utf-8")


@router.post("/chat", summary="Chat with the assistant (streamed NDJSON)")
async def chat(controller: AICtrl, req: ChatRequest) -> StreamingResponse:
    # All persistence happens up front; the stream only replays the result.
    reply = await controller.chat(req)
    return StreamingResponse(_stream_reply(reply), media_type="application/x-ndjson")


@router.get("/history", response_model=HistoryResponse, summary="Conversation history")
async def history(controller: AICtrl) -> HistoryResponse:
    return await controller.history()


@router.delete("/history", status_code=status.HTTP_204_NO_CONTENT, summary="Clear history")
async def clear_history(
    controller: AICtrl,
    conversation_id: Optional[uuid.UUID] = Query(None, alias="conversationId"),
) -> Response:
    await controller.clear_history(conversation_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/suggestions", response_model=SuggestionsResponse, summary="Proactive suggestions")
async def suggestions(controller: AICtrl) -> SuggestionsResponse:
    return await controller.suggestions()


@router.post("/actions", response_model=ActionResponse, summary="Run an assistant action")
async def run_action(controller: AICtrl, req: ActionRequest) -> ActionResponse:
    return await controller.run_action(req)
