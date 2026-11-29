from fastapi import APIRouter
from ...schemas.response import HealthResponse

router = APIRouter(tags=["Health"])


@router.get(
    "/health",
    response_model=HealthResponse,
    summary="Backend Health Check",
    description="Confirms that the MedVoice FastAPI backend service is running and operational."
)
async def check_health() -> HealthResponse:
    """Return service health status."""
    return HealthResponse(
        status="healthy",
        service="MedVoice Backend"
    )
