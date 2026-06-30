"""OCR and Voice intelligence provider abstractions and mock implementations."""
from __future__ import annotations

from abc import ABC, abstractmethod


class OCRProvider(ABC):
    """Abstract interface for OCR text extraction."""

    @abstractmethod
    async def extract_text(self, file_bytes: bytes, filename: str) -> str:
        """Extract text content from the given file bytes."""
        pass


class VoiceProvider(ABC):
    """Abstract interface for speech-to-text transcription."""

    @abstractmethod
    async def transcribe(self, file_bytes: bytes, filename: str) -> str:
        """Transcribe audio file bytes to text."""
        pass


class MockOCRProvider(OCRProvider):
    """Deterministic Mock OCR Provider simulating document text extraction."""

    async def extract_text(self, file_bytes: bytes, filename: str) -> str:
        fn = filename.lower()
        if "syllabus" in fn or "math" in fn:
            return (
                "Math 101 Course Syllabus - Fall Semester 2026\n"
                "Professor Jane Doe\n"
                "Assignment 1: Calculus Basics (Limit Calculations)\n"
                "Deadline: October 15, 2026 at 11:59 PM\n"
                "Subject: Mathematics\n"
                "Estimated duration: 120 minutes\n"
                "Priority: High\n"
                "Subtasks:\n"
                "- Review lecture notes from week 1 & 2\n"
                "- Complete exercise set 1.1 (questions 1-10)\n"
                "- Complete exercise set 1.2 (questions 11-20)\n"
                "- Check answers against key\n"
                "Description: Please show all your steps. Late assignments will not be accepted."
            )
        elif "essay" in fn or "history" in fn or "lit" in fn:
            return (
                "History 202 - Term Paper Outline\n"
                "Assignment: Historical Essay on the Industrial Revolution\n"
                "Deadline: November 2, 2026 at 5:00 PM\n"
                "Subject: History\n"
                "Estimated duration: 240 minutes\n"
                "Priority: Urgent\n"
                "Subtasks:\n"
                "- Research primary sources\n"
                "- Outline the introduction and main arguments\n"
                "- Write first draft\n"
                "- Edit and proofread draft\n"
                "Description: Focus on social impacts of urbanization."
            )
        else:
            return (
                "Task: Finish chemistry lab report\n"
                "Subject: Chemistry 112\n"
                "Deadline: October 20, 2026 at 11:59 PM\n"
                "Estimated duration: 90 minutes\n"
                "Priority: Medium\n"
                "Subtasks:\n"
                "- Analyze temperature logs\n"
                "- Draw the phase change graph\n"
                "- Write the conclusion section\n"
                "Description: Standard lab report for Experiment 4."
            )


class MockVoiceProvider(VoiceProvider):
    """Deterministic Mock Voice Provider simulating speech transcription."""

    async def transcribe(self, file_bytes: bytes, filename: str) -> str:
        fn = filename.lower()
        if "voice" in fn or "memo" in fn:
            return (
                "Hey, remind me to finish my computer science project by next Friday. "
                "It's high priority, and it will probably take me about three hours to finish. "
                "Set a reminder for Thursday evening to check the code and write a short summary report."
            )
        else:
            return (
                "I need to buy groceries tomorrow morning at 9 AM. "
                "Make sure to list milk, eggs, bread, and apples. "
                "This is medium priority."
            )
