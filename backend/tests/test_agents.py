import json
from unittest.mock import AsyncMock, patch

from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_health_endpoint():
    res = client.get("/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "ok"
    assert data["service"] == "aidnex-backend"


def test_all_six_agents_with_mocked_gemini():
    mock_parsed = {
        "summary": "Simulated Gemini test output.",
        "missingInformation": [],
        "recommendations": [
            {
                "title": "Test Recommendation",
                "summary": "Review critical flood sector.",
                "actionType": "Advisory",
                "requiresHumanApproval": False,
            }
        ],
        "details": {"tested": True},
    }

    payload = {
        "incidents": [{"id": "INC-2041", "title": "Flash Flood", "severity": "Critical"}],
        "reliefRequests": [],
        "supplies": [],
        "allocations": [],
    }

    agent_ids = [
        "incident-analysis",
        "risk-assessment",
        "relief-coordination",
        "supply-optimization",
        "logistics",
        "command-intelligence",
    ]

    with patch(
        "services.gemini_service.gemini_service.generate_structured",
        new=AsyncMock(return_value=mock_parsed),
    ):
        for agent_id in agent_ids:
            res = client.post(f"/api/agents/run/{agent_id}", json=payload)
            assert res.status_code == 200
            body = res.json()
            assert body["agentId"] == agent_id
            assert body["status"] == "Completed"
            assert body["summary"] == "Simulated Gemini test output."

        wf_res = client.post("/api/agents/workflow", json=payload)
        assert wf_res.status_code == 200
        wf_body = wf_res.json()
        assert len(wf_body["results"]) == 6


def test_missing_api_key_returns_failed_status():
    payload = {"incidents": [], "reliefRequests": [], "supplies": [], "allocations": []}
    with patch.dict("os.environ", {"GEMINI_API_KEY": ""}):
        res = client.post("/api/agents/run/incident-analysis", json=payload)
        assert res.status_code == 200
        body = res.json()
        assert body["status"] == "Failed"
        assert "GEMINI_API_KEY" in (body["error"] or "")


def test_env_path_is_resolved_relative_to_backend_dir():
    from services.gemini_service import BACKEND_ENV_PATH

    assert BACKEND_ENV_PATH.name == ".env"
    assert BACKEND_ENV_PATH.parent.name == "backend"
    assert BACKEND_ENV_PATH.is_absolute()


def test_oversized_payload_is_rejected():
    oversized = {"incidents": [{"data": "x" * 260_000}]}
    res = client.post("/api/agents/run/incident-analysis", json=oversized)
    assert res.status_code == 400
    assert "too large" in res.json()["detail"].lower()


def test_malformed_json_validation_raises():
    import pytest
    from services.validation_service import parse_and_validate_agent_json

    with pytest.raises(ValueError, match="invalid JSON"):
        parse_and_validate_agent_json("{not valid json")

    with pytest.raises(ValueError, match="summary"):
        parse_and_validate_agent_json('{"recommendations": []}')


def test_transient_429_and_503_retry_succeeds():
    import asyncio
    from unittest.mock import MagicMock
    from services.gemini_service import GeminiService

    class TransientErr(Exception):
        def __init__(self, code: int):
            self.code = code
            self.message = f"HTTP {code}"

    service = GeminiService()
    mock_client = MagicMock()
    ok_resp = MagicMock()
    ok_resp.text = '{"summary": "Recovered after retry", "missingInformation": [], "recommendations": []}'

    mock_client.models.generate_content.side_effect = [
        TransientErr(429),
        TransientErr(503),
        ok_resp,
    ]

    with patch.object(service, "_get_client", return_value=mock_client), patch(
        "services.gemini_service.asyncio.sleep", new=AsyncMock()
    ):
        result = asyncio.run(service.generate_structured("sys", "prompt"))
        assert result["summary"] == "Recovered after retry"
        assert mock_client.models.generate_content.call_count == 3
