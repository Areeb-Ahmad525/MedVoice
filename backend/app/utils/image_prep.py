import io
from typing import Tuple
from PIL import Image, ImageOps


def prepare_image_for_model(
    file_bytes: bytes,
    max_side: int = 1600,
    quality: int = 85,
) -> Tuple[bytes, str]:
    """
    Prepares a validated upload for the vision model.

    - Applies the EXIF orientation (phone photos are often stored rotated, and a
      sideways photo makes text recognition much worse).
    - Flattens transparency onto white (PNG with alpha would otherwise turn black).
    - Shrinks so the longest side is at most `max_side` pixels. Smaller images mean
      faster responses and fewer tokens, and 1600px keeps small print readable.
    - Re-encodes as JPEG.

    Returns (jpeg_bytes, "image/jpeg").
    """
    with Image.open(io.BytesIO(file_bytes)) as original:
        img = ImageOps.exif_transpose(original)

        if img.mode in ("RGBA", "LA", "P"):
            rgba = img.convert("RGBA")
            background = Image.new("RGB", rgba.size, (255, 255, 255))
            background.paste(rgba, mask=rgba.getchannel("A"))
            img = background
        else:
            img = img.convert("RGB")

        img.thumbnail((max_side, max_side), Image.Resampling.LANCZOS)

        buffer = io.BytesIO()
        img.save(buffer, format="JPEG", quality=quality, optimize=True)

    return buffer.getvalue(), "image/jpeg"