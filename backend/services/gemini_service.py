import asyncio
import logging
import os
from pathlib import Path
from typing import Any, Dict

from dotenv import load_dotenv
from google import genai
from google.genai import types

from services.validation_service import parse_and_validate_agent_json

BACKEND_ENV_PATH = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=BACKEND_ENV_PATH)

logger = logging.getLogger("aidnex.gemini")


class GeminiConfigError(RuntimeError):
    pass


class GeminiService:
    def __init__(self) -> None:
        self.model = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
        self.timeout_seconds = float(os.getenv("GEMINI_TIMEOUT_SECONDS", "25"))

    def _get_client(self) -> genai.Client:
        api_key = os.getenv("GEMINI_API_KEY", "").strip()
        if not api_key or api_key == "your_gemini_api_key_here":
            raise GeminiConfigError(
                "GEMINI_API_KEY is not configured on the backend."
            )
        return genai.Client(api_key=api_key)

    async def generate_structured(
        self,
        system_instruction: str,
        prompt_payload: str,
    ) -> Dict[str, Any]:
        client = self._get_client()

        def _call_sync() -> str:
            response = client.models.generate_content(
                model=self.model,
                contents=prompt_payload,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction,
                    response_mime_type="application/json",
                    temperature=0.2,
                ),
            )
            return response.text or ""

        RETRY_DELAYS = (2, 5)
        max_attempts = 3

        for attempt in range(1, max_attempts + 1):
            try:
                raw_text = await asyncio.wait_for(
                    asyncio.to_thread(_call_sync),
                    timeout=self.timeout_seconds,
                )
                return parse_and_validate_agent_json(raw_text)
            except asyncio.TimeoutError as exc:
                logger.warning("Gemini request timed out after %ss", self.timeout_seconds)
                raise RuntimeError("Gemini API request timed out.") from exc
            except Exception as exc:
                status_code = getattr(exc, "code", None)
                is_transient = status_code in (429, 503) or (
                    isinstance(status_code, int) and 500 <= status_code < 600
                )
                if is_transient and attempt < max_attempts:
                    delay = RETRY_DELAYS[attempt - 1]
                    logger.warning(
                        "Transient Gemini error (code=%s), retrying in %ss (attempt %d/%d)",
                        status_code,
                        delay,
                        attempt,
                        max_attempts,
                    )
                    await asyncio.sleep(delay)
                    continue

                safe_msg = getattr(exc, "message", None) or str(exc)
                # Safe logging without exposing API keys or sensitive payloads
                logger.error(
                    "Gemini API call failed: %s (code=%s)",
                    type(exc).__name__,
                    status_code,
                )
                detail = f"{type(exc).__name__}"
                if status_code is not None:
                    detail += f" (HTTP {status_code})"
                if safe_msg:
                    detail += f": {safe_msg[:200]}"
                raise RuntimeError(f"Gemini API error: {detail}") from exc


gemini_service = GeminiService()
