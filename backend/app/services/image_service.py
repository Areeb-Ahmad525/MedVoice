import io
import uuid
from pathlib import Path
from typing import Tuple, Optional
from PIL import Image, UnidentifiedImageError
from ..core.config import settings
from ..schemas.response import ImageMetadata
from ..utils.validators import (
    validate_file_extension,
    validate_content_type,
    inspect_magic_bytes
)


class ImageValidationError(Exception):
    """Custom exception raised for image validation or processing failures."""
    def __init__(self, message: str, status_code: int = 400, error_code: str = "IMAGE_VALIDATION_ERROR"):
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.error_code = error_code


class ImageService:
    """Service handling image inspection, validation, sanitization and dimension checks."""

    @staticmethod
    def generate_secure_filename(detected_format: str) -> str:
        """
        Generates a unique, non-guessable, safe filename without trusting user input.
        """
        extension = ".jpg" if detected_format.upper() in ("JPEG", "JPG") else ".png"
        unique_token = uuid.uuid4().hex[:16]
        return f"med_{unique_token}{extension}"

    @classmethod
    def validate_and_process_image(
        cls,
        file_bytes: bytes,
        original_filename: Optional[str] = None,
        declared_content_type: Optional[str] = None
    ) -> ImageMetadata:
        """
        Validates the raw image bytes:
        - Checks non-empty bytes
        - Checks file size against configured limit
        - Verifies magic byte signature
        - Validates image integrity and decodability with Pillow
        - Enforces safe dimension bounds
        - Generates safe unique metadata without storing unnecessary files
        """
        # 1. Check empty upload
        file_size = len(file_bytes)
        if file_size == 0:
            raise ImageValidationError(
                message="Uploaded file is empty. Please provide a valid medicine image.",
                status_code=400,
                error_code="EMPTY_FILE"
            )

        # 2. Check maximum size
        if file_size > settings.MAX_UPLOAD_SIZE_BYTES:
            max_mb = settings.MAX_UPLOAD_SIZE_BYTES / (1024 * 1024)
            raise ImageValidationError(
                message=f"File exceeds maximum upload size limit of {max_mb:.0f} MB.",
                status_code=413,
                error_code="FILE_TOO_LARGE"
            )

        # 3. Check filename extension if provided
        if original_filename:
            is_valid_ext, ext = validate_file_extension(original_filename)
            if not is_valid_ext:
                raise ImageValidationError(
                    message=f"Unsupported file extension '{ext}'. Only JPG, JPEG, and PNG files are allowed.",
                    status_code=400,
                    error_code="INVALID_EXTENSION"
                )

        # 4. Check declared MIME type if provided
        if declared_content_type and not validate_content_type(declared_content_type):
            raise ImageValidationError(
                message=f"Unsupported media type '{declared_content_type}'. Allowed types are image/jpeg and image/png.",
                status_code=400,
                error_code="INVALID_MEDIA_TYPE"
            )

        # 5. Inspect magic bytes signature (reject disguised files)
        detected_magic_format = inspect_magic_bytes(file_bytes[:16])
        if not detected_magic_format:
            raise ImageValidationError(
                message="File content signature does not match a valid JPG or PNG image.",
                status_code=400,
                error_code="INVALID_MAGIC_BYTES"
            )

        # 6. Validate with Pillow
        stream = io.BytesIO(file_bytes)
        try:
            with Image.open(stream) as img:
                # verify() reads headers and checks integrity
                img.verify()
                format_detected = img.format
                
                # Check permitted PIL formats
                if format_detected not in settings.ALLOWED_PIL_FORMATS:
                    raise ImageValidationError(
                        message=f"Decoded image format '{format_detected}' is not supported. Use JPEG or PNG.",
                        status_code=400,
                        error_code="UNSUPPORTED_FORMAT"
                    )

            # Re-open stream because verify() closes or exhausts the stream
            stream.seek(0)
            with Image.open(stream) as img:
                width, height = img.size

                # Check safe dimension boundaries
                if width < settings.MIN_IMAGE_DIMENSION or height < settings.MIN_IMAGE_DIMENSION:
                    raise ImageValidationError(
                        message=f"Image dimensions ({width}x{height}) are too small for medical package recognition. Minimum is {settings.MIN_IMAGE_DIMENSION}x{settings.MIN_IMAGE_DIMENSION} pixels.",
                        status_code=400,
                        error_code="IMAGE_TOO_SMALL"
                    )

                if width > settings.MAX_IMAGE_DIMENSION or height > settings.MAX_IMAGE_DIMENSION:
                    raise ImageValidationError(
                        message=f"Image dimensions ({width}x{height}) exceed maximum allowed dimension of {settings.MAX_IMAGE_DIMENSION}px.",
                        status_code=400,
                        error_code="IMAGE_TOO_LARGE"
                    )

        except (UnidentifiedImageError, OSError, SyntaxError) as e:
            raise ImageValidationError(
                message="The uploaded file appears to be corrupted or is not a readable image.",
                status_code=400,
                error_code="CORRUPTED_IMAGE"
            )

        # 7. Generate safe unique filename & normalized metadata
        secure_filename = cls.generate_secure_filename(format_detected)
        normalized_content_type = "image/jpeg" if format_detected == "JPEG" else "image/png"

        return ImageMetadata(
            filename=secure_filename,
            content_type=normalized_content_type,
            size_bytes=file_size,
            width=width,
            height=height,
            format=format_detected
        )


image_service = ImageService()
