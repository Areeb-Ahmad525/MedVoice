# MedVoice — Backend API (Module 2)

FastAPI-powered backend service for **MedVoice**, an AI-powered medicine packaging information and accessibility assistant. 

Module 2 provides secure image upload ingestion, cryptographic filename generation, multi-stage content validation (magic bytes, Pillow decoder integrity, dimension safety boundaries), and preparation for Gemini AI vision integration in Module 3.

---

## 1. Technology Requirements

- **Language**: Python 3.10+ (Tested on Python 3.14)
- **Web Framework**: FastAPI
- **ASGI Server**: Uvicorn
- **Data Validation & Settings**: Pydantic v2 & Pydantic-Settings
- **Image Processing & Safety**: Pillow (PIL)
- **Multipart Form Parser**: Python-Multipart
- **Testing**: Pytest & HTTPX

---

## 2. Directory Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                     # FastAPI application factory, CORS, exception handlers
│   ├── api/
│   │   ├── __init__.py
│   │   └── routes/
│   │       ├── __init__.py
│   │       ├── health.py           # GET /api/health
│   │       └── upload.py           # POST /api/upload
│   ├── core/
│   │   ├── __init__.py
│   │   └── config.py               # Pydantic BaseSettings environment config
│   ├── schemas/
│   │   ├── __init__.py
│   │   └── response.py             # Standard JSON response schemas
│   ├── services/
│   │   ├── __init__.py
│   │   └── image_service.py        # Pillow validation, dimensions, safe filename logic
│   └── utils/
│       ├── __init__.py
│       └── validators.py           # Magic bytes and extension validation
├── tests/
│   ├── __init__.py
│   ├── conftest.py                 # Pytest test fixtures and memory images
│   └── test_api.py                 # 12 automated unit and integration tests
├── uploads/
│   └── .gitkeep                    # Controlled upload storage directory
├── venv/                           # Python virtual environment (ignored in git)
├── .env                            # Local environment configuration
├── .env.example                    # Example configuration template
├── .gitignore                      # Git exclusion rules
├── requirements.txt                # Production and development dependencies
└── README.md                       # Backend documentation
```

---

## 3. Environment Variables

Configuration is managed via `backend/.env` using Pydantic Settings:

| Variable | Default Value | Description |
|---|---|---|
| `BACKEND_HOST` | `127.0.0.1` | Network interface for Uvicorn |
| `BACKEND_PORT` | `8000` | Port for Uvicorn |
| `ENVIRONMENT` | `development` | Environment mode (`development` / `production`) |
| `CORS_ORIGINS` | `["http://localhost:5173","http://127.0.0.1:5173","http://localhost:3000"]` | Allowed frontend origins |
| `MAX_UPLOAD_SIZE_BYTES` | `10485760` (10 MB) | Maximum permitted file size in bytes |
| `UPLOAD_DIR` | `uploads` | Folder for storing processed files |

---

## 4. Setup & Installation (Windows PowerShell)

### Step 1: Open Terminal in the `backend/` directory
```powershell
cd backend
```

### Step 2: Create a Virtual Environment
```powershell
python -m venv venv
```

### Step 3: Activate the Virtual Environment
```powershell
.\venv\Scripts\Activate.ps1
```

*(Note: If PowerShell execution policy restricts script execution, run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` in your session).*

### Step 4: Install Dependencies
```powershell
pip install -r requirements.txt
```

### Step 5: Configure Environment
Copy the example environment file:
```powershell
Copy-Item .env.example .env
```

---

## 5. Running the Backend Server

Start the Uvicorn ASGI server:

```powershell
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Or run directly using Python:
```powershell
python -m app.main
```

- **API Base URL**: `http://127.0.0.1:8000`
- **Interactive Swagger Documentation**: `http://127.0.0.1:8000/docs`
- **Alternative ReDoc Documentation**: `http://127.0.0.1:8000/redoc`

---

## 6. API Endpoints

### A. Health Check
- **Method**: `GET`
- **Path**: `/api/health`
- **Description**: Verifies backend service availability.
- **Example Request**:
  ```powershell
  curl.exe -X GET http://127.0.0.1:8000/api/health
  ```
- **Example Response (`200 OK`)**:
  ```json
  {
    "status": "healthy",
    "service": "MedVoice Backend"
  }
  ```

---

### B. Image Upload & Validation
- **Method**: `POST`
- **Path**: `/api/upload`
- **Content-Type**: `multipart/form-data`
- **Field Name**: `file` (JPG, JPEG, PNG, max 10MB)
- **Description**: Validates image readability, dimensions, and magic bytes signature; generates safe unique tokens.
- **Example Request**:
  ```powershell
  curl.exe -X POST http://127.0.0.1:8000/api/upload -F "file=@packaging_photo.jpg;type=image/jpeg"
  ```
- **Example Success Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "message": "Image uploaded and validated successfully.",
    "data": {
      "filename": "med_a1b2c3d4e5f60718.jpg",
      "content_type": "image/jpeg",
      "size_bytes": 123456,
      "width": 1200,
      "height": 1600,
      "format": "JPEG"
    }
  }
  ```
- **Example Error Responses**:
  - `400 Bad Request` (Empty file, invalid format, corrupted file, or tiny image):
    ```json
    {
      "success": false,
      "message": "File content signature does not match a valid JPG or PNG image.",
      "error_code": "INVALID_MAGIC_BYTES",
      "details": null
    }
    ```
  - `413 Content Too Large` (> 10MB):
    ```json
    {
      "success": false,
      "message": "Image size exceeds the maximum limit of 10 MB.",
      "error_code": "FILE_TOO_LARGE",
      "details": null
    }
    ```

---

## 7. Automated Testing with Pytest

Run the comprehensive 12-test suite:

```powershell
pytest tests/ -v
```

### Coverage Highlights:
- Root & health check endpoints.
- Valid JPEG and PNG ingestion.
- Rejection of invalid extensions (`.txt`, `.pdf`).
- Detection and rejection of disguised files (magic byte inspection).
- Empty upload handling (0-byte payload).
- Corrupted image inspection with Pillow.
- Dangerous and tiny dimension boundary validation (<10px or >10000px).
- Strict 10MB payload size limit enforcement.
- Standardized validation error formatting.
- CORS preflight OPTIONS headers.
