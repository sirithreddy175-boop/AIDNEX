from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field

AgentId = Literal[
    "incident-analysis",
    "risk-assessment",
    "relief-coordination",
    "supply-optimization",
    "logistics",
    "command-intelligence",
]


class AgentRunRequest(BaseModel):
    incidents: List[Dict[str, Any]] = Field(default_factory=list, max_length=100)
    reliefRequests: List[Dict[str, Any]] = Field(default_factory=list, max_length=200)
    supplies: List[Dict[str, Any]] = Field(default_factory=list, max_length=200)
    allocations: List[Dict[str, Any]] = Field(default_factory=list, max_length=200)
    upstreamOutputs: Optional[Dict[str, Any]] = None


class AgentRecommendationOut(BaseModel):
    title: str
    summary: str
    actionType: Literal[
        "Approve Critical Request",
        "Confirm Supply Allocation",
        "Change Response Priority",
        "Advisory",
    ]
    requiresHumanApproval: bool


class AgentRunResponse(BaseModel):
    agentId: AgentId
    agentName: str
    status: Literal["Completed", "Failed", "Awaiting Approval"]
    summary: str
    missingInformation: List[str] = Field(default_factory=list)
    recommendations: List[AgentRecommendationOut] = Field(default_factory=list)
    rawStructuredOutput: Dict[str, Any] = Field(default_factory=dict)
    durationMs: int
    modelUsed: str
    error: Optional[str] = None


class WorkflowRunResponse(BaseModel):
    results: List[AgentRunResponse]
    totalDurationMs: int
