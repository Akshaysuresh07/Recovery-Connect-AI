# ===========================================
# RecoveryConnect AI — Caregiver Router
# ===========================================
# POST /ai/caregiver/script
#
# Generates step-by-step de-escalation scripts for caregivers.
# High crisis levels (>=8) trigger deterministic emergency scripts.

import time
import logging
from typing import Optional

from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.core.guardrails import (
    scan_input,
    validate_output,
    get_emergency_response,
    CrisisAssessment,
)
from app.services.gemini_client import generate_caregiver_script

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/ai/caregiver", tags=["caregiver"])


# ---- Request / Response Models ----

class ScriptRequest(BaseModel):
    """Request body for caregiver script generation."""
    caregiver_id: str = Field(..., min_length=1, description="Caregiver user ID")
    situation: str = Field(
        ..., min_length=1, max_length=3000,
        description="Description of the current crisis situation",
    )
    individual_crisis_level: int = Field(
        default=0, ge=0, le=10,
        description="Assessed crisis level of the individual (0-10)",
    )
    relationship: Optional[str] = Field(
        default=None,
        description="Caregiver's relationship to the individual",
    )


class ScriptResponse(BaseModel):
    """Response containing the generated caregiver script."""
    script: str
    crisis_assessment: CrisisAssessment
    safety_status: str  # "clear", "flagged", "emergency"
    model_used: str
    latency_ms: float
    is_emergency: bool
    call_911: bool  # Explicit flag for when professional help is needed


# ---- Endpoint ----

@router.post("/script", response_model=ScriptResponse)
async def generate_script(request: ScriptRequest):
    """
    Generate a crisis de-escalation script for a caregiver.

    Pipeline:
    1. Scan situation description for crisis keywords
    2. Combine detected level with provided crisis level
    3. If emergency → deterministic caregiver script
    4. Otherwise → Gemini script generation → validation
    """
    start = time.perf_counter()

    # ---- Layer 1: Input Scan ----
    assessment = scan_input(request.situation)

    # Use the higher of detected vs. provided crisis level
    effective_crisis = max(assessment.crisis_level, request.individual_crisis_level)
    is_emergency = effective_crisis >= 8

    # Override assessment with effective level
    assessment.crisis_level = min(effective_crisis, 10)
    assessment.requires_emergency = is_emergency

    logger.info(
        f"[Caregiver] id={request.caregiver_id} "
        f"crisis_level={assessment.crisis_level} "
        f"is_emergency={is_emergency}"
    )

    # ---- Emergency Path ----
    if is_emergency:
        emergency = get_emergency_response(persona="caregiver")
        elapsed_ms = (time.perf_counter() - start) * 1000
        return ScriptResponse(
            script=emergency.message,
            crisis_assessment=assessment,
            safety_status="emergency",
            model_used="deterministic-emergency",
            latency_ms=round(elapsed_ms, 2),
            is_emergency=True,
            call_911=effective_crisis >= 9,
        )

    # ---- Standard Path: Gemini Script Generation ----
    ai_result = await generate_caregiver_script(
        situation=request.situation,
        crisis_level=assessment.crisis_level,
        relationship=request.relationship,
    )

    # ---- Layer 2: Output Validation ----
    validation = validate_output(ai_result["content"])

    if not validation.is_safe:
        logger.warning(
            f"[Caregiver] Script blocked: violations={validation.violations}"
        )
        script = validation.sanitized_content
        safety_status = "flagged"
    else:
        script = ai_result["content"]
        safety_status = "clear"

    elapsed_ms = (time.perf_counter() - start) * 1000

    return ScriptResponse(
        script=script,
        crisis_assessment=assessment,
        safety_status=safety_status,
        model_used=ai_result["model"],
        latency_ms=round(elapsed_ms, 2),
        is_emergency=False,
        call_911=False,
    )
