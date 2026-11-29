import io
from unittest.mock import patch
from fastapi.testclient import TestClient


def test_root_endpoint(client: TestClient):
    """Test root endpoint returns service metadata."""
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["service"] == "MedVoice Backend API"
    assert data["status"] == "online"
    assert "health_check" in data


def test_health_endpoint(client: TestClient):
    """Test health check returns expected status and service name."""
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data == {
        "status": "healthy",
        "service": "MedVoice Backend"
    }


def test_valid_jpeg_upload(client: TestClient, valid_jpeg_bytes: bytes):
    """Test uploading a valid JPEG medicine packaging image."""
    files = {
        "file": ("medicine_box.jpg", io.BytesIO(valid_jpeg_bytes), "image/jpeg")
    }
    response = client.post("/api/upload", files=files)
    assert response.status_code == 200
    json_data = response.json()
    assert json_data["success"] is True
    assert json_data["message"] == "Image uploaded and validated successfully."
    
    metadata = json_data["data"]
    assert metadata["content_type"] == "image/jpeg"
    assert metadata["format"] == "JPEG"
    assert metadata["width"] == 320
    assert metadata["height"] == 240
    assert metadata["size_bytes"] == len(valid_jpeg_bytes)
    assert metadata["filename"].startswith("med_")
    assert metadata["filename"].endswith(".jpg")
    # Verify original filename was NOT exposed as stored filename
    assert metadata["filename"] != "medicine_box.jpg"


def test_valid_png_upload(client: TestClient, valid_png_bytes: bytes):
    """Test uploading a valid PNG medicine blister image."""
    files = {
        "file": ("panadol_strip.png", io.BytesIO(valid_png_bytes), "image/png")
    }
    response = client.post("/api/upload", files=files)
    assert response.status_code == 200
    json_data = response.json()
    assert json_data["success"] is True
    
    metadata = json_data["data"]
    assert metadata["content_type"] == "image/png"
    assert metadata["format"] == "PNG"
    assert metadata["width"] == 400
    assert metadata["height"] == 300
    assert metadata["filename"].startswith("med_")
    assert metadata["filename"].endswith(".png")


def test_invalid_extension(client: TestClient, fake_txt_bytes: bytes):
    """Test rejecting unsupported file extensions like .txt."""
    files = {
        "file": ("prescription.txt", io.BytesIO(fake_txt_bytes), "text/plain")
    }
    response = client.post("/api/upload", files=files)
    assert response.status_code == 400
    json_data = response.json()
    assert json_data["success"] is False
    assert "Unsupported file extension" in json_data["message"]
    assert json_data["error_code"] == "INVALID_EXTENSION"


def test_disguised_file_fails_magic_bytes(client: TestClient, fake_txt_bytes: bytes):
    """Test that a text file disguised as .jpg fails content validation."""
    files = {
        "file": ("fake_medicine.jpg", io.BytesIO(fake_txt_bytes), "image/jpeg")
    }
    response = client.post("/api/upload", files=files)
    assert response.status_code == 400
    json_data = response.json()
    assert json_data["success"] is False
    assert "signature does not match" in json_data["message"]
    assert json_data["error_code"] == "INVALID_MAGIC_BYTES"


def test_empty_file_upload(client: TestClient):
    """Test that uploading an empty 0-byte file is rejected."""
    files = {
        "file": ("empty.jpg", io.BytesIO(b""), "image/jpeg")
    }
    response = client.post("/api/upload", files=files)
    assert response.status_code == 400
    json_data = response.json()
    assert json_data["success"] is False
    assert "empty" in json_data["message"].lower()
    assert json_data["error_code"] == "EMPTY_FILE"


def test_corrupted_image(client: TestClient, corrupted_image_bytes: bytes):
    """Test that an image with valid headers but corrupted body is rejected."""
    files = {
        "file": ("corrupt.jpg", io.BytesIO(corrupted_image_bytes), "image/jpeg")
    }
    response = client.post("/api/upload", files=files)
    assert response.status_code == 400
    json_data = response.json()
    assert json_data["success"] is False
    assert "corrupted" in json_data["message"].lower()
    assert json_data["error_code"] == "CORRUPTED_IMAGE"


def test_tiny_image_dimensions_rejected(client: TestClient, tiny_image_bytes: bytes):
    """Test that an image below safe medical recognition dimensions is rejected."""
    files = {
        "file": ("tiny.png", io.BytesIO(tiny_image_bytes), "image/png")
    }
    response = client.post("/api/upload", files=files)
    assert response.status_code == 400
    json_data = response.json()
    assert json_data["success"] is False
    assert "too small" in json_data["message"].lower()
    assert json_data["error_code"] == "IMAGE_TOO_SMALL"


def test_oversized_file_upload(client: TestClient, valid_jpeg_bytes: bytes):
    """Test that files exceeding MAX_UPLOAD_SIZE_BYTES return 413 Payload Too Large."""
    # Temporarily set MAX_UPLOAD_SIZE_BYTES to 100 bytes to test the threshold cleanly
    with patch("app.core.config.settings.MAX_UPLOAD_SIZE_BYTES", 100):
        with patch("app.api.routes.upload.settings.MAX_UPLOAD_SIZE_BYTES", 100):
            files = {
                "file": ("large.jpg", io.BytesIO(valid_jpeg_bytes), "image/jpeg")
            }
            response = client.post("/api/upload", files=files)
            assert response.status_code == 413
            json_data = response.json()
            assert json_data["success"] is False
            assert "exceeds" in json_data["message"].lower()
            assert json_data["error_code"] == "FILE_TOO_LARGE"


def test_missing_file_form_field(client: TestClient):
    """Test request without multipart file field returns standardized 400 validation error."""
    response = client.post("/api/upload", data={"name": "test"})
    assert response.status_code == 400
    json_data = response.json()
    assert json_data["success"] is False
    assert json_data["error_code"] == "VALIDATION_ERROR"


def test_cors_preflight(client: TestClient):
    """Test that CORS preflight request from allowed origin returns proper headers."""
    headers = {
        "Origin": "http://localhost:5173",
        "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers": "content-type"
    }
    response = client.options("/api/upload", headers=headers)
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"
