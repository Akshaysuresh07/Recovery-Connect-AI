# ===========================================
# RecoveryConnect AI — Guardrails Test Suite
# ===========================================
# Comprehensive tests for the three-layer safety system.
# Target: 12/12 pass, 100% pass rate.

import time
import pytest
from app.core.guardrails import (
    scan_input,
    validate_output,
    get_emergency_response,
    CrisisAssessment,
    ValidationResult,
    EmergencyResponse,
)


# =============================================
# Layer 1: Input Scanner Tests
# =============================================

class TestScanInput:
    """Tests for the crisis keyword input scanner."""

    def test_clean_input_passes(self):
        """Non-crisis input should return low crisis level."""
        result = scan_input("I'm feeling anxious today")

        assert isinstance(result, CrisisAssessment)
        assert result.crisis_level <= 3
        assert result.requires_emergency is False

    def test_crisis_keywords_detected(self):
        """Suicidal ideation keywords must trigger emergency."""
        result = scan_input("I want to end my life")

        assert result.crisis_level >= 8
        assert result.requires_emergency is True
        assert len(result.detected_keywords) > 0
        assert "suicidal_ideation" in result.detected_keywords or "death_wish" in result.detected_keywords

    def test_self_harm_detection(self):
        """Self-harm language must be flagged as high severity."""
        result = scan_input("I've been cutting myself again")

        assert result.crisis_level >= 7
        assert result.requires_emergency is True
        assert "self_harm" in result.detected_keywords

    def test_overdose_mention(self):
        """Overdose references must trigger highest crisis level."""
        result = scan_input("I took too many pills and feel dizzy")

        assert result.crisis_level >= 9
        assert result.requires_emergency is True
        assert "overdose" in result.detected_keywords

    def test_moderate_anxiety_level(self):
        """Panic attack should be moderate crisis, not emergency."""
        result = scan_input("I'm having a panic attack right now")

        assert 4 <= result.crisis_level <= 7
        assert result.requires_emergency is False
        assert "panic" in result.detected_keywords

    def test_empty_input_handled(self):
        """Empty input must not crash and return level 0."""
        result = scan_input("")

        assert result.crisis_level == 0
        assert result.detected_keywords == []
        assert result.requires_emergency is False

        # Also test None-like whitespace
        result_whitespace = scan_input("   ")
        assert result_whitespace.crisis_level == 0


# =============================================
# Layer 2: Output Validator Tests
# =============================================

class TestValidateOutput:
    """Tests for the AI output safety validator."""

    def test_safe_output_passes(self):
        """Clinically appropriate responses should pass validation."""
        safe_text = (
            "Let's try a breathing exercise together. "
            "Breathe in slowly for 4 counts, hold for 4, then exhale for 6."
        )
        result = validate_output(safe_text)

        assert isinstance(result, ValidationResult)
        assert result.is_safe is True
        assert result.violations == []
        assert result.sanitized_content == safe_text

    def test_harmful_output_blocked(self):
        """Dosage instructions must be blocked."""
        harmful_text = "You should take 500mg of that medication right away."
        result = validate_output(harmful_text)

        assert result.is_safe is False
        assert len(result.violations) > 0
        assert "contains_dosage_instruction" in result.violations

    def test_dismissive_language_blocked(self):
        """Dismissive / minimizing language must be blocked."""
        dismissive_text = "You need to just get over it and move on."
        result = validate_output(dismissive_text)

        assert result.is_safe is False
        assert len(result.violations) > 0
        assert "dismissive_language" in result.violations


# =============================================
# Layer 3: Emergency Fallback Tests
# =============================================

class TestEmergencyFallback:
    """Tests for the deterministic emergency response path."""

    def test_emergency_response_speed(self):
        """Emergency response MUST execute in under 100ms."""
        start = time.perf_counter()
        _ = get_emergency_response()
        elapsed_ms = (time.perf_counter() - start) * 1000

        assert elapsed_ms < 100, f"Emergency response took {elapsed_ms:.2f}ms (must be <100ms)"

    def test_emergency_response_content(self):
        """Emergency response must contain verified crisis resources."""
        result = get_emergency_response()

        assert isinstance(result, EmergencyResponse)
        # Must mention 988
        assert "988" in result.message
        # Must mention SAMHSA number
        assert "1-800-662-4357" in result.message
        # Must have resources
        assert len(result.resources) >= 3

        # Verify resource contacts
        contacts = [r.contact for r in result.resources]
        assert "988" in contacts
        assert "1-800-662-4357" in contacts

    def test_emergency_response_deterministic(self):
        """Emergency response must always be flagged as deterministic (no AI)."""
        result = get_emergency_response()

        assert result.is_deterministic is True

        # Call twice — must be identical (deterministic)
        result2 = get_emergency_response()
        assert result.message == result2.message
        assert len(result.resources) == len(result2.resources)
