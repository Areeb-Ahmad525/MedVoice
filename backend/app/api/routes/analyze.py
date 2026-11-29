import logging

from fastapi import APIRouter, UploadFile, File, status
from fastapi.responses import JSONResponse

from ...core.config import settings
from ...schemas.analysis import AnalyzeSuccessResponse
from ...schemas.response import ErrorResponse
from ...services.gemini_service import gemini_service, GeminiServiceError
from ...services.image_service import image_service, ImageValidationError
from ...services.reference_service import reference_service

logger = logging.getLogger("medvoice.analyze")

router = APIRouter(tags=["Analyze"])


def _error(status_code: int, message: str, error_code: str) -> JSONResponse:
    return JSONResponse(
        status_code=status_code,
        content=ErrorResponse(success=False, message=message, error_code=error_code).model_dump(),
    )


async def _read_limited(file: UploadFile) -> bytes:
    """Reads the upload in 1 MB chunks and stops as soon as the size limit is exceeded."""
    chunk_size = 1024 * 1024
    contents = bytearray()
    while True:
        chunk = await file.read(chunk_size)
        if not chunk:
            break
        contents.extend(chunk)
        if len(contents) > settings.MAX_UPLOAD_SIZE_BYTES:
            max_mb = settings.MAX_UPLOAD_SIZE_BYTES / (1024 * 1024)
            raise ImageValidationError(
                message=f"Image size exceeds the maximum limit of {max_mb:.0f} MB.",
                status_code=413,
                error_code="FILE_TOO_LARGE",
            )
    return bytes(contents)


@router.post(
    "/analyze",
    response_model=AnalyzeSuccessResponse,
    responses={
        400: {"model": ErrorResponse, "description": "Invalid, empty or corrupted image"},
        413: {"model": ErrorResponse, "description": "Image exceeds size limit"},
        422: {"model": ErrorResponse, "description": "Label not readable - ask the user to retake the photo"},
        429: {"model": ErrorResponse, "description": "AI service rate limit reached"},
        502: {"model": ErrorResponse, "description": "AI service failure"},
        504: {"model": ErrorResponse, "description": "AI service timed out"},
    },
    summary="Analyze a medicine packaging photo",
    description=(
        "Validates the image (same checks as /api/upload), sends it to Gemini in ONE request, "
        "and returns the structured medicine information in English and Urdu."
    ),
)
async def analyze_medicine_image(
    file: UploadFile = File(..., description="Medicine packaging image (JPG, JPEG, PNG, max 10MB)")
):
    if not file or not file.filename:
        return _error(status.HTTP_400_BAD_REQUEST, "No file was submitted or file has no filename.", "MISSING_FILE")

    try:
        contents = await _read_limited(file)

        # Reuse Module 2 validation: size, extension, MIME type, magic bytes, Pillow integrity
        metadata = image_service.validate_and_process_image(
            file_bytes=contents,
            original_filename=file.filename,
            declared_content_type=file.content_type,
        )

        analysis = await gemini_service.analyze_image(contents)

        if not analysis.readable:
            return _error(
                status.HTTP_422_UNPROCESSABLE_ENTITY,
                analysis.notes or "The label could not be read. Please retake the photo in good light.",
                "LABEL_NOT_READABLE",
            )

                # Cross-check what Gemini read against our reference list (fast, local, no API call)
        verification = reference_service.verify(analysis)

        return AnalyzeSuccessResponse(data=analysis, image=metadata, verification=verification)

    except ImageValidationError as exc:
        return _error(exc.status_code, exc.message, exc.error_code)
    except GeminiServiceError as exc:
        return _error(exc.status_code, exc.message, exc.error_code)
    except Exception:
        # Log the traceback on the server; never expose it to the client.
        logger.exception("Unexpected error while analyzing image")
        return _error(
            status.HTTP_500_INTERNAL_SERVER_ERROR,
            "An unexpected server error occurred while analyzing the image.",
            "INTERNAL_SERVER_ERROR",
        )
    finally:
        await file.close()