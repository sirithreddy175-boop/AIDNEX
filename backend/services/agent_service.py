import time
from typing import Any, Callable, Dict, List, Tuple

from agents import (
    command_intelligence,
    incident_analysis,
    logistics,
    relief_coordination,
    risk_assessment,
    supply_optimization,
)
from schemas.agent_schemas import (
    AgentId,
    AgentRunRequest,
    AgentRunResponse,
    WorkflowRunResponse,
)
from services.gemini_service import gemini_service

AGENT_REGISTRY: Dict[AgentId, Tuple[str, str, Callable[[AgentRunRequest], str]]] = {
    "incident-analysis": (
        "Incident Analysis Agent",
        incident_analysis.SYSTEM_INSTRUCTION,
        incident_analysis.build_prompt,
    ),
    "risk-assessment": (
        "Risk Assessment Agent",
        risk_assessment.SYSTEM_INSTRUCTION,
        risk_assessment.build_prompt,
    ),
    "relief-coordination": (
        "Relief Coordination Agent",
        relief_coordination.SYSTEM_INSTRUCTION,
        relief_coordination.build_prompt,
    ),
    "supply-optimization": (
        "Supply Optimization Agent",
        supply_optimization.SYSTEM_INSTRUCTION,
        supply_optimization.build_prompt,
    ),
    "logistics": (
        "Logistics Agent",
        logistics.SYSTEM_INSTRUCTION,
        logistics.build_prompt,
    ),
    "command-intelligence": (
        "Command Intelligence Agent",
        command_intelligence.SYSTEM_INSTRUCTION,
        command_intelligence.build_prompt,
    ),
}

WORKFLOW_SEQUENCE: List[AgentId] = [
    "incident-analysis",
    "risk-assessment",
    "relief-coordination",
    "supply-optimization",
    "logistics",
    "command-intelligence",
]


async def run_single_agent(
    agent_id: AgentId, request: AgentRunRequest
) -> AgentRunResponse:
    agent_name, system_instruction, build_prompt = AGENT_REGISTRY[agent_id]
    start = time.perf_counter()

    try:
        prompt_payload = build_prompt(request)
        parsed = await gemini_service.generate_structured(
            system_instruction=system_instruction,
            prompt_payload=prompt_payload,
        )
        duration_ms = int((time.perf_counter() - start) * 1000)
        needs_approval = any(
            (rec.get("requiresHumanApproval", False) if isinstance(rec, dict) else rec.requiresHumanApproval)
            for rec in parsed.get("recommendations", [])
        )
        return AgentRunResponse(
            agentId=agent_id,
            agentName=agent_name,
            status="Awaiting Approval" if needs_approval else "Completed",
            summary=parsed["summary"],
            missingInformation=parsed["missingInformation"],
            recommendations=parsed["recommendations"],
            rawStructuredOutput=parsed.get("details", {}),
            durationMs=duration_ms,
            modelUsed=gemini_service.model,
        )
    except Exception as exc:
        duration_ms = int((time.perf_counter() - start) * 1000)
        return AgentRunResponse(
            agentId=agent_id,
            agentName=agent_name,
            status="Failed",
            summary="Agent execution failed.",
            durationMs=duration_ms,
            modelUsed=gemini_service.model,
            error=str(exc),
        )


async def run_coordination_workflow(
    request: AgentRunRequest,
) -> WorkflowRunResponse:
    workflow_start = time.perf_counter()
    upstream: Dict[str, Any] = dict(request.upstreamOutputs or {})
    results: List[AgentRunResponse] = []

    for agent_id in WORKFLOW_SEQUENCE:
        step_req = AgentRunRequest(
            incidents=request.incidents,
            reliefRequests=request.reliefRequests,
            supplies=request.supplies,
            allocations=request.allocations,
            upstreamOutputs=upstream,
        )
        res = await run_single_agent(agent_id, step_req)
        results.append(res)
        if res.status != "Failed":
            upstream[agent_id] = {
                "summary": res.summary,
                "details": res.rawStructuredOutput,
            }

    total_ms = int((time.perf_counter() - workflow_start) * 1000)
    return WorkflowRunResponse(results=results, totalDurationMs=total_ms)
