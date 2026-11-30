import io
import logging
from typing import Optional
from fastapi import APIRouter, HTTPException, status
from fastapi.responses import Response
from pydantic import BaseModel, Field

logger = logging.getLogger(__name__)

router = APIRouter(tags=["Text-to-Speech"])

ALLOWED_URDU_VOICES = {
    "ur-PK-UzmaNeural": "Uzma (Female, Pakistan)",
    "ur-PK-AsadNeural": "Asad (Male, Pakistan)",
}

DEFAULT_VOICE = "ur-PK-UzmaNeural"
MAX_TEXT_LENGTH = 4000


class UrduTTSRequest(BaseModel):
    text: str = Field(
        ...,
        description="Urdu text to synthesize into spoken audio",
        min_length=1,
        max_length=MAX_TEXT_LENGTH
    )
    voice: Optional[str] = Field(
        default=DEFAULT_VOICE,
        description="Edge TTS voice name. Defaults to ur-PK-UzmaNeural"
    )


@router.post(
    "/urdu",
    summary="Generate Urdu speech audio using Edge TTS",
    description="Synthesizes Urdu medicine information into MP3 audio via edge-tts.",
    response_class=Response,
    responses={
        200: {
            "content": {"audio/mpeg": {}},
            "description": "MP3 audio stream"
        },
        400: {"description": "Invalid input or empty text"},
        502: {"description": "Upstream Edge TTS service error"},
    }
)
async def generate_urdu_tts(request: UrduTTSRequest) -> Response:
    clean_text = request.text.strip() if request.text else ""
    if not clean_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Text cannot be empty."
        )

    if len(clean_text) > MAX_TEXT_LENGTH:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Text exceeds maximum allowed length of {MAX_TEXT_LENGTH} characters."
        )

    voice = request.voice if request.voice in ALLOWED_URDU_VOICES else DEFAULT_VOICE

    try:
        import edge_tts

        communicate = edge_tts.Communicate(text=clean_text, voice=voice)
        audio_stream = io.BytesIO()

        async for chunk in communicate.stream():
            if chunk.get("type") == "audio":
                audio_stream.write(chunk.get("data", b""))

        audio_bytes = audio_stream.getvalue()
        if not audio_bytes:
            raise HTTPException(
                status_code=status.HTTP_502_BAD_GATEWAY,
                detail="Edge TTS service did not return any audio."
            )

        return Response(
            content=audio_bytes,
            media_type="audio/mpeg",
            headers={
                "Content-Disposition": 'inline; filename="urdu_speech.mp3"',
                "Cache-Control": "no-cache",
            }
        )
    except HTTPException:
        raise
    except Exception as exc:
        logger.error(f"Error generating Edge TTS Urdu audio: {exc}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Failed to generate Urdu audio: {str(exc)}"
        )
