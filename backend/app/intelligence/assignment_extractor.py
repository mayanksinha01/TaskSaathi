"""Assignment extractor that parses raw text into structured task fields."""
from __future__ import annotations

import re
from datetime import datetime, timedelta, timezone
from typing import Any


class AssignmentExtractor:
    """Parses raw document text to extract structured assignment metadata."""

    async def extract(self, text: str) -> dict[str, Any]:
        """Parse raw text and return a dictionary conforming to ExtractedTask schema."""
        lines = [line.strip() for line in text.splitlines() if line.strip()]

        # Defaults
        title = "New Assignment"
        assignment_name = None
        deadline = None
        subject = None
        priority = "medium"
        estimated_duration = 30
        checklist_items: list[str] = []
        suggested_subtasks: list[str] = []
        description = None

        # Try to parse line-by-line using basic heuristics/regex
        parsing_subtasks = False
        subtask_list: list[str] = []

        for line in lines:
            # Check for subtasks section
            if line.lower().startswith("subtasks:"):
                parsing_subtasks = True
                continue

            if parsing_subtasks:
                if line.startswith("-") or line.startswith("*"):
                    subtask_list.append(line.lstrip("-* ").strip())
                    continue
                else:
                    parsing_subtasks = False

            # Title & Assignment Name
            if line.lower().startswith("task:") or line.lower().startswith("assignment:"):
                val = re.sub(r"^(task|assignment):", "", line, flags=re.IGNORECASE).strip()
                title = val
                assignment_name = val
                continue

            # Subject
            if line.lower().startswith("subject:"):
                subject = re.sub(r"^subject:", "", line, flags=re.IGNORECASE).strip()
                continue

            # Priority
            if line.lower().startswith("priority:"):
                val = re.sub(r"^priority:", "", line, flags=re.IGNORECASE).strip().lower()
                if val in ("low", "medium", "high", "urgent"):
                    priority = val
                continue

            # Estimated duration
            if "estimated duration:" in line.lower() or "duration:" in line.lower():
                # Extract numbers
                match = re.search(r"(\d+)", line)
                if match:
                    estimated_duration = int(match.group(1))
                continue

            # Deadline parsing
            if "deadline:" in line.lower() or "due date:" in line.lower() or "due:" in line.lower():
                date_str = re.sub(r"^(deadline|due date|due):", "", line, flags=re.IGNORECASE).strip()
                # Parse standard mock date e.g., "October 15, 2026 at 11:59 PM"
                # For safety, if regex fails, set a placeholder or dynamic date.
                deadline = self._parse_date_heuristic(date_str)
                continue

            # Description fallback (if it starts with description)
            if line.lower().startswith("description:"):
                description = re.sub(r"^description:", "", line, flags=re.IGNORECASE).strip()
                continue

        # If we didn't find specific assignment/task title, use first line as title
        if title == "New Assignment" and lines:
            # Don't use a header line like 'Math Syllabus' as task title if we can avoid it
            if not any(lines[0].lower().startswith(x) for x in ("professor", "math", "history", "syllabus")):
                title = lines[0][:60]

        # Use subtasks as checklist items as well
        checklist_items = list(subtask_list)
        suggested_subtasks = list(subtask_list)

        # Fallback deadline to 7 days from now if none was found
        if not deadline:
            deadline = datetime.now(timezone.utc) + timedelta(days=7)

        return {
            "title": title,
            "assignmentName": assignment_name or title,
            "deadline": deadline.isoformat(),
            "subject": subject,
            "priority": priority,
            "estimatedDuration": estimated_duration,
            "checklistItems": checklist_items,
            "suggestedSubtasks": suggested_subtasks,
            "description": description or f"Extracted from document. Raw text:\n{text[:200]}...",
        }

    def _parse_date_heuristic(self, date_str: str) -> datetime:
        """Heuristically convert natural date strings into timezone-aware datetimes."""
        # Simple local parser for common mock templates:
        # e.g., "October 15, 2026 at 11:59 PM"
        try:
            # Remove "at"
            cleaned = date_str.replace(" at ", " ").strip()
            # Try specific format "October 15, 2026 11:59 PM"
            for fmt in ("%B %d, %Y %I:%M %p", "%Y-%m-%d %H:%M:%S", "%B %d, %Y"):
                try:
                    dt = datetime.strptime(cleaned, fmt)
                    return dt.replace(tzinfo=timezone.utc)
                except ValueError:
                    continue
        except Exception:
            pass

        # Fallback to tomorrow or next week
        return datetime.now(timezone.utc) + timedelta(days=7)
class_name = "AssignmentExtractor"
