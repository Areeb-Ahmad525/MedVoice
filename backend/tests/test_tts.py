import pytest
from unittest.mock import patch, MagicMock, AsyncMock
from fastapi.testclient import TestClient
from edge_tts.exceptions import ConnectionClosedBeforeAudio, WebSocketError


def test_missing_text_field(client: TestClient):
    """Test validation fails when text field is not provided."""
    response = client.post("/api/tts/urdu", json={})
    assert response.status_code in (400, 422)


def test_empty_text_validation(client: TestClient):
    """Test validation fails when text is empty string."""
    response = client.post("/api/tts/urdu", json={"text": ""})
    assert response.status_code in (400, 422)


def test_whitespace_only_text_validation(client: TestClient):
    """Test validation fails when text is whitespace only."""
    response = client.post("/api/tts/urdu", json={"text": "    "})
    assert response.status_code == 400
    assert "Text cannot be empty" in response.json().get("detail", "")


def test_text_exceeding_max_length(client: TestClient):
    """Test validation fails when text exceeds 4000 characters."""
    long_text = "یہ ایک دوا ہے " * 400
    assert len(long_text) > 4000
    response = client.post("/api/tts/urdu", json={"text": long_text})
    assert response.status_code in (400, 422)


@patch("edge_tts.Communicate")
def test_successful_urdu_tts_generation_with_default_voice(mock_communicate_cls, client: TestClient):
    """Test successful Urdu TTS synthesis returns 200 with ur-PK-AsadNeural as default."""
    sample_mp3_data = b"\xff\xfb\x90\x00SAMPLE_ASAD_MP3_AUDIO_DATA_VALID"

    async def fake_stream():
        yield {"type": "audio", "data": sample_mp3_data}

    mock_instance = MagicMock()
    mock_instance.stream = fake_stream
    mock_communicate_cls.return_value = mock_instance

    response = client.post(
        "/api/tts/urdu",
        json={"text": "پیناڈول 500 ملی گرام درد اور بخار کے لیے۔"}
    )

    assert response.status_code == 200
    assert response.headers["content-type"] == "audio/mpeg"
    assert response.headers["x-tts-voice"] == "ur-PK-AsadNeural"
    assert response.headers["x-tts-provider"] == "edge-tts"
    assert response.content == sample_mp3_data
    mock_communicate_cls.assert_called_once()
    assert mock_communicate_cls.call_args.kwargs["voice"] == "ur-PK-AsadNeural"


@patch("edge_tts.Communicate")
def test_explicit_selection_of_uzma_voice(mock_communicate_cls, client: TestClient):
    """Test that ur-PK-UzmaNeural can be explicitly selected."""
    sample_mp3_data = b"\xff\xfb\x90\x00UZMA_VOICE_AUDIO_DATA_VALID_123"

    async def fake_stream():
        yield {"type": "audio", "data": sample_mp3_data}

    mock_instance = MagicMock()
    mock_instance.stream = fake_stream
    mock_communicate_cls.return_value = mock_instance

    response = client.post(
        "/api/tts/urdu",
        json={
            "text": "پیناڈول ایکسٹرا",
            "voice": "ur-PK-UzmaNeural"
        }
    )

    assert response.status_code == 200
    assert response.headers["x-tts-voice"] == "ur-PK-UzmaNeural"
    assert response.headers["x-tts-provider"] == "edge-tts"
    assert mock_communicate_cls.call_args.kwargs["voice"] == "ur-PK-UzmaNeural"


@patch("asyncio.sleep", new_callable=AsyncMock)
@patch("edge_tts.Communicate")
def test_voice_fallback_from_asad_to_uzma_on_connection_closed(
    mock_communicate_cls, mock_sleep, client: TestClient
):
    """
    Test that when ur-PK-AsadNeural fails with ConnectionClosedBeforeAudio,
    the endpoint automatically falls back to ur-PK-UzmaNeural and succeeds.
    """
    sample_mp3_data = b"\xff\xfb\x90\x00FALLBACK_UZMA_AUDIO_STREAM_DATA"

    # Attempt 1 (Asad) raises ConnectionClosedBeforeAudio
    def stream_attempt_1():
        raise ConnectionClosedBeforeAudio("The service closed the connection before sending any audio (close code 1006)")

    # Attempt 2 (Uzma) succeeds
    async def stream_attempt_2():
        yield {"type": "audio", "data": sample_mp3_data}

    instance_1 = MagicMock()
    instance_1.stream = stream_attempt_1

    instance_2 = MagicMock()
    instance_2.stream = stream_attempt_2

    mock_communicate_cls.side_effect = [instance_1, instance_2]

    response = client.post(
        "/api/tts/urdu",
        json={"text": "پیناڈول گولی"}
    )

    assert response.status_code == 200
    assert response.headers["content-type"] == "audio/mpeg"
    assert response.headers["x-tts-voice"] == "ur-PK-UzmaNeural"
    assert response.headers["x-tts-provider"] == "edge-tts"
    assert response.content == sample_mp3_data

    # Verify Communicate was called with Asad, then Uzma
    assert mock_communicate_cls.call_count == 2
    assert mock_communicate_cls.call_args_list[0].kwargs["voice"] == "ur-PK-AsadNeural"
    assert mock_communicate_cls.call_args_list[1].kwargs["voice"] == "ur-PK-UzmaNeural"
    mock_sleep.assert_called_once()


@patch("asyncio.sleep", new_callable=AsyncMock)
@patch("edge_tts.Communicate")
def test_retry_on_transient_error_and_succeed(
    mock_communicate_cls, mock_sleep, client: TestClient
):
    """
    Test retry on transient network/WebSocket error.
    Attempt 1 fails with WebSocketError, Attempt 2 succeeds.
    """
    sample_mp3_data = b"\xff\xfb\x90\x00RETRY_SUCCESS_AUDIO_STREAM_DATA_LONG"

    def stream_attempt_1():
        raise WebSocketError("Connection reset by peer")

    async def stream_attempt_2():
        yield {"type": "audio", "data": sample_mp3_data}

    instance_1 = MagicMock()
    instance_1.stream = stream_attempt_1

    instance_2 = MagicMock()
    instance_2.stream = stream_attempt_2

    mock_communicate_cls.side_effect = [instance_1, instance_2]

    response = client.post(
        "/api/tts/urdu",
        json={"text": "پیناڈول 500 ملی گرام"}
    )

    assert response.status_code == 200
    assert response.content == sample_mp3_data
    assert mock_communicate_cls.call_count == 2
    mock_sleep.assert_called_once()


@patch("app.api.routes.tts._synthesize_google_fallback")
@patch("asyncio.sleep", new_callable=AsyncMock)
@patch("edge_tts.Communicate")
def test_tier3_google_fallback_engaged_when_edge_tts_fails(
    mock_communicate_cls, mock_sleep, mock_google_fallback, client: TestClient
):
    """
    Test that when all Edge TTS retries fail (e.g. WebSocket 1006 on blocked network),
    the endpoint automatically engages Tier 3 Google TTS fallback and returns 200 OK.
    """
    google_audio = b"\xff\xfb\x90\x00GOOGLE_TTS_FALLBACK_AUDIO_DATA_VALID"
    mock_google_fallback.return_value = google_audio

    def stream_failing():
        raise ConnectionClosedBeforeAudio("The service closed the connection before sending any audio (close code 1006)")

    mock_instance = MagicMock()
    mock_instance.stream = stream_failing
    mock_communicate_cls.return_value = mock_instance

    response = client.post(
        "/api/tts/urdu",
        json={"text": "پیناڈول ایکسٹرا"}
    )

    assert response.status_code == 200
    assert response.headers["content-type"] == "audio/mpeg"
    assert response.headers["x-tts-provider"] == "google-tts-fallback"
    assert response.headers["x-tts-voice"] == "ur-Google-TTS"
    assert response.content == google_audio
    assert mock_communicate_cls.call_count == 3
    mock_google_fallback.assert_called_once_with("پیناڈول ایکسٹرا")


@patch("app.api.routes.tts._synthesize_google_fallback")
@patch("asyncio.sleep", new_callable=AsyncMock)
@patch("edge_tts.Communicate")
def test_both_edge_and_google_fallback_fail_returns_502(
    mock_communicate_cls, mock_sleep, mock_google_fallback, client: TestClient
):
    """
    Test that if both Edge TTS and Google fallback fail (e.g. machine completely offline),
    the endpoint returns HTTP 502 with a clear, helpful message.
    """
    mock_google_fallback.side_effect = RuntimeError("Network unreachable")

    def stream_failing():
        raise ConnectionClosedBeforeAudio("The service closed the connection before sending any audio (close code 1006)")

    mock_instance = MagicMock()
    mock_instance.stream = stream_failing
    mock_communicate_cls.return_value = mock_instance

    response = client.post(
        "/api/tts/urdu",
        json={"text": "پیناڈول ایکسٹرا"}
    )

    assert response.status_code == 502
    data = response.json()
    assert "temporarily unavailable" in data.get("detail", "").lower()
    assert mock_communicate_cls.call_count == 3
    mock_google_fallback.assert_called_once()
