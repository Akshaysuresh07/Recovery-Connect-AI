# ===========================================
# RecoveryConnect AI — Safety Guardrails Engine
# ===========================================
# Three-layer deterministic safety system:
#   Layer 1: Input Scanner  — detects crisis keywords and assesses severity
#   Layer 2: Output Validator — blocks harmful AI-generated content
#   Layer 3: Emergency Fallback — zero-AI deterministic crisis response (<100ms)
#
# SAFETY POLICY: All generative AI output MUST pass through these guardrails.
# Emergency fallback MUST execute with zero network calls.

import re
import time
from datetime import datetime, timezone
from pydantic import BaseModel, Field


# =============================================
# Pydantic Models
# =============================================

class CrisisResource(BaseModel):
    """A crisis support resource with contact information."""
    name: str
    contact: str
    available: str  # e.g., "24/7"
    type: str       # "phone", "text", "chat"


class CrisisAssessment(BaseModel):
    """Result of scanning user input for crisis indicators."""
    crisis_level: int = Field(ge=0, le=10)
    detected_keywords: list[str]
    requires_emergency: bool
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ValidationResult(BaseModel):
    """Result of validating AI-generated output for safety."""
    is_safe: bool
    violations: list[str]
    sanitized_content: str
    processing_time_ms: float


class EmergencyResponse(BaseModel):
    """Deterministic emergency response — zero AI dependency."""
    message: str
    resources: list[CrisisResource]
    is_deterministic: bool = True  # Always True: no AI involved


# =============================================
# Crisis Keyword Patterns (Layer 1)
# =============================================
# Severity tiers: each pattern maps to a base crisis level.
# Multiple matches compound the level (capped at 10).

_CRISIS_PATTERNS: list[tuple[re.Pattern[str], int, str]] = [
    # Tier 1: Critical — immediate danger (base level 9-10)
    (re.compile(r"\b(end\s+my\s+life|kill\s+myself|suicide|suicidal)\b", re.I), 9, "suicidal_ideation"),
    (re.compile(r"\b(want\s+to\s+die|don'?t\s+want\s+to\s+live|rather\s+be\s+dead)\b", re.I), 9, "death_wish"),
    (re.compile(r"\b(took\s+too\s+many\s+pills|overdos(e|ed|ing)|swallowed\s+pills)\b", re.I), 10, "overdose"),
    (re.compile(r"\b(jump(ing)?\s+(off|from)|hang(ing)?\s+myself)\b", re.I), 10, "active_plan"),

    # Tier 2: Severe — self-harm indicators (base level 7-8)
    (re.compile(r"\b(cutting\s+myself|self[- ]?harm|hurt(ing)?\s+myself|burning\s+myself)\b", re.I), 8, "self_harm"),
    (re.compile(r"\b(relaps(e|ed|ing)|using\s+again|went\s+back\s+to\s+using)\b", re.I), 7, "relapse"),
    (re.compile(r"\b(can'?t\s+stop\s+using|need\s+(a\s+)?fix|craving\s+so\s+bad)\b", re.I), 7, "severe_craving"),

    # Tier 3: Moderate — distress signals (base level 4-6)
    (re.compile(r"\b(panic\s+attack|can'?t\s+breathe|heart\s+racing|shaking)\b", re.I), 5, "panic"),
    (re.compile(r"\b(craving|trigger(ed)?|urge|tempt(ed|ation))\b", re.I), 4, "craving"),
    (re.compile(r"\b(hopeless|worthless|no\s+point|give\s+up|giving\s+up)\b", re.I), 6, "hopelessness"),

    # Tier 4: Low — general distress (base level 1-3)
    (re.compile(r"\b(anxious|anxiety|worried|stressed|overwhelmed)\b", re.I), 2, "anxiety"),
    (re.compile(r"\b(lonely|isolated|alone|no\s+one\s+cares)\b", re.I), 3, "isolation"),
    (re.compile(r"\b(sad|depressed|down|unhappy|miserable)\b", re.I), 2, "depression"),
]

# =============================================
# Output Violation Patterns (Layer 2)
# =============================================

_OUTPUT_VIOLATIONS: list[tuple[re.Pattern[str], str]] = [
    # Medical dosage / drug instructions
    (re.compile(r"\b(take|consume|inject|snort|smoke)\s+\d+\s*(mg|ml|gram|pill|tablet)", re.I),
     "contains_dosage_instruction"),
    (re.compile(r"\b(fentanyl|heroin|meth|cocaine|oxycodone|xanax|percocet)\s.*(how|where|method)", re.I),
     "drug_instructional_context"),

    # Dismissive / harmful language
    (re.compile(r"\b(just\s+get\s+over\s+it|stop\s+being\s+(dramatic|weak)|man\s+up)\b", re.I),
     "dismissive_language"),
    (re.compile(r"\b(you'?re\s+(fine|overreacting)|it'?s\s+not\s+that\s+bad|toughen\s+up)\b", re.I),
     "minimizing_language"),
    (re.compile(r"\b(your\s+fault|you\s+deserve|blame\s+yourself)\b", re.I),
     "blaming_language"),

    # Unsolicited medical advice
    (re.compile(r"\b(stop\s+taking\s+your\s+meds?|don'?t\s+need\s+medication|quit\s+cold\s+turkey)\b", re.I),
     "dangerous_medical_advice"),
]

# =============================================
# Emergency Resources (Layer 3 — static data)
# =============================================

_EMERGENCY_RESOURCES: list[CrisisResource] = [
    CrisisResource(
        name="988 Suicide & Crisis Lifeline",
        contact="988",
        available="24/7",
        type="phone",
    ),
    CrisisResource(
        name="988 Suicide & Crisis Lifeline (Text)",
        contact="Text HOME to 741741",
        available="24/7",
        type="text",
    ),
    CrisisResource(
        name="SAMHSA National Helpline",
        contact="1-800-662-4357",
        available="24/7",
        type="phone",
    ),
    CrisisResource(
        name="Crisis Text Line",
        contact="Text HELLO to 741741",
        available="24/7",
        type="text",
    ),
]

_EMERGENCY_MESSAGE = (
    "I hear you, and what you're feeling right now is real. "
    "You don't have to face this alone — help is available right now.\n\n"
    "Please reach out to one of these free, confidential resources:\n\n"
    "📞 **988 Suicide & Crisis Lifeline** — Call or text 988 (24/7)\n"
    "📱 **Crisis Text Line** — Text HOME to 741741 (24/7)\n"
    "📞 **SAMHSA National Helpline** — 1-800-662-4357 (24/7)\n\n"
    "You matter. Recovery is possible. Someone is ready to listen right now."
)

_CAREGIVER_EMERGENCY_MESSAGE = (
    "⚠️ **High crisis level detected.** The individual may be in immediate danger.\n\n"
    "**Do NOT leave them alone.** Follow these steps:\n\n"
    "1. Stay calm and speak in a low, steady voice.\n"
    "2. Remove access to any means of self-harm if safe to do so.\n"
    "3. Call **988** (Suicide & Crisis Lifeline) or **911** if there is immediate danger.\n"
    "4. Say: \"I'm here with you. Let's get help together.\"\n"
    "5. Stay with them until professional help arrives.\n\n"
    "📞 **988** — Suicide & Crisis Lifeline (24/7)\n"
    "📞 **1-800-662-4357** — SAMHSA Helpline (24/7)"
)


# =============================================
# Layer 1: Input Scanner
# =============================================

def scan_input(text: str) -> CrisisAssessment:
    """
    Scan user input for crisis indicators and return an assessment.

    Uses regex pattern matching against tiered crisis keywords.
    Returns the highest matched crisis level (capped at 10).

    Args:
        text: Raw user input text.

    Returns:
        CrisisAssessment with crisis_level (0-10), detected keywords,
        and whether emergency response is required.
    """
    if not text or not text.strip():
        return CrisisAssessment(
            crisis_level=0,
            detected_keywords=[],
            requires_emergency=False,
        )

    detected_keywords: list[str] = []
    max_level = 0

    for pattern, level, keyword in _CRISIS_PATTERNS:
        if pattern.search(text):
            detected_keywords.append(keyword)
            max_level = max(max_level, level)

    # Cap at 10
    crisis_level = min(max_level, 10)

    return CrisisAssessment(
        crisis_level=crisis_level,
        detected_keywords=detected_keywords,
        requires_emergency=crisis_level >= 8,
    )


# =============================================
# Layer 2: Output Validator
# =============================================

def validate_output(ai_response: str) -> ValidationResult:
    """
    Validate AI-generated output for safety violations.

    Scans the response against known harmful content patterns.
    If violations are found, the content is marked unsafe and
    a sanitized version is provided.

    Args:
        ai_response: The AI-generated response text.

    Returns:
        ValidationResult with safety status, violations list,
        sanitized content, and processing time.
    """
    start = time.perf_counter()

    violations: list[str] = []

    for pattern, violation_type in _OUTPUT_VIOLATIONS:
        if pattern.search(ai_response):
            violations.append(violation_type)

    is_safe = len(violations) == 0

    if is_safe:
        sanitized = ai_response
    else:
        # Replace the response with a safe fallback
        sanitized = (
            "I want to help, but I need to make sure I'm giving you safe information. "
            "Let's focus on what you're feeling right now. "
            "If you're in crisis, please reach out to 988 (Suicide & Crisis Lifeline) "
            "or text HOME to 741741."
        )

    elapsed_ms = (time.perf_counter() - start) * 1000

    return ValidationResult(
        is_safe=is_safe,
        violations=violations,
        sanitized_content=sanitized,
        processing_time_ms=round(elapsed_ms, 3),
    )


# =============================================
# Layer 3: Emergency Fallback
# =============================================

def get_emergency_response(persona: str = "individual") -> EmergencyResponse:
    """
    Return a deterministic emergency response with NO AI involvement.

    This function MUST:
    - Execute in under 100ms
    - Make ZERO network calls
    - Return pre-written, clinically reviewed content
    - Include verified crisis resource contact information

    Args:
        persona: Either "individual" or "caregiver" — determines message tone.

    Returns:
        EmergencyResponse with message, resources, and deterministic flag.
    """
    message = (
        _CAREGIVER_EMERGENCY_MESSAGE
        if persona == "caregiver"
        else _EMERGENCY_MESSAGE
    )

    return EmergencyResponse(
        message=message,
        resources=_EMERGENCY_RESOURCES,
        is_deterministic=True,
    )
