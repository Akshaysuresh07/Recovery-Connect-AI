# ===========================================
# RecoveryConnect AI — FastAPI Application
# ===========================================
# Main entry point for the AI microservice.

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers.individual import router as individual_router
from app.routers.caregiver import router as caregiver_router

app = FastAPI(
    title="RecoveryConnect AI Service",
    description="Safety-first AI microservice for crisis de-escalation and caregiver support",
    version="1.0.0",
)

# ---- Routers ----
app.include_router(individual_router)
app.include_router(caregiver_router)

# ---- CORS ----
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---- Health Check ----
@app.get("/health", tags=["system"])
async def health_check():
    """Return service health status."""
    return {
        "status": "ok",
        "service": "ai-services",
        "version": "1.0.0",
    }


# ---- Startup / Shutdown ----
@app.on_event("startup")
async def on_startup():
    """Initialize connections on startup."""
    print("[AI Service] Starting up...")


@app.on_event("shutdown")
async def on_shutdown():
    """Clean up connections on shutdown."""
    print("[AI Service] Shutting down...")
