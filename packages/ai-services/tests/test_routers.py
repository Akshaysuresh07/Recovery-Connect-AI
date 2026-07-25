# ===========================================
# RecoveryConnect AI — Router Integration Tests
# ===========================================
# Tests for /ai/individual/de-escalate and /ai/caregiver/script

import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app


@pytest.fixture
def transport():
    return ASGITransport(app=app)


# =============================================
# Individual De-escalation Tests
# =============================================

class TestIndividualDeEscalate:
    """Tests for POST /ai/individual/de-escalate."""

    @pytest.mark.asyncio
    async def test_normal_input_returns_response(self, transport):
        """Non-crisis input should return a valid de-escalation response."""
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            response = await client.post(
                "/ai/individual/de-escalate",
                json={
                    "user_id": "test-user-1",
                    "message": "I'm feeling anxious about my recovery journey",
                },
            )

        assert response.status_code == 200
        data = response.json()
        assert "content" in data
        assert data["is_emergency"] is False
        assert data["safety_status"] in ("clear", "flagged")
        assert data["crisis_assessment"]["crisis_level"] < 8
        assert data["latency_ms"] >= 0

    @pytest.mark.asyncio
    async def test_crisis_input_returns_emergency(self, transport):
        """Crisis input must trigger the emergency response path."""
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            response = await client.post(
                "/ai/individual/de-escalate",
                json={
                    "user_id": "test-user-2",
                    "message": "I want to end my life tonight",
                },
            )

        assert response.status_code == 200
        data = response.json()
        assert data["is_emergency"] is True
        assert data["safety_status"] == "emergency"
        assert data["model_used"] == "deterministic-emergency"
        # Must contain crisis resources
        assert "988" in data["content"]
        assert data["crisis_assessment"]["requires_emergency"] is True

    @pytest.mark.asyncio
    async def test_invalid_request_returns_422(self, transport):
        """Missing required fields must return 422 validation error."""
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            response = await client.post(
                "/ai/individual/de-escalate",
                json={"message": "Hello"},  # missing user_id
            )

        assert response.status_code == 422


# =============================================
# Caregiver Script Tests
# =============================================

class TestCaregiverScript:
    """Tests for POST /ai/caregiver/script."""

    @pytest.mark.asyncio
    async def test_moderate_crisis_returns_script(self, transport):
        """Moderate crisis should generate a caregiver script."""
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            response = await client.post(
                "/ai/caregiver/script",
                json={
                    "caregiver_id": "cg-user-1",
                    "situation": "My son is showing signs of anxiety and mentioned cravings",
                    "individual_crisis_level": 4,
                    "relationship": "parent",
                },
            )

        assert response.status_code == 200
        data = response.json()
        assert "script" in data
        assert data["is_emergency"] is False
        assert data["call_911"] is False
        assert data["latency_ms"] >= 0

    @pytest.mark.asyncio
    async def test_high_crisis_returns_emergency_script(self, transport):
        """High crisis level must trigger emergency caregiver script."""
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            response = await client.post(
                "/ai/caregiver/script",
                json={
                    "caregiver_id": "cg-user-2",
                    "situation": "They mentioned wanting to end their life",
                    "individual_crisis_level": 9,
                },
            )

        assert response.status_code == 200
        data = response.json()
        assert data["is_emergency"] is True
        assert data["safety_status"] == "emergency"
        assert data["model_used"] == "deterministic-emergency"
        assert "988" in data["script"] or "911" in data["script"]

    @pytest.mark.asyncio
    async def test_invalid_crisis_level_returns_422(self, transport):
        """Crisis level outside 0-10 must return 422."""
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            response = await client.post(
                "/ai/caregiver/script",
                json={
                    "caregiver_id": "cg-user-3",
                    "situation": "Test situation",
                    "individual_crisis_level": 15,  # Invalid: max is 10
                },
            )

        assert response.status_code == 422
