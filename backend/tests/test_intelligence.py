"""Integration tests for the Phase 7 OCR & Voice intelligence endpoints."""
from __future__ import annotations

import io
import pytest
import httpx

from app.main import app


@pytest.mark.asyncio
async def test_intelligence_flow() -> None:
    # Use httpx.AsyncClient to execute requests in the active async event loop.
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://testserver") as client:
        # 1. Test POST /api/intelligence/upload for document
        pdf_file = io.BytesIO(b"dummy pdf content")
        response = await client.post(
            "/api/intelligence/upload",
            files={"file": ("syllabus.pdf", pdf_file, "application/pdf")},
        )
        assert response.status_code == 201
        doc_data = response.json()
        assert "fileId" in doc_data
        assert doc_data["filename"] == "syllabus.pdf"
        assert doc_data["type"] == "document"

        doc_file_id = doc_data["fileId"]

        # 2. Test POST /api/intelligence/ocr
        ocr_response = await client.post(
            "/api/intelligence/ocr",
            json={"fileId": doc_file_id},
        )
        assert ocr_response.status_code == 200
        ocr_data = ocr_response.json()
        assert "rawText" in ocr_data
        assert "extracted" in ocr_data
        assert "title" in ocr_data["extracted"]
        assert "Math 101" in ocr_data["rawText"]  # MockOCRProvider output check

        # 3. Test POST /api/intelligence/upload for voice note
        wav_file = io.BytesIO(b"dummy wav content")
        response_voice = await client.post(
            "/api/intelligence/upload",
            files={"file": ("voice_note.wav", wav_file, "audio/wav")},
        )
        assert response_voice.status_code == 201
        voice_data = response_voice.json()
        assert "fileId" in voice_data
        assert voice_data["type"] == "voice"

        voice_file_id = voice_data["fileId"]

        # 4. Test POST /api/intelligence/voice
        voice_process_res = await client.post(
            "/api/intelligence/voice",
            json={"fileId": voice_file_id},
        )
        assert voice_process_res.status_code == 200
        voice_res_data = voice_process_res.json()
        assert "transcript" in voice_res_data
        assert "extracted" in voice_res_data
        assert "suggestions" in voice_res_data
        assert "Finish my computer science project" in voice_res_data["extracted"]["taskTitle"]

        # 5. Test POST /api/intelligence/extract-task (direct text extraction)
        extract_res = await client.post(
            "/api/intelligence/extract-task",
            json={"text": "Task: Study for math midterms\nSubject: Calculus\nPriority: High"},
        )
        assert extract_res.status_code == 200
        extracted = extract_res.json()
        assert extracted["title"] == "Study for math midterms"
        assert extracted["subject"] == "Calculus"
        assert extracted["priority"] == "high"

        # 6. Test GET /api/intelligence/history
        history_res = await client.get("/api/intelligence/history")
        assert history_res.status_code == 200
        history_list = history_res.json()
        assert len(history_list) >= 2  # document and voice notes extraction history entries

        log_id = history_list[0]["id"]

        # 7. Test DELETE /api/intelligence/history/{id}
        del_res = await client.delete(f"/api/intelligence/history/{log_id}")
        assert del_res.status_code == 204

        # Verify deleted
        history_res_after = await client.get("/api/intelligence/history")
        assert len(history_res_after.json()) == len(history_list) - 1
