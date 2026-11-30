import io
import asyncio
import logging
import re
import urllib.request
import urllib.parse
from typing import Optional, Tuple
from fastapi import APIRouter, HTTPException, status
from fastapi.responses import Response
from pydantic import BaseModel, Field

logger = logging.getLogger(__name__)

router = APIRouter(tags=["Text-to-Speech"])

ALLOWED_URDU_VOICES = {
    "ur-PK-AsadNeural": "Asad (Male, Pakistan - Fast & Stable)",
    "ur-PK-UzmaNeural": "Uzma (Female, Pakistan)",
}

# ur-PK-AsadNeural is the primary default due to demonstrated low latency and WebSocket stability
DEFAULT_VOICE = "ur-PK-AsadNeural"
FALLBACK_VOICE = "ur-PK-UzmaNeural"
MAX_TEXT_LENGTH = 4000

# Resilience configuration
MAX_TTS_ATTEMPTS = 3
INITIAL_RETRY_DELAY_SEC = 0.5
BACKOFF_FACTOR = 2.0
# Generous timeout allowing full medicine instructions to stream without premature cancellation
PER_ATTEMPT_TIMEOUT_SEC = 45.0


class UrduTTSRequest(BaseModel):
    text: str = Field(
        ...,
        description="Urdu text to synthesize into spoken audio",
        min_length=1,
        max_length=MAX_TEXT_LENGTH
    )
    voice: Optional[str] = Field(
        default=DEFAULT_VOICE,
        description="Edge TTS voice name. Defaults to ur-PK-AsadNeural"
    )


async def _synthesize_edge_attempt(text: str, voice: str) -> bytes:
    """
    Executes a single in-memory Edge TTS synthesis request.
    Raises an exception if the connection drops, stream is closed, or empty audio is received.
    """
    import edge_tts

    communicate = edge_tts.Communicate(
        text=text,
        voice=voice,
        connect_timeout=15,
        receive_timeout=30,
    )
    audio_stream = io.BytesIO()

    try:
        async for chunk in communicate.stream():
            if chunk.get("type") == "audio":
                data = chunk.get("data", b"")
                if data:
                    audio_stream.write(data)

        audio_bytes = audio_stream.getvalue()
        if not audio_bytes or len(audio_bytes) < 32:
            raise ValueError(f"Incomplete or empty audio received ({len(audio_bytes)} bytes)")

        return audio_bytes
    finally:
        audio_stream.close()


def _synthesize_google_fallback(text: str) -> bytes:
    """
    Synthesizes Urdu speech using Google's free HTTPS TTS endpoint as a reliable fallback
    when Edge TTS WebSocket is blocked or closing abruptly (e.g., error 1006).
    Splits long text on sentence/punctuation boundaries to respect HTTP chunk constraints.
    """
    segments = re.split(r'([۔\n\r!?؛,])', text)
    chunks = []
    current_chunk = ""
    for seg in segments:
        if len(current_chunk) + len(seg) < 180:
            current_chunk += seg
        else:
            if current_chunk.strip():
                chunks.append(current_chunk.strip())
            current_chunk = seg
    if current_chunk.strip():
        chunks.append(current_chunk.strip())

    if not chunks:
        chunks = [text[:180]]

    audio_chunks = []
    for chunk in chunks:
        clean_chunk = chunk.strip()
        if not clean_chunk:
            continue
        url = (
            "https://translate.google.com/translate_tts?ie=UTF-8&tl=ur&client=tw-ob&q="
            + urllib.parse.quote(clean_chunk)
        )
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}
        )
        with urllib.request.urlopen(req, timeout=12) as resp:
            if resp.status == 200:
                payload = resp.read()
                if payload:
                    audio_chunks.append(payload)
            else:
                raise RuntimeError(f"Google TTS returned status {resp.status}")

    combined = b"".join(audio_chunks)
    if not combined or len(combined) < 32:
        raise ValueError("Google TTS fallback returned empty audio payload")
    return combined


async def synthesize_urdu_tts(
    text: str,
    requested_voice: Optional[str] = None,
    max_attempts: int = MAX_TTS_ATTEMPTS,
    initial_delay: float = INITIAL_RETRY_DELAY_SEC,
    backoff_factor: float = BACKOFF_FACTOR,
) -> Tuple[bytes, str, str]:
    """
    Synthesizes Urdu speech with automatic retry and multi-tier fallback:
      1. Edge TTS with primary voice (ur-PK-AsadNeural or requested voice)
      2. Edge TTS with alternate voice (ur-PK-UzmaNeural)
      3. Google Translate HTTPS fallback if Edge TTS WebSocket is blocked / fails
    Returns:
      (audio_bytes, voice_used, provider_name)
    """
    primary_voice = requested_voice if requested_voice in ALLOWED_URDU_VOICES else DEFAULT_VOICE
    fallback_voice = FALLBACK_VOICE if primary_voice == DEFAULT_VOICE else DEFAULT_VOICE

    # Sequence of Edge TTS voices to try: Primary -> Fallback -> Fallback
    voice_sequence = [primary_voice, fallback_voice, fallback_voice]

    last_error: Optional[Exception] = None
    delay = initial_delay

    # Tier 1 & 2: Edge TTS with retry and voice fallback
    for attempt_idx in range(1, max_attempts + 1):
        current_voice = voice_sequence[min(attempt_idx - 1, len(voice_sequence) - 1)]
        is_fallback = (current_voice != primary_voice)

        logger.info(
            f"Edge TTS Urdu attempt {attempt_idx}/{max_attempts} using voice '{current_voice}'"
            f"{' (fallback voice)' if is_fallback else ''} for text length {len(text)}."
        )

        try:
            audio_bytes = await asyncio.wait_for(
                _synthesize_edge_attempt(text, current_voice),
                timeout=PER_ATTEMPT_TIMEOUT_SEC
            )
            logger.info(
                f"Successfully generated Urdu audio ({len(audio_bytes)} bytes) using Edge TTS voice '{current_voice}' on attempt {attempt_idx}."
            )
            return audio_bytes, current_voice, "edge-tts"

        except Exception as exc:
            last_error = exc
            error_type = exc.__class__.__name__
            logger.warning(
                f"Edge TTS attempt {attempt_idx}/{max_attempts} failed with voice '{current_voice}': "
                f"[{error_type}] {exc}."
            )

            # If more Edge TTS attempts remain, apply backoff delay
            if attempt_idx < max_attempts:
                next_voice = voice_sequence[min(attempt_idx, len(voice_sequence) - 1)]
                logger.info(
                    f"Waiting {delay:.2f}s before attempt {attempt_idx + 1} (target voice: '{next_voice}')."
                )
                await asyncio.sleep(delay)
                delay *= backoff_factor

    # Tier 3: Edge TTS failed across all retries; engage Google Translate HTTPS fallback
    logger.warning(
        f"All {max_attempts} Edge TTS attempts failed. Engaging Tier 3 Fallback (Google Translate TTS HTTPS). "
        f"Edge TTS last error: [{last_error.__class__.__name__}] {last_error}"
    )

    try:
        loop = asyncio.get_running_loop()
        fallback_audio = await loop.run_in_executor(None, _synthesize_google_fallback, text)
        logger.info(
            f"Successfully generated Urdu audio ({len(fallback_audio)} bytes) using Tier 3 Google TTS Fallback."
        )
        return fallback_audio, "ur-Google-TTS", "google-tts-fallback"
    except Exception as fallback_exc:
        logger.error(
            f"Tier 3 Google TTS Fallback also failed: [{fallback_exc.__class__.__name__}] {fallback_exc}"
        )

    # Both primary Edge TTS and secondary fallback failed
    raise HTTPException(
        status_code=status.HTTP_502_BAD_GATEWAY,
        detail=(
            "Urdu speech service is temporarily unavailable. "
            "Both primary Edge TTS and secondary speech services could not connect. "
            "Please check network connection and try again."
        )
    )


@router.post(
    "/urdu",
    summary="Generate Urdu speech audio using Edge TTS with fallback",
    description="Synthesizes Urdu medicine information into MP3 audio via edge-tts with automatic retry, voice fallback, and HTTPS fallback.",
    response_class=Response,
    responses={
        200: {
            "content": {"audio/mpeg": {}},
            "description": "MP3 audio stream"
        },
        400: {"description": "Invalid input or empty text"},
        502: {"description": "Upstream speech service error"},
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

    audio_bytes, used_voice, provider = await synthesize_urdu_tts(
        text=clean_text,
        requested_voice=request.voice
    )

    return Response(
        content=audio_bytes,
        media_type="audio/mpeg",
        headers={
            "Content-Disposition": 'inline; filename="urdu_speech.mp3"',
            "Cache-Control": "no-cache",
            "X-TTS-Voice": used_voice,
            "X-TTS-Provider": provider,
        }
    )
