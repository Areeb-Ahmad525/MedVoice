import asyncio
import logging
from typing import Optional

from google import genai
from google.genai import errors, types
from pydantic import ValidationError

from ..core.config import settings
from ..schemas.analysis import MedicineAnalysis
from ..utils.image_prep import prepare_image_for_model
from .prompts import SYSTEM_INSTRUCTION, USER_PROMPT

logger = logging.getLogger("medvoice.gemini")


class GeminiServiceError(Exception):
    """Raised when the Gemini call fails. Carries a safe, user-facing message."""

    def __init__(self, message: str, status_code: int = 502, error_code: str = "GEMINI_ERROR"):
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.error_code = error_code


class GeminiService:
    """Sends one packaging photo to Gemini and returns the structured en + ur result."""

    def __init__(self) -> None:
        self._client: Optional[genai.Client] = None

    def _get_client(self) -> genai.Client:
        if not settings.GEMINI_API_KEY:
            raise GeminiServiceError(
                "The AI service is not configured on the server.",
                status_code=500,
                error_code="GEMINI_NOT_CONFIGURED",
            )
        if self._client is None:
            self._client = genai.Client(api_key=settings.GEMINI_API_KEY)
        return self._client

    @staticmethod
    def _map_api_error(exc: errors.APIError) -> GeminiServiceError:
        """Translate an SDK error into a safe message. The real error is only logged."""
        code = getattr(exc, "code", None)
        logger.error("Gemini API error (code=%s): %s", code, getattr(exc, "message", exc))

        if code == 429:
            return GeminiServiceError(
                "The AI service is busy right now. Please wait a minute and try again.",
                status_code=429,
                error_code="GEMINI_RATE_LIMITED",
            )
        if code in (401, 403):
            return GeminiServiceError(
                "The AI service rejected the server's API key.",
                status_code=500,
                error_code="GEMINI_AUTH_ERROR",
            )
        if code == 404:
            return GeminiServiceError(
                "The configured AI model was not found. Check GEMINI_MODEL.",
                status_code=500,
                error_code="GEMINI_MODEL_NOT_FOUND",
            )
        return GeminiServiceError(
            "The AI service could not process the image right now. Please try again.",
            status_code=502,
            error_code="GEMINI_ERROR",
        )

    async def analyze_image(self, file_bytes: bytes) -> MedicineAnalysis:
        """
        file_bytes must already have passed ImageService validation.
        One request returns recognition, explanation and Urdu translation together.
        """
        client = self._get_client()

        image_bytes, mime_type = prepare_image_for_model(
            file_bytes, max_side=settings.GEMINI_MAX_IMAGE_SIDE
        )

        config = types.GenerateContentConfig(
            system_instruction=SYSTEM_INSTRUCTION,
            response_mime_type="application/json",
            response_json_schema=MedicineAnalysis.model_json_schema(),
        )
        contents = [
            types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
            USER_PROMPT,
        ]

        # Retry once only when the reply is empty or not valid against the schema.
        # Network, quota and auth errors are not retried (each retry costs quota).
        for attempt in (1, 2):
            try:
                response = await asyncio.wait_for(
                    client.aio.models.generate_content(
                        model=settings.GEMINI_MODEL,
                        contents=contents,
                        config=config,
                    ),
                    timeout=settings.GEMINI_TIMEOUT_SECONDS,
                )
            except asyncio.TimeoutError:
                logger.error("Gemini call timed out after %ss", settings.GEMINI_TIMEOUT_SECONDS)
                raise GeminiServiceError(
                    "The AI service took too long to answer. Please try again.",
                    status_code=504,
                    error_code="GEMINI_TIMEOUT",
                )
            except errors.APIError as exc:
                raise self._map_api_error(exc)

            text = response.text
            if not text:
                logger.warning("Gemini returned no text (attempt %s)", attempt)
                continue

            try:
                return MedicineAnalysis.model_validate_json(text)
            except ValidationError as exc:
                logger.warning("Gemini reply failed schema validation (attempt %s): %s", attempt, exc)

        raise GeminiServiceError(
            "The AI service returned an unreadable answer. Please try again.",
            status_code=502,
            error_code="GEMINI_BAD_RESPONSE",
        )


gemini_service = GeminiService()