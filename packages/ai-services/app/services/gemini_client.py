# ===========================================
# RecoveryConnect AI — Gemini Client Service
# ===========================================
# Wrapper around Google Gemini Flash for safe,
# timeout-aware generative AI calls.

import time
import logging
from typing import Optional

from app.config import settings

logger = logging.getLogger(__name__)


async def generate_individual_response(
    user_message: str,
    crisis_level: int = 0,
    context: Optional[dict] = None,
) -> dict:
    start = time.perf_counter()
    context_note = f"\n[Current crisis level: {crisis_level}/10. Adjust urgency accordingly.]" if crisis_level > 0 else ""

    full_prompt = (
        "You are a compassionate, trauma-informed crisis de-escalation specialist "
        "working for RecoveryConnect, a substance use recovery platform.\n\n"
        "CRITICAL RULES:\n"
        "- NEVER provide medical advice, dosage information, or drug-specific instructions.\n"
        "- NEVER use dismissive language ('just get over it', 'you're overreacting').\n"
        "- NEVER blame the individual for their situation.\n"
        "- Always validate their feelings first before offering coping strategies.\n"
        "- Use grounding techniques (5-4-3-2-1, breathing exercises, body scan).\n"
        "- Keep responses supportive, clear, and practical.\n"
        "- If the user mentions immediate danger, direct them to 988 or 911.\n\n"
        f"{context_note}\n\nUser message: {user_message}"
    )

    try:
        if not settings.gemini_api_key:
            logger.warning("No Gemini API key configured — using fallback response")
            return _fallback_individual_response(user_message, crisis_level, start)

        from google import genai

        client = genai.Client(api_key=settings.gemini_api_key)

        response = client.models.generate_content(
            model=settings.gemini_model,
            contents=full_prompt,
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
    start = time.perf_counter()
    relationship_note = f"\nRelationship to individual: {relationship}" if relationship else ""

    full_prompt = (
        "You are a clinical support assistant helping caregivers supporting someone in a substance use crisis.\n\n"
        "CRITICAL RULES:\n"
        "- Provide step-by-step, actionable scripts the caregiver can follow.\n"
        "- Include exact phrases they can say in quotes.\n"
        "- Emphasize safety — theirs AND the individual's.\n"
        "- Include clear criteria for when to call 911.\n"
        "- NEVER provide medical advice or dosage information.\n"
        "- Acknowledge the caregiver's stress and emotional burden.\n\n"
        f"Crisis level: {crisis_level}/10{relationship_note}\n"
        f"Situation: {situation}\n\n"
        "Provide a complete 5-step caregiver script:\n"
        "1. Opening statement (exact quotes to say)\n"
        "2. Active listening prompts (2-3 exact quotes to say)\n"
        "3. Grounding technique\n"
        "4. Safety check (when to call 911)\n"
        "5. Self-care reminder"
    )

    try:
        if not settings.gemini_api_key:
            logger.warning("No Gemini API key configured — using fallback script")
            return _fallback_caregiver_response(situation, crisis_level, start)

        from google import genai

        client = genai.Client(api_key=settings.gemini_api_key)

        response = client.models.generate_content(
            model=settings.gemini_model,
            contents=full_prompt,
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
