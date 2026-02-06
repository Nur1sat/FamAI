"""
FamAI Backend - FastAPI Application
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi import HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from loguru import logger

from app.core.config import settings
from app.api.v1 import router as api_router
from app.api.compat import router as compat_router
from app.api.v1.websocket import router as websocket_router
from app.core.errors import (
    http_exception_handler,
    validation_exception_handler,
    unhandled_exception_handler,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan events."""
    # Startup
    logger.info("Starting FamAI Backend...")
    logger.info(f"Environment: {settings.APP_ENV}")

    # Initialize database connections
    from app.db.mongodb import connect_to_mongo, close_mongo_connection
    from app.db.redis import connect_to_redis, close_redis_connection

    await connect_to_mongo()
    await connect_to_redis()

    # Optional scheduler
    if settings.ENABLE_SCHEDULER:
        try:
            from app.workers.scheduler import start_scheduler
            start_scheduler()
        except Exception as e:
            logger.error(f"Failed to start scheduler: {e}")

    yield

    # Shutdown
    logger.info("Shutting down FamAI Backend...")
    if settings.ENABLE_SCHEDULER:
        try:
            from app.workers.scheduler import shutdown_scheduler
            shutdown_scheduler()
        except Exception:
            pass
    await close_redis_connection()
    await close_mongo_connection()


app = FastAPI(
    title=settings.APP_NAME,
    description="Personal CRM with AI Assistant",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# Exception handlers
app.add_exception_handler(HTTPException, http_exception_handler)
app.add_exception_handler(RequestValidationError, validation_exception_handler)
app.add_exception_handler(Exception, unhandled_exception_handler)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API router
app.include_router(api_router, prefix="/api/v1")
# WebSocket alias at root (keeps compatibility with clients that use `/ws`).
app.include_router(websocket_router)
# Compatibility routes (for older/alternative frontends that call /api/login etc.)
app.include_router(compat_router, prefix="/api")


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "service": "famai-backend"}


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "name": settings.APP_NAME,
        "version": "1.0.0",
        "docs": "/docs",
    }
