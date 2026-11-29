from typing import Any, Optional
from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    """Schema for health check endpoint."""
    status: str = Field(default="healthy", json_schema_extra={"example": "healthy"})
    service: str = Field(default="MedVoice Backend", json_schema_extra={"example": "MedVoice Backend"})


class ImageMetadata(BaseModel):
    """Schema for validated image metadata."""
    filename: str = Field(..., description="Securely generated unique filename", json_schema_extra={"example": "med_a1b2c3d4.jpg"})
    content_type: str = Field(..., description="Normalized MIME content type", json_schema_extra={"example": "image/jpeg"})
    size_bytes: int = Field(..., description="File size in bytes", json_schema_extra={"example": 123456})
    width: int = Field(..., description="Image width in pixels", json_schema_extra={"example": 1200})
    height: int = Field(..., description="Image height in pixels", json_schema_extra={"example": 1600})
    format: str = Field(..., description="Detected image encoding format", json_schema_extra={"example": "JPEG"})


class UploadSuccessResponse(BaseModel):
    """Standard success response for image upload and validation."""
    success: bool = Field(default=True, json_schema_extra={"example": True})
    message: str = Field(
        default="Image uploaded and validated successfully.",
        json_schema_extra={"example": "Image uploaded and validated successfully."}
    )
    data: ImageMetadata


class ErrorResponse(BaseModel):
    """Consistent error response schema for API failures."""
    success: bool = Field(default=False, json_schema_extra={"example": False})
    message: str = Field(..., description="User-friendly error explanation")
    error_code: Optional[str] = Field(default=None, description="Categorized machine-readable error code")
    details: Optional[Any] = Field(default=None, description="Optional extra validation context")
