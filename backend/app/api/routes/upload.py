from fastapi import APIRouter, UploadFile, File, status
from fastapi.responses import JSONResponse
from ...schemas.response import UploadSuccessResponse, ErrorResponse
from ...services.image_service import image_service, ImageValidationError
from ...core.config import settings

router = APIRouter(tags=["Upload"])


@router.post(
    "/upload",
    response_model=UploadSuccessResponse,
    responses={
        400: {"model": ErrorResponse, "description": "Validation failure, empty, or corrupted image"},
        413: {"model": ErrorResponse, "description": "Image exceeds size limit"},
        500: {"model": ErrorResponse, "description": "Internal server processing failure"},
    },
    summary="Upload and Validate Medicine Image",
    description="Uploads a medicine packaging image (JPG, JPEG, PNG), validates file size (max 10MB), checks image integrity with Pillow, and generates safe metadata ready for Gemini AI recognition in Module 3."
)
async def upload_medicine_image(
    file: UploadFile = File(..., description="Medicine packaging image (JPG, JPEG, PNG, max 10MB)")
):
    """
    Handles medicine image uploads from multipart/form-data.
    Safely reads file contents up to MAX_UPLOAD_SIZE_BYTES and performs full image validation.
    """
    if not file or not file.filename:
        return JSONResponse(
            status_code=status.HTTP_400_BAD_REQUEST,
            content=ErrorResponse(
                success=False,
                message="No file was submitted or file has no filename.",
                error_code="MISSING_FILE"
            ).model_dump()
        )

    try:
        # Read file chunks with size limit guard to prevent memory exhaustion
        chunk_size = 1024 * 1024  # 1MB
        contents = bytearray()
        total_read = 0

        while True:
            chunk = await file.read(chunk_size)
            if not chunk:
                break
            total_read += len(chunk)
            if total_read > settings.MAX_UPLOAD_SIZE_BYTES:
                max_mb = settings.MAX_UPLOAD_SIZE_BYTES / (1024 * 1024)
                return JSONResponse(
                    status_code=status.HTTP_413_CONTENT_TOO_LARGE,
                    content=ErrorResponse(
                        success=False,
                        message=f"Image size exceeds the maximum limit of {max_mb:.0f} MB.",
                        error_code="FILE_TOO_LARGE"
                    ).model_dump()
                )
            contents.extend(chunk)

        # Validate with image service
        metadata = image_service.validate_and_process_image(
            file_bytes=bytes(contents),
            original_filename=file.filename,
            declared_content_type=file.content_type
        )

        return UploadSuccessResponse(
            success=True,
            message="Image uploaded and validated successfully.",
            data=metadata
        )

    except ImageValidationError as exc:
        return JSONResponse(
            status_code=exc.status_code,
            content=ErrorResponse(
                success=False,
                message=exc.message,
                error_code=exc.error_code
            ).model_dump()
        )
    except Exception as exc:
        # Avoid exposing stack traces or filesystem paths to client
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content=ErrorResponse(
                success=False,
                message="An unexpected server error occurred while processing the image.",
                error_code="INTERNAL_SERVER_ERROR"
            ).model_dump()
        )
    finally:
        await file.close()
