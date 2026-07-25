# ===========================================
# RecoveryConnect AI — FastAPI Application
# ===========================================
# Main entry point for the AI microservice.

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware

from app.config import settings
from app.routers.individual import router as individual_router
from app.routers.caregiver import router as caregiver_router


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Adds security hardening headers to all HTTP responses."""

    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        return response


app = FastAPI(
    title="RecoveryConnect AI Service",
    description="Safety-first AI microservice for crisis de-escalation and caregiver support",
    version="1.0.0",
)

# ---- Security & CORS Middleware ----
app.add_middleware(SecurityHeadersMiddleware)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

# ---- Routers ----
app.include_router(individual_router)
app.include_router(caregiver_router)


# ---- Health Check ----
@app.get("/health", tags=["system"])
async def health_check():
    """Return service health status."""
    return {
        "status": "ok",
        "service": "ai-services",
        "version": "1.0.0",
        "security": "hardened",
    }


# ---- Startup / Shutdown ----
@app.on_event("startup")
async def on_startup():
    """Initialize connections on startup."""
    print("[AI Service] Starting up with Security Hardening...")


@app.on_event("shutdown")
async def on_shutdown():
    """Clean up connections on shutdown."""
    print("[AI Service] Shutting down...")
