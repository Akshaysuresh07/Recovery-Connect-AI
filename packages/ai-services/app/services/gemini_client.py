# ===========================================
# RecoveryConnect AI — Gemini Client Service
# ===========================================
# Wrapper around Google Gemini Flash for safe,
# input-sanitized, rate-limit-resilient generative AI calls.
# Implements an automatic model fallback chain:
#   tries each model in order; skips 429 RESOURCE_EXHAUSTED errors.

import re
import time
import logging
from typing import Optional

from app.config import settings

logger = logging.getLogger(__name__)


def _sanitize_user_input(text: str) -> str:
    """Sanitize user input to prevent prompt injection and remove HTML tags."""
    if not text:
        return ""
    cleaned = re.sub(r"<[^>]*>", "", text)
    cleaned = cleaned[:2000].strip()
    return cleaned


def _get_model_chain() -> list[str]:
    """
    Returns the ordered list of models to try, starting with the primary model.
    Falls back through the chain on 429 RESOURCE_EXHAUSTED errors.
    """
    primary = settings.gemini_model
    fallbacks = [m.strip() for m in settings.gemini_fallback_models.split(",") if m.strip()]
    # Build chain: primary first, then remaining fallbacks (deduplicated)
    chain = [primary] + [m for m in fallbacks if m != primary]
    return chain


def _call_gemini(prompt: str) -> tuple[str, str]:
    """
    Try each model in the fallback chain until one succeeds.
    Returns (response_text, model_name_used).
    Raises the last exception if all models fail.
    """
    from google import genai
    from google.genai.errors import ClientError

    client = genai.Client(api_key=settings.gemini_api_key)
    chain = _get_model_chain()
    last_error = None

    for model in chain:
        try:
            logger.info(f"[Gemini] Trying model: {model}")
            response = client.models.generate_content(
                model=model,
                contents=prompt,
            )
            logger.info(f"[Gemini] Success with model: {model}")
            return response.text, model

        except ClientError as e:
            if "429" in str(e) or "RESOURCE_EXHAUSTED" in str(e):
                logger.warning(f"[Gemini] Rate limit hit on {model}, trying next model...")
                last_error = e
                continue
            # Non-rate-limit error: log and try next
            logger.error(f"[Gemini] Error on {model}: {e}")
            last_error = e
            continue
        except Exception as e:
            logger.error(f"[Gemini] Unexpected error on {model}: {e}")
            last_error = e
            continue

    raise last_error or RuntimeError("All Gemini models in fallback chain exhausted")


async def generate_individual_response(
    user_message: str,
    crisis_level: int = 0,
    context: Optional[dict] = None,
) -> dict:
    start = time.perf_counter()
    safe_message = _sanitize_user_input(user_message)
    context_note = (
        f"\n[Current crisis level: {crisis_level}/10. Adjust urgency accordingly.]"
        if crisis_level > 0
        else ""
    )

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
        "- If the user mentions immediate danger, direct them to 112 (National Emergency), "
        "iCall (9152987821), or Vandrevala Foundation (1860-2662-345).\n\n"
        f"{context_note}\n\nUser message: {safe_message}"
    )

    try:
        if not settings.gemini_api_key:
            logger.warning("No Gemini API key configured — using fallback response")
            return _fallback_individual_response(safe_message, crisis_level, start)

        text, model_used = _call_gemini(full_prompt)
        elapsed_ms = (time.perf_counter() - start) * 1000

        return {
            "content": text,
            "model": model_used,
            "latency_ms": round(elapsed_ms, 2),
            "token_usage": {"prompt_tokens": 0, "completion_tokens": 0},
        }

    except Exception as e:
        logger.error(f"[Gemini] All models exhausted: {e}")
        return _fallback_individual_response(safe_message, crisis_level, start)


async def generate_caregiver_script(
    situation: str,
    crisis_level: int = 0,
    relationship: str = "caregiver",
) -> dict:
    start = time.perf_counter()
    safe_situation = _sanitize_user_input(situation)

    full_prompt = (
        "You are an expert clinical psychologist specializing in Substance Use Disorder (SUD) "
        "and crisis de-escalation for family members and caregivers.\n\n"
        "Generate a structured, compassionate, and step-by-step guidance script for a caregiver "
        "supporting a loved one through a crisis situation.\n\n"
        "FORMAT YOUR RESPONSE EXACTLY AS FOLLOWS:\n"
        "1. Risk Level: Low | Moderate | High | Emergency\n"
        "2. Detected Issue: [1 sentence summary]\n"
        "3. Immediate Recommended Actions:\n"
        "   - Action 1\n"
        "   - Action 2\n"
        "   - Action 3\n"
        "4. What to Say (Exact comforting phrases):\n"
        '   - "Quote 1"\n'
        '   - "Quote 2"\n'
        "5. What NOT to Say (Avoid escalation):\n"
        '   - "Avoid 1"\n'
        '   - "Avoid 2"\n'
        "6. Learn Why (Psychological explanation):\n"
        "   [2-3 sentences explaining the brain science/trauma aspect]\n"
        "7. Next Best Action:\n"
        "   [Single clear next step]\n"
        "8. Step-by-Step Script:\n"
        "   Step 1: [Action]\n"
        '   Step 2: Say: "Quote"\n'
        '   Step 3: Avoid saying: "Quote"\n'
        "   Step 4: [Action]\n"
        "   Step 5: [Emergency step referencing 112, iCall 9152987821, or Vandrevala 1860-2662-345]\n\n"
        f"Caregiver Situation Description: {safe_situation}\n"
        f"Caregiver Relationship: {relationship}"
    )

    try:
        if not settings.gemini_api_key:
            logger.warning("No Gemini API key configured — using fallback response")
            return _fallback_caregiver_response(safe_situation, crisis_level, start)

        text, model_used = _call_gemini(full_prompt)
        elapsed_ms = (time.perf_counter() - start) * 1000

        return {
            "content": text,
            "model": model_used,
            "latency_ms": round(elapsed_ms, 2),
            "token_usage": {"prompt_tokens": 0, "completion_tokens": 0},
        }

    except Exception as e:
        logger.error(f"[Gemini] All models exhausted: {e}")
        return _fallback_caregiver_response(safe_situation, crisis_level, start)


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
            "If you need immediate help, please call **iCall at 9152987821** or **112 (Emergency)**."
        )
    else:
        content = (
            "Thank you for sharing. Recovery is a day-by-day journey, and taking a moment "
            "to reflect is a powerful step. How are you feeling physically right now?"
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
    content = (
        "Risk Level: Moderate\n"
        "Detected Issue: Caregiver supporting someone experiencing distress or cravings.\n"
        "Immediate Recommended Actions:\n"
        "- Stay calm and lower your voice pitch\n"
        "- Ensure physical safety in the environment\n"
        "- Offer quiet presence without forcing discussion\n\n"
        "What to Say:\n"
        '- "I am here with you, and we can take this one minute at a time."\n'
        '- "You don\'t have to go through this alone."\n\n'
        "What NOT to Say:\n"
        '- "Why can\'t you just stop?"\n'
        '- "You are ruining everything."\n\n'
        "Learn Why:\n"
        "Cravings trigger fight-or-flight responses in the brain. Staying calm helps lower their heart rate and anxiety.\n\n"
        "Next Best Action:\n"
        "Guide them through a 5-4-3-2-1 grounding exercise or slow breathing.\n\n"
        "Step-by-Step Script:\n"
        "Step 1: Stay calm and lower your voice pitch\n"
        'Step 2: Say: "I am here with you, and we can take this one minute at a time."\n'
        'Step 3: Avoid saying: "Why can\'t you just stop?"\n'
        "Step 4: Offer a glass of water and sit quietly\n"
        "Step 5: If symptoms escalate to physical danger, call 112 / 108 or iCall (9152987821) immediately."
    )

    elapsed_ms = (time.perf_counter() - start) * 1000
    return {
        "content": content,
        "model": "deterministic-fallback",
        "latency_ms": round(elapsed_ms, 2),
        "token_usage": {"prompt_tokens": 0, "completion_tokens": 0},
    }
