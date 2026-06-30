"""Voice task engine that transcribes audio and extracts structured task fields."""
from __future__ import annotations

import re
from datetime import datetime, timedelta, timezone
from typing import Any

from app.intelligence.providers import VoiceProvider


class VoiceTaskEngine:
    """Orchestrates speech transcription and voice task suggestion extraction."""

    def __init__(self, voice_provider: VoiceProvider) -> None:
        self.voice_provider = voice_provider

    async def extract_task_from_voice(self, file_bytes: bytes, filename: str) -> dict[str, Any]:
        """Transcribe audio bytes and extract structured task details."""
        transcript = await self.voice_provider.transcribe(file_bytes, filename)
        extracted = self.parse_transcript(transcript)
        return {
            "transcript": transcript,
            "extracted": extracted,
            "suggestions": [
                f"Create task: {extracted['task_title']}",
                "Schedule a study session for this task",
                "Split into smaller milestones",
            ],
        }

    def parse_transcript(self, text: str) -> dict[str, Any]:
        """Parse natural language transcript into structured task fields using rules."""
        # Clean transcript
        cleaned = text.strip()

        # Defaults
        task_title = "Voice Task Note"
        due_date = datetime.now(timezone.utc) + timedelta(days=1)  # Tomorrow default for voice
        priority = "medium"
        duration = 30
        reminder = "Morning check-in"
        category = "General"

        text_lower = cleaned.lower()

        # Identify Priority
        if "urgent" in text_lower or "asap" in text_lower:
            priority = "urgent"
        elif "high priority" in text_lower or "important" in text_lower:
            priority = "high"
        elif "low priority" in text_lower or "whenever" in text_lower:
            priority = "low"

        # Identify Duration Heuristics
        # Match e.g. "three hours", "3 hours", "30 minutes"
        hour_match = re.search(r"(\d+|one|two|three|four|five)\s+hour", text_lower)
        if hour_match:
            val = hour_match.group(1)
            word_to_num = {"one": 1, "two": 2, "three": 3, "four": 4, "five": 5}
            num = word_to_num.get(val, int(val) if val.isdigit() else 1)
            duration = num * 60
        else:
            min_match = re.search(r"(\d+)\s+minute", text_lower)
            if min_match:
                duration = int(min_match.group(1))

        # Identify Title Heuristics
        # Try to find "remind me to [action]" or "need to [action]"
        title_match = re.search(r"(?:remind me to|need to|have to|should)\s+([^.]+)", cleaned, re.IGNORECASE)
        if title_match:
            task_title = title_match.group(1).split(" by ")[0].split(" at ")[0].strip()
            # Capitalize first letter
            if task_title:
                task_title = task_title[0].upper() + task_title[1:]
        elif len(cleaned) > 0:
            task_title = cleaned[:60] + "..." if len(cleaned) > 60 else cleaned

        # Identify due date / deadlines
        if "next friday" in text_lower:
            # Find next Friday
            today = datetime.now(timezone.utc)
            days_ahead = 4 - today.weekday()
            if days_ahead <= 0:  # Target day has already passed or is today
                days_ahead += 7
            due_date = today + timedelta(days=days_ahead)
        elif "tomorrow" in text_lower:
            due_date = datetime.now(timezone.utc) + timedelta(days=1)
        elif "next week" in text_lower:
            due_date = datetime.now(timezone.utc) + timedelta(days=7)

        # Identify reminder context
        if "reminder for" in text_lower:
            rem_match = re.search(r"reminder for\s+([^.]+)", cleaned, re.IGNORECASE)
            if rem_match:
                reminder = rem_match.group(1).strip()

        # Identify category / subject heuristics
        if "project" in text_lower or "code" in text_lower:
            category = "Coding"
        elif "groceries" in text_lower or "buy" in text_lower:
            category = "Personal"

        return {
            "task_title": task_title,
            "due_date": due_date.isoformat(),
            "priority": priority,
            "duration": duration,
            "reminder": reminder,
            "category": category,
        }
