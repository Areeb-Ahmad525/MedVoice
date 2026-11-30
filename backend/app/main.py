from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from .core.config import settings
from .api.routes.health import router as health_router
from .api.routes.upload import router as upload_router
from .schemas.response import ErrorResponse
from .api.routes.analyze import router as analyze_router
from .api.routes.tts import router as tts_router

app = FastAPI(
    title="MedVoice Backend API",
    version="0.2.0",
    description="Backend service for MedVoice AI-powered medicine accessibility assistant. Provides secure packaging image ingestion, content validation, and readiness for Gemini AI recognition in Module 3.",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """
    Standardize Pydantic and FastAPI validation errors into the application's ErrorResponse schema.
    """
    first_error = exc.errors()[0] if exc.errors() else {}
    error_msg = first_error.get("msg", "Invalid request parameters.")
    loc = " -> ".join([str(x) for x in first_error.get("loc", [])])
    
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content=ErrorResponse(
            success=False,
            message=f"Validation failed: {error_msg} ({loc})" if loc else f"Validation failed: {error_msg}",
            error_code="VALIDATION_ERROR",
            details=exc.errors()
        ).model_dump()
    )


# Mount API routers
app.include_router(health_router, prefix="/api")
app.include_router(upload_router, prefix="/api")
app.include_router(analyze_router, prefix="/api")
app.include_router(tts_router, prefix="/api/tts")


@app.get("/", tags=["Root"])
async def root():
    """Root endpoint providing service metadata and API documentation links."""
    return {
        "service": "MedVoice Backend API",
        "version": "0.2.0",
        "status": "online",
        "documentation": "/docs",
        "health_check": "/api/health",
        "upload_endpoint": "/api/upload"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.BACKEND_HOST,
        port=settings.BACKEND_PORT,
        reload=(settings.ENVIRONMENT == "development")
    )
