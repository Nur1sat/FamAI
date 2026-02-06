"""Unified error responses."""

from typing import Any, Dict

from fastapi import HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette import status as http_status

from app.core.config import settings


def _error_payload(message: str, code: str, details: Any = None) -> Dict[str, Any]:
    payload: Dict[str, Any] = {"error": {"code": code, "message": message}}
    if details is not None:
        payload["error"]["details"] = details
    return payload


def _cors_headers(request: Request) -> Dict[str, str]:
    """
    Ensure CORS headers are present even for exception responses.

    Some exception paths can bypass CORSMiddleware header injection; adding them here
    prevents the browser from surfacing CORS errors that hide the real backend error.
    """
    origin = request.headers.get("origin")
    if not origin:
        return {}
    if origin not in settings.CORS_ORIGINS:
        return {}
    return {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Credentials": "true",
        "Vary": "Origin",
    }


async def http_exception_handler(request: Request, exc: HTTPException) -> JSONResponse:
    headers = dict(getattr(exc, "headers", None) or {})
    headers.update(_cors_headers(request))
    return JSONResponse(
        status_code=exc.status_code,
        content=_error_payload(
            message=str(exc.detail),
            code="http_error",
            details={"status_code": exc.status_code},
        ),
        headers=headers,
    )


async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    return JSONResponse(
        status_code=http_status.HTTP_422_UNPROCESSABLE_ENTITY,
        content=_error_payload(
            message="Validation error",
            code="validation_error",
            details=exc.errors(),
        ),
        headers=_cors_headers(request),
    )


async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    return JSONResponse(
        status_code=http_status.HTTP_500_INTERNAL_SERVER_ERROR,
        content=_error_payload(
            message="Internal server error",
            code="internal_error",
        ),
        headers=_cors_headers(request),
    )
