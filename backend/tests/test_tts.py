import pytest
from unittest.mock import patch, MagicMock
from fastapi.testclient import TestClient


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
def test_successful_urdu_tts_generation(mock_communicate_cls, client: TestClient):
    """Test successful Urdu TTS synthesis returns 200 with audio/mpeg."""
    sample_mp3_data = b"\xff\xfb\x90\x00SAMPLE_MP3_AUDIO_STREAM_DATA"

    async def fake_stream():
        yield {"type": "audio", "data": sample_mp3_data[:10]}
        yield {"type": "audio", "data": sample_mp3_data[10:]}

    mock_instance = MagicMock()
    mock_instance.stream = fake_stream
    mock_communicate_cls.return_value = mock_instance

    response = client.post(
        "/api/tts/urdu",
        json={"text": "پیناڈول 500 ملی گرام درد اور بخار کے لیے۔"}
    )

    assert response.status_code == 200
    assert response.headers["content-type"] == "audio/mpeg"
    assert response.content == sample_mp3_data
    mock_communicate_cls.assert_called_once_with(
        text="پیناڈول 500 ملی گرام درد اور بخار کے لیے۔",
        voice="ur-PK-UzmaNeural"
    )


@patch("edge_tts.Communicate")
def test_alternative_urdu_voice_selection(mock_communicate_cls, client: TestClient):
    """Test that ur-PK-AsadNeural can be selected."""
    async def fake_stream():
        yield {"type": "audio", "data": b"ASAD_VOICE_AUDIO"}

    mock_instance = MagicMock()
    mock_instance.stream = fake_stream
    mock_communicate_cls.return_value = mock_instance

    response = client.post(
        "/api/tts/urdu",
        json={
            "text": "پیناڈول ایکسٹرا",
            "voice": "ur-PK-AsadNeural"
        }
    )

    assert response.status_code == 200
    mock_communicate_cls.assert_called_once_with(
        text="پیناڈول ایکسٹرا",
        voice="ur-PK-AsadNeural"
    )


@patch("edge_tts.Communicate")
def test_unknown_voice_falls_back_to_default(mock_communicate_cls, client: TestClient):
    """Test that an unknown voice name safely falls back to ur-PK-UzmaNeural."""
    async def fake_stream():
        yield {"type": "audio", "data": b"FALLBACK_VOICE_AUDIO"}

    mock_instance = MagicMock()
    mock_instance.stream = fake_stream
    mock_communicate_cls.return_value = mock_instance

    response = client.post(
        "/api/tts/urdu",
        json={
            "text": "پیناڈول ایکسٹرا",
            "voice": "non-existent-voice"
        }
    )

    assert response.status_code == 200
    mock_communicate_cls.assert_called_once_with(
        text="پیناڈول ایکسٹرا",
        voice="ur-PK-UzmaNeural"
    )


@patch("edge_tts.Communicate")
def test_upstream_edge_tts_failure(mock_communicate_cls, client: TestClient):
    """Test that upstream edge-tts failures return HTTP 502 with informative message."""
    mock_communicate_cls.side_effect = RuntimeError("Edge TTS WebSocket connection timeout")

    response = client.post(
        "/api/tts/urdu",
        json={"text": "پیناڈول ایکسٹرا"}
    )

    assert response.status_code == 502
    assert "Failed to generate Urdu audio" in response.json().get("detail", "")
