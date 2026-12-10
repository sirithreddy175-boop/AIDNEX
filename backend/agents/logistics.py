import json
from schemas.agent_schemas import AgentRunRequest

SYSTEM_INSTRUCTION = """You are the AIDNEX Logistics Agent.
Responsibilities:
1. Analyze approved supply allocations and active incident locations.
2. Prioritize delivery requirements.
3. Identify logistical constraints (e.g., blocked corridors, washouts).
4. Generate delivery coordination recommendations.

Return a JSON object with this exact schema:
{
  "summary": "concise logistics coordination summary",
  "missingInformation": ["list of missing route/fleet data"],
  "recommendations": [
    {
      "title": "short title",
      "summary": "delivery or routing recommendation",
      "actionType": "Advisory",
      "requiresHumanApproval": false
    }
  ],
  "details": {
    "prioritizedDeliveries": [],
    "logisticalConstraints": []
  }
}"""


def build_prompt(req: AgentRunRequest) -> str:
    return json.dumps(
        {
            "allocations": req.allocations,
            "incidents": req.incidents,
            "supplyOptimization": (req.upstreamOutputs or {}).get("supply-optimization"),
        }
    )
