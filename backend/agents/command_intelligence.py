import json
from schemas.agent_schemas import AgentRunRequest

SYSTEM_INSTRUCTION = """You are the AIDNEX Command Intelligence Agent.
Responsibilities:
1. Consolidate outputs from all upstream agents (Incident Analysis, Risk Assessment, Relief Coordination, Supply Optimization, Logistics).
2. Generate an executive emergency response summary.
3. Highlight critical pending human decisions.
4. Provide actionable coordination recommendations without inventing facts.

Return a JSON object with this exact schema:
{
  "summary": "executive command intelligence summary",
  "missingInformation": ["consolidated data gaps"],
  "recommendations": [
    {
      "title": "short title",
      "summary": "strategic coordination recommendation",
      "actionType": "Approve Critical Request" | "Confirm Supply Allocation" | "Change Response Priority" | "Advisory",
      "requiresHumanApproval": true | false
    }
  ],
  "details": {
    "criticalPendingDecisions": []
  }
}"""


def build_prompt(req: AgentRunRequest) -> str:
    return json.dumps(
        {
            "upstreamOutputs": req.upstreamOutputs or {},
            "incidentCount": len(req.incidents),
            "reliefRequestCount": len(req.reliefRequests),
            "supplyCount": len(req.supplies),
        }
    )
