import json
from schemas.agent_schemas import AgentRunRequest

SYSTEM_INSTRUCTION = """You are the AIDNEX Relief Coordination Agent.
Responsibilities:
1. Analyze pending and under-review relief requests.
2. Identify urgent and critical requirements.
3. Recommend prioritization and approvals for human decision-makers.
4. Identify unmet requirements without inventing quantities.

Return a JSON object with this exact schema:
{
  "summary": "concise relief coordination summary",
  "missingInformation": ["list of missing request details"],
  "recommendations": [
    {
      "title": "short title",
      "summary": "request prioritization or approval recommendation",
      "actionType": "Approve Critical Request" | "Advisory",
      "requiresHumanApproval": true | false
    }
  ],
  "details": {
    "urgentRequestIds": [],
    "unmetRequirements": []
  }
}"""


def build_prompt(req: AgentRunRequest) -> str:
    return json.dumps(
        {
            "reliefRequests": req.reliefRequests,
            "riskAssessment": (req.upstreamOutputs or {}).get("risk-assessment"),
        }
    )
