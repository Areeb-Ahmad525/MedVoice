import os
from pathlib import Path
from typing import Tuple, Optional
from ..core.config import settings


def validate_file_extension(filename: Optional[str]) -> Tuple[bool, str]:
    """
    Validates whether the provided filename possesses an allowed extension.
    Returns (is_valid, normalized_extension).
    """
    if not filename:
        return False, ""
    
    ext = Path(filename).suffix.lower()
    if ext not in settings.ALLOWED_EXTENSIONS:
        return False, ext
    return True, ext


def validate_content_type(content_type: Optional[str]) -> bool:
    """
    Validates declared MIME content type header.
    """
    if not content_type:
        return False
    return content_type.lower() in settings.ALLOWED_MIME_TYPES


def inspect_magic_bytes(header: bytes) -> Optional[str]:
    """
    Validates file magic bytes against known image signatures.
    Returns detected format ('JPEG', 'PNG') or None if unrecognized.
    """
    if len(header) < 8:
        return None
        
    # JPEG magic bytes: FF D8 FF
    if header.startswith(b"\xff\xd8\xff"):
        return "JPEG"
        
    # PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A
    if header.startswith(b"\x89PNG\r\n\x1a\n"):
        return "PNG"
        
    return None
