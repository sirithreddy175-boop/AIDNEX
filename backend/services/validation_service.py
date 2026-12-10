import json
from typing import Any, Dict, List
from schemas.agent_schemas import AgentRecommendationOut, AgentRunRequest

MAX_PAYLOAD_BYTES = 250_000


def validate_request_size(raw_body: bytes) -> None:
    if len(raw_body) > MAX_PAYLOAD_BYTES:
        raise ValueError(
            f"Request payload too large ({len(raw_body)} bytes). Limit is {MAX_PAYLOAD_BYTES} bytes."
        )


def validate_agent_request(payload: AgentRunRequest) -> None:
    total_items = (
        len(payload.incidents)
        + len(payload.reliefRequests)
        + len(payload.supplies)
        + len(payload.allocations)
    )
    if total_items > 500:
        raise ValueError("Combined operational records exceed maximum limit (500).")


def parse_and_validate_agent_json(raw_text: str) -> Dict[str, Any]:
    """Parse Gemini JSON response and ensure required structural keys exist."""
    try:
        data = json.loads(raw_text)
    except json.JSONDecodeError as exc:
        raise ValueError(f"Model returned invalid JSON: {exc}") from exc

    if not isinstance(data, dict):
        raise ValueError("Model output must be a JSON object.")

    summary = data.get("summary")
    if not isinstance(summary, str) or not summary.strip():
        raise ValueError("Model output missing non-empty 'summary' string.")

    missing_info = data.get("missingInformation", [])
    if not isinstance(missing_info, list):
        missing_info = []

    raw_recs = data.get("recommendations", [])
    if not isinstance(raw_recs, list):
        raw_recs = []

    validated_recs: List[AgentRecommendationOut] = []
    for rec in raw_recs[:5]:
        if not isinstance(rec, dict):
            continue
        validated_recs.append(
            AgentRecommendationOut(
                title=str(rec.get("title", "AI Recommendation"))[:120],
                summary=str(rec.get("summary", ""))[:500],
                actionType=rec.get("actionType", "Advisory")
                if rec.get("actionType")
                in {
                    "Approve Critical Request",
                    "Confirm Supply Allocation",
                    "Change Response Priority",
                    "Advisory",
                }
                else "Advisory",
                requiresHumanApproval=bool(rec.get("requiresHumanApproval", False)),
            )
        )

    return {
        "summary": summary.strip(),
        "missingInformation": [str(x) for x in missing_info[:10]],
        "recommendations": validated_recs,
        "details": data.get("details", {}),
    }
