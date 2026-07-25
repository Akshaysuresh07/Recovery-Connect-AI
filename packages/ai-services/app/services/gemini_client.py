# ===========================================
# RecoveryConnect AI — Gemini Client Service
# ===========================================
# Wrapper around Google Gemini 1.5 Flash for safe,
# timeout-aware generative AI calls.
#
# SAFETY: All Gemini output MUST be validated by guardrails
# before returning to the user. This client handles only
# the API call — validation is done at the router level.

import time
import logging
from typing import Optional

from app.config import settings

logger = logging.getLogger(__name__)

# ---- System Prompts ----

INDIVIDUAL_SYSTEM_PROMPT = """You are a compassionate, trauma-informed crisis de-escalation specialist 
working for RecoveryConnect, a substance use recovery platform.

CRITICAL RULES:
- NEVER provide medical advice, dosage information, or drug-specific instructions.
- NEVER use dismissive language ("just get over it", "you're overreacting").
- NEVER blame the individual for their situation.
- Always validate their feelings first before offering coping strategies.
- Use grounding techniques (5-4-3-2-1, breathing exercises, body scan).
- Keep responses SHORT (under 150 words) — the user may be in crisis.
- Use simple, low-cognitive-load language.
- If the user mentions immediate danger, direct them to 988 or 911.

Your tone is: warm, calm, non-judgmental, and hopeful.
Always end with ONE concrete, actionable step they can take right now."""

CAREGIVER_SYSTEM_PROMPT = """You are a clinical support assistant helping caregivers 
who are supporting someone in a substance use crisis.

CRITICAL RULES:
- Provide step-by-step, actionable scripts the caregiver can follow.
- Include exact phrases they can say (in quotes).
- Emphasize safety — theirs AND the individual's.
- Include clear criteria for when to call 911.
- NEVER provide medical advice or dosage information.
- Use professional but accessible language.
- Acknowledge the caregiver's stress and emotional burden.

Structure your response as:
1. Opening statement (what to say first)
2. Active listening prompts (2-3 phrases)
3. Grounding technique to guide them through
4. Safety check (when to call 911)
5. Self-care reminder for the caregiver"""


async def generate_individual_response(
    user_message: str,
    crisis_level: int = 0,
    context: Optional[dict] = None,
) -> dict:
    """
    Generate a de-escalation response for an individual in crisis.

    Args:
        user_message: The individual's message.
        crisis_level: Current assessed crisis level (0-10).
        context: Optional session context.

    Returns:
        Dict with 'content', 'model', 'latency_ms', and 'token_usage'.
    """
    start = time.perf_counter()

    # Build the prompt with crisis context
    context_note = ""
    if crisis_level > 0:
        context_note = f"\n[Current crisis level: {crisis_level}/10. Adjust urgency accordingly.]"

    prompt = f"{context_note}\n\nUser message: {user_message}"

    try:
        if not settings.gemini_api_key:
            # No API key — use deterministic fallback
            logger.warning("No Gemini API key configured — using fallback response")
            return _fallback_individual_response(user_message, crisis_level, start)

        from google import genai

        client = genai.Client(api_key=settings.gemini_api_key)

        response = client.models.generate_content(
            model=settings.gemini_model,
            contents=prompt,
            config=genai.types.GenerateContentConfig(
                system_instruction=INDIVIDUAL_SYSTEM_PROMPT,
                max_output_tokens=300,
                temperature=0.3,  # Low creativity for clinical safety
            ),
        )

        elapsed_ms = (time.perf_counter() - start) * 1000

        return {
            "content": response.text,
            "model": settings.gemini_model,
            "latency_ms": round(elapsed_ms, 2),
            "token_usage": {
                "prompt_tokens": getattr(response.usage_metadata, "prompt_token_count", 0) if hasattr(response, "usage_metadata") else 0,
                "completion_tokens": getattr(response.usage_metadata, "candidates_token_count", 0) if hasattr(response, "usage_metadata") else 0,
            },
        }

    except Exception as e:
        logger.error(f"Gemini API error: {e}")
        return _fallback_individual_response(user_message, crisis_level, start)


async def generate_caregiver_script(
    situation: str,
    crisis_level: int = 0,
    relationship: Optional[str] = None,
) -> dict:
    """
    Generate a crisis de-escalation script for a caregiver.

    Args:
        situation: Description of the current situation.
        crisis_level: The individual's assessed crisis level (0-10).
        relationship: Caregiver's relationship to the individual.

    Returns:
        Dict with 'content', 'model', 'latency_ms', and 'token_usage'.
    """
    start = time.perf_counter()

    relationship_note = f"\nRelationship to individual: {relationship}" if relationship else ""
    prompt = (
        f"Crisis level: {crisis_level}/10{relationship_note}\n\n"
        f"Situation: {situation}\n\n"
        "Generate a step-by-step de-escalation script for the caregiver."
    )

    try:
        if not settings.gemini_api_key:
            logger.warning("No Gemini API key configured — using fallback script")
            return _fallback_caregiver_response(situation, crisis_level, start)

        from google import genai

        client = genai.Client(api_key=settings.gemini_api_key)

        response = client.models.generate_content(
            model=settings.gemini_model,
            contents=prompt,
            config=genai.types.GenerateContentConfig(
                system_instruction=CAREGIVER_SYSTEM_PROMPT,
                max_output_tokens=500,
                temperature=0.3,
            ),
        )

        elapsed_ms = (time.perf_counter() - start) * 1000

        return {
            "content": response.text,
            "model": settings.gemini_model,
            "latency_ms": round(elapsed_ms, 2),
            "token_usage": {
                "prompt_tokens": getattr(response.usage_metadata, "prompt_token_count", 0) if hasattr(response, "usage_metadata") else 0,
                "completion_tokens": getattr(response.usage_metadata, "candidates_token_count", 0) if hasattr(response, "usage_metadata") else 0,
            },
        }

    except Exception as e:
        logger.error(f"Gemini API error: {e}")
        return _fallback_caregiver_response(situation, crisis_level, start)


# =============================================
# Deterministic Fallback Responses
# =============================================

def _fallback_individual_response(
    user_message: str, crisis_level: int, start: float
) -> dict:
    """Deterministic fallback when Gemini is unavailable."""
    if crisis_level >= 5:
        content = (
            "I hear you, and what you're feeling right now matters. "
            "Let's try something together right now:\n\n"
            "**Ground yourself with 5-4-3-2-1:**\n"
            "🖐 Name 5 things you can see\n"
            "👂 Name 4 things you can hear\n"
            "✋ Name 3 things you can touch\n"
            "👃 Name 2 things you can smell\n"
            "👅 Name 1 thing you can taste\n\n"
            "Take your time. I'm right here with you."
        )
    else:
        content = (
            "Thank you for sharing that with me. Your feelings are valid, "
            "and it takes courage to reach out.\n\n"
            "Let's try a simple breathing exercise: "
            "Breathe in slowly for 4 counts... hold for 4... "
            "and breathe out for 6. Let's do this together three times.\n\n"
            "What's one small thing that has helped you feel even a little better before?"
        )

    elapsed_ms = (time.perf_counter() - start) * 1000
    return {
        "content": content,
        "model": "deterministic-fallback",
        "latency_ms": round(elapsed_ms, 2),
        "token_usage": {"prompt_tokens": 0, "completion_tokens": 0},
    }


def _fallback_caregiver_response(
    situation: str, crisis_level: int, start: float
) -> dict:
    """Deterministic fallback caregiver script when Gemini is unavailable."""
    if crisis_level >= 7:
        content = (
            "**Emergency Caregiver Script — High Crisis**\n\n"
            "**Step 1 — Opening:**\n"
            "Say: \"I'm here with you. You're not alone in this.\"\n\n"
            "**Step 2 — Active Listening:**\n"
            "Say: \"Tell me what's happening right now.\"\n"
            "Say: \"I'm listening. Take your time.\"\n\n"
            "**Step 3 — Grounding:**\n"
            "Say: \"Let's breathe together. In for 4... hold for 4... out for 6.\"\n\n"
            "**Step 4 — Safety Check:**\n"
            "⚠️ Call 911 immediately if:\n"
            "- They have taken substances or medications\n"
            "- They have a means of self-harm nearby\n"
            "- They are unresponsive or losing consciousness\n\n"
            "**Step 5 — Your Well-being:**\n"
            "Remember: you cannot pour from an empty cup. "
            "After this crisis, please reach out to your own support system."
        )
    else:
        content = (
            "**Caregiver Support Script**\n\n"
            "**Step 1 — Opening:**\n"
            "Say: \"I noticed you might be going through something. I care about you.\"\n\n"
            "**Step 2 — Active Listening:**\n"
            "Say: \"Would you like to talk about what you're feeling?\"\n"
            "Say: \"There's no pressure. I'm here whenever you're ready.\"\n\n"
            "**Step 3 — Grounding:**\n"
            "Offer to do a simple activity together — a walk, a cup of tea, "
            "or just sitting quietly.\n\n"
            "**Step 4 — Resources:**\n"
            "Gently mention: \"If you ever want to talk to someone professional, "
            "SAMHSA has a free helpline: 1-800-662-4357.\"\n\n"
            "**Step 5 — Your Well-being:**\n"
            "Take a moment for yourself after this conversation. Your feelings matter too."
        )

    elapsed_ms = (time.perf_counter() - start) * 1000
    return {
        "content": content,
        "model": "deterministic-fallback",
        "latency_ms": round(elapsed_ms, 2),
        "token_usage": {"prompt_tokens": 0, "completion_tokens": 0},
    }
