"""AI provider abstraction.

The assistant talks to an :class:`AIProvider` rather than any concrete LLM.
Phase 4 ships a deterministic mock implementation; a real OpenAI/LangGraph
provider can be dropped in later by implementing this same interface (including
a streaming variant) with no changes to the service layer.
"""
from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass, field

from app.schemas.ai import ActionCard, ActionType, ContextSnapshot


@dataclass
class ChatTurn:
    """A lightweight, ORM-free view of a prior message."""

    role: str
    content: str


@dataclass
class ProviderResult:
    """What a provider returns for a single completion."""

    text: str
    actions: list[ActionCard] = field(default_factory=list)
    followups: list[str] = field(default_factory=list)


class AIProvider(ABC):
    """Interface every AI provider must implement."""

    name: str = "base"

    @abstractmethod
    async def complete(
        self,
        message: str,
        context: ContextSnapshot,
        history: list[ChatTurn],
    ) -> ProviderResult:
        """Produce an assistant reply for ``message`` given context + history."""

    @abstractmethod
    def build_action(
        self,
        action_type: ActionType,
        context: ContextSnapshot,
        prompt: str | None = None,
    ) -> ActionCard:
        """Produce a single structured action card on demand."""
