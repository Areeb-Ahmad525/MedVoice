from pathlib import Path
from typing import List, Set, Union
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field, field_validator
import json

BASE_DIR = Path(__file__).resolve().parent.parent.parent


class Settings(BaseSettings):
    """Application configuration settings loaded from environment or defaults."""
    
    # Server settings
    BACKEND_HOST: str = Field(default="127.0.0.1", description="Host interface to bind server")
    BACKEND_PORT: int = Field(default=8000, description="Port to bind server")
    ENVIRONMENT: str = Field(default="development", description="Application environment")
    
    # CORS settings
    CORS_ORIGINS: Union[List[str], str] = Field(
        default=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"],
        description="Allowed origins for CORS"
    )

    # Upload validation settings
    MAX_UPLOAD_SIZE_BYTES: int = Field(
        default=10 * 1024 * 1024,  # 10 MB
        description="Maximum allowed image size in bytes"
    )
    ALLOWED_EXTENSIONS: Set[str] = {".jpg", ".jpeg", ".png"}
    ALLOWED_MIME_TYPES: Set[str] = {"image/jpeg", "image/png", "image/jpg"}
    ALLOWED_PIL_FORMATS: Set[str] = {"JPEG", "PNG"}
    
    # Image dimension bounds for safety
    MIN_IMAGE_DIMENSION: int = 10
    MAX_IMAGE_DIMENSION: int = 10000

    # Storage settings
    UPLOAD_DIR_NAME: str = "uploads"
    
        # Gemini settings (Module 3)
    GEMINI_API_KEY: str = Field(default="", description="Google AI Studio API key")
    GEMINI_MODEL: str = Field(default="gemini-3.5-flash-lite", description="Gemini model code name")
    GEMINI_TIMEOUT_SECONDS: int = Field(default=45, description="Max seconds to wait for Gemini")
    GEMINI_MAX_IMAGE_SIDE: int = Field(default=1600, description="Longest image side (px) sent to Gemini")

    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: Union[str, List[str]]) -> List[str]:
        if isinstance(value, str):
            value = value.strip()
            if value.startswith("[") and value.endswith("]"):
                try:
                    return json.loads(value)
                except Exception:
                    pass
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value

    @property
    def upload_dir_path(self) -> Path:
        """Returns the absolute path to the uploads directory, ensuring it exists."""
        target_dir = BASE_DIR / self.UPLOAD_DIR_NAME
        target_dir.mkdir(parents=True, exist_ok=True)
        return target_dir


settings = Settings()
