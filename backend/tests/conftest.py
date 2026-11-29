import io
import pytest
from PIL import Image
from fastapi.testclient import TestClient
from app.main import app


@pytest.fixture(scope="module")
def client():
    """Provides a TestClient instance for API tests."""
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def valid_jpeg_bytes() -> bytes:
    """Generates a valid JPEG image in memory."""
    stream = io.BytesIO()
    img = Image.new("RGB", (320, 240), color=(15, 76, 92))
    img.save(stream, format="JPEG", quality=90)
    return stream.getvalue()


@pytest.fixture
def valid_png_bytes() -> bytes:
    """Generates a valid PNG image in memory."""
    stream = io.BytesIO()
    img = Image.new("RGBA", (400, 300), color=(56, 189, 248, 255))
    img.save(stream, format="PNG")
    return stream.getvalue()


@pytest.fixture
def tiny_image_bytes() -> bytes:
    """Generates an image with dimensions below safe threshold (< 10px)."""
    stream = io.BytesIO()
    img = Image.new("RGB", (5, 5), color=(255, 0, 0))
    img.save(stream, format="PNG")
    return stream.getvalue()


@pytest.fixture
def corrupted_image_bytes() -> bytes:
    """Generates invalid bytes disguised with JPEG magic bytes."""
    # FF D8 FF followed by invalid/truncated payload
    return b"\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01\x01\x00\x60\x00\x60\x00\x00CORRUPTED_STREAM_PAYLOAD_GARBAGE"


@pytest.fixture
def fake_txt_bytes() -> bytes:
    """Non-image text file bytes."""
    return b"This is a text document, not a medicine packaging image."
