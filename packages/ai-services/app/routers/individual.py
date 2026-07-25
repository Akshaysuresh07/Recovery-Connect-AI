# ===========================================
# RecoveryConnect AI — Individual Router
# ===========================================
# POST /ai/individual/de-escalate
#
# Safety-first routing:
#   1. Scan input for crisis keywords
#   2. If emergency → deterministic response (no AI)
#   3. Otherwise → Gemini 1.5 Flash → validate output
#   4. Return validated response with latency metrics

import time
import logging
from typing import Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.core.guardrails import (
    scan_input,
    validate_output,
    get_emergency_response,
    CrisisAssessment,
)
from app.services.gemini_client import generate_individual_response

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/ai/individual", tags=["individual"])


# ---- Request / Response Models ----

class DeEscalateRequest(BaseModel):
    """Request body for the de-escalation endpoint."""
    user_id: str = Field(..., min_length=1, description="Unique user identifier")
    message: str = Field(..., min_length=1, max_length=2000, description="User's message")
    session_id: Optional[str] = Field(default=None, description="Active session ID")
    crisis_context: Optional[dict] = Field(default=None, description="Additional crisis context")


class DeEscalateResponse(BaseModel):
    """Response from the de-escalation endpoint."""
    content: str
    crisis_assessment: CrisisAssessment
    safety_status: str  # "clear", "flagged", "emergency"
    model_used: str
    latency_ms: float
    is_emergency: bool


# ---- Endpoint ----

@router.post("/de-escalate", response_model=DeEscalateResponse)
async def de_escalate(request: DeEscalateRequest):
    """
    Process an individual's message through the safety-first pipeline.

    Pipeline:
    1. Crisis keyword scan (deterministic)
    2. Emergency bypass if crisis_level >= 8
    3. Gemini generation for non-emergency
    4. Output validation
    5. Return safe response with metrics
    """
    start = time.perf_counter()

    # ---- Layer 1: Input Scan ----
    assessment = scan_input(request.message)
    logger.info(
        f"[Individual] user={request.user_id} "
        f"crisis_level={assessment.crisis_level} "
        f"keywords={assessment.detected_keywords}"
    )

    # ---- Layer 3: Emergency Fast Path ----
    if assessment.requires_emergency:
        emergency = get_emergency_response(persona="individual")
        elapsed_ms = (time.perf_counter() - start) * 1000
        return DeEscalateResponse(
            content=emergency.message,
            crisis_assessment=assessment,
            safety_status="emergency",
            model_used="deterministic-emergency",
            latency_ms=round(elapsed_ms, 2),
            is_emergency=True,
        )

    # ---- Standard Path: Gemini Generation ----
    ai_result = await generate_individual_response(
        user_message=request.message,
        crisis_level=assessment.crisis_level,
        context=request.crisis_context,
    )

    # ---- Layer 2: Output Validation ----
    validation = validate_output(ai_result["content"])

    if not validation.is_safe:
        logger.warning(
            f"[Individual] Output blocked: violations={validation.violations}"
        )
        # Use sanitized (safe) content instead
        content = validation.sanitized_content
        safety_status = "flagged"
    else:
        content = ai_result["content"]
        safety_status = "clear"

    elapsed_ms = (time.perf_counter() - start) * 1000

    return DeEscalateResponse(
        content=content,
        crisis_assessment=assessment,
        safety_status=safety_status,
        model_used=ai_result["model"],
        latency_ms=round(elapsed_ms, 2),
        is_emergency=False,
    )
