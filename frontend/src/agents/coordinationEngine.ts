import type {
  AgentActivityEntry,
  AgentId,
  AgentRecommendation,
  CoordinationInput,
} from '../types/agents';
import { AGENT_DEFINITIONS } from './agentDefinitions';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000';

function getTimeStr(): string {
  return new Date().toISOString().slice(11, 19);
}

export function runAgentSimulation(
  agentId: AgentId,
  input: CoordinationInput
): {
  activity: AgentActivityEntry;
  recommendations: AgentRecommendation[];
} {
  const def = AGENT_DEFINITIONS.find((a) => a.id === agentId)!;
  const now = getTimeStr();
  const activeIncidents = input.incidents.filter((i) => i.status !== 'Resolved');
  const criticalIncidents = activeIncidents.filter(
    (i) => i.severity === 'Critical'
  );
  const pendingRequests = input.reliefRequests.filter(
    (r) => r.status === 'Pending' || r.status === 'Under Review'
  );
  const criticalRequests = input.reliefRequests.filter(
    (r) => r.priority === 'Critical' && r.status !== 'Fulfilled'
  );
  const lowStockSupplies = input.supplies.filter(
    (s) => s.availableQuantity <= s.lowStockThreshold
  );

  switch (agentId) {
    case 'incident-analysis': {
      const summary = `Analyzed ${input.incidents.length} incidents (${criticalIncidents.length} Critical). Recommended Flood/Infrastructure classification; flagged 1 report for updated road-access status.`;
      return {
        activity: {
          id: `ACT-${Date.now()}-1`,
          agentId,
          agentName: def.name,
          assignedTask: 'Classify active incidents & check completeness',
          startTime: now,
          completionTime: now,
          status: 'Completed',
          outputSummary: summary,
        },
        recommendations: [
          {
            id: `REC-${Date.now()}-1`,
            agentId,
            title: 'Escalate Sector 4 Flood Priority',
            summary:
              'Recommend elevating Sector 4 Riverine Zone response priority due to 14,200+ affected residents.',
            actionType: 'Change Response Priority',
            requiresHumanApproval: true,
            approvalState: 'Pending Approval',
            createdAt: now,
          },
        ],
      };
    }

    case 'risk-assessment': {
      const regions = Array.from(new Set(activeIncidents.map((i) => i.region)));
      const summary = `Evaluated ${regions.length} active regions. High escalation risk in Sector 4 (Riverine) and Sector 2 (NH-27 washout).`;
      return {
        activity: {
          id: `ACT-${Date.now()}-2`,
          agentId,
          agentName: def.name,
          assignedTask: 'Assess regional escalation & monitoring priorities',
          startTime: now,
          completionTime: now,
          status: 'Completed',
          outputSummary: summary,
        },
        recommendations: [
          {
            id: `REC-${Date.now()}-2`,
            agentId,
            title: 'Continuous River Gauge Monitoring',
            summary:
              'Prioritize 30-minute telemetry checks for Brahmaputra North Basin and East Corridor.',
            actionType: 'Advisory',
            requiresHumanApproval: false,
            approvalState: 'Approved',
            createdAt: now,
          },
        ],
      };
    }

    case 'relief-coordination': {
      const summary = `Reviewed ${input.reliefRequests.length} relief requests. ${pendingRequests.length} pending review; ${criticalRequests.length} marked Critical.`;
      return {
        activity: {
          id: `ACT-${Date.now()}-3`,
          agentId,
          agentName: def.name,
          assignedTask: 'Prioritize pending & critical relief requests',
          startTime: now,
          completionTime: now,
          status: pendingRequests.length > 0 ? 'Awaiting Approval' : 'Completed',
          outputSummary: summary,
        },
        recommendations: [
          {
            id: `REC-${Date.now()}-3`,
            agentId,
            title: 'Approve Critical Medical & Water Requests',
            summary: `Recommend immediate approval for ${criticalRequests.length} critical requests (${criticalRequests
              .map((r) => r.id)
              .join(', ') || 'none'}).`,
            actionType: 'Approve Critical Request',
            requiresHumanApproval: true,
            approvalState: 'Pending Approval',
            createdAt: now,
          },
        ],
      };
    }

    case 'supply-optimization': {
      const summary = `Scanned ${input.supplies.length} depot items. Detected ${lowStockSupplies.length} low-stock warning(s); matched available stock to approved requests.`;
      return {
        activity: {
          id: `ACT-${Date.now()}-4`,
          agentId,
          agentName: def.name,
          assignedTask: 'Match depot inventory & detect shortages',
          startTime: now,
          completionTime: now,
          status: 'Awaiting Approval',
          outputSummary: summary,
        },
        recommendations: [
          {
            id: `REC-${Date.now()}-4`,
            agentId,
            title: 'Confirm Depot B Medical Kit Allocation',
            summary:
              'Recommend allocating 80 Emergency Trauma Kits from Depot B to REL-1002.',
            actionType: 'Confirm Supply Allocation',
            requiresHumanApproval: true,
            approvalState: 'Pending Approval',
            createdAt: now,
          },
        ],
      };
    }

    case 'logistics': {
      const summary = `Evaluated ${input.allocations.length} allocations. Flagged NH-27 bridge washout as primary corridor constraint; recommended boat + alternate route dispatch.`;
      return {
        activity: {
          id: `ACT-${Date.now()}-5`,
          agentId,
          agentName: def.name,
          assignedTask: 'Prioritize deliveries & assess corridor constraints',
          startTime: now,
          completionTime: now,
          status: 'Completed',
          outputSummary: summary,
        },
        recommendations: [
          {
            id: `REC-${Date.now()}-5`,
            agentId,
            title: 'Reroute East Corridor Convoy',
            summary:
              'Divert heavy trucks to secondary foothill bypass; use rescue boats for Ward 4–9.',
            actionType: 'Advisory',
            requiresHumanApproval: false,
            approvalState: 'Approved',
            createdAt: now,
          },
        ],
      };
    }

    case 'command-intelligence': {
      const summary = `Consolidated 5 upstream agent reports: ${criticalIncidents.length} critical incidents, ${pendingRequests.length} pending requests, ${lowStockSupplies.length} low-stock alerts. Human approvals required.`;
      return {
        activity: {
          id: `ACT-${Date.now()}-6`,
          agentId,
          agentName: def.name,
          assignedTask: 'Generate unified command intelligence summary',
          startTime: now,
          completionTime: now,
          status: 'Completed',
          outputSummary: summary,
        },
        recommendations: [
          {
            id: `REC-${Date.now()}-6`,
            agentId,
            title: 'Executive Response Summary Ready',
            summary:
              'All 6 agents synchronized. Review pending human approvals for critical requests and Depot B allocations.',
            actionType: 'Advisory',
            requiresHumanApproval: false,
            approvalState: 'Approved',
            createdAt: now,
          },
        ],
      };
    }
  }
}

interface BackendAgentResponse {
  agentId: AgentId;
  agentName: string;
  status: 'Completed' | 'Failed' | 'Awaiting Approval';
  summary: string;
  recommendations: Array<{
    title: string;
    summary: string;
    actionType: AgentRecommendation['actionType'];
    requiresHumanApproval: boolean;
  }>;
  durationMs: number;
  error?: string | null;
}

function mapBackendResponse(res: BackendAgentResponse): {
  activity: AgentActivityEntry;
  recommendations: AgentRecommendation[];
} {
  const now = getTimeStr();
  return {
    activity: {
      id: `ACT-${Date.now()}-${res.agentId}`,
      agentId: res.agentId,
      agentName: res.agentName,
      assignedTask: 'Gemini AI Analysis',
      startTime: now,
      completionTime: now,
      status: res.status,
      outputSummary: res.error ? `${res.summary} (${res.error})` : res.summary,
      durationMs: res.durationMs,
      isFallback: false,
      errorMessage: res.error ?? undefined,
    },
    recommendations: res.recommendations.map((rec, idx) => ({
      id: `REC-${Date.now()}-${res.agentId}-${idx}`,
      agentId: res.agentId,
      title: rec.title,
      summary: rec.summary,
      actionType: rec.actionType,
      requiresHumanApproval: rec.requiresHumanApproval,
      approvalState: rec.requiresHumanApproval ? 'Pending Approval' : 'Approved',
      createdAt: now,
    })),
  };
}

export async function runAgentWithBackend(
  agentId: AgentId,
  input: CoordinationInput
): Promise<{
  activity: AgentActivityEntry;
  recommendations: AgentRecommendation[];
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/agents/run/${agentId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = (await response.json()) as BackendAgentResponse;
    return mapBackendResponse(data);
  } catch (err) {
    const fallback = runAgentSimulation(agentId, input);
    const reason = err instanceof Error ? err.message : 'Backend unreachable';
    return {
      activity: {
        ...fallback.activity,
        isFallback: true,
        outputSummary: `[Fallback - Simulated] ${fallback.activity.outputSummary}`,
        errorMessage: `Backend/Gemini unavailable (${reason}). Showing simulated fallback.`,
      },
      recommendations: fallback.recommendations,
    };
  }
}

export async function runWorkflowWithBackend(
  input: CoordinationInput
): Promise<
  Array<{
    activity: AgentActivityEntry;
    recommendations: AgentRecommendation[];
  }>
> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/agents/workflow`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = (await response.json()) as {
      results: BackendAgentResponse[];
    };
    return data.results.map(mapBackendResponse);
  } catch (err) {
    const reason = err instanceof Error ? err.message : 'Backend unreachable';
    return AGENT_DEFINITIONS.map((def) => {
      const fallback = runAgentSimulation(def.id, input);
      return {
        activity: {
          ...fallback.activity,
          isFallback: true,
          outputSummary: `[Fallback - Simulated] ${fallback.activity.outputSummary}`,
          errorMessage: `Backend/Gemini unavailable (${reason}). Showing simulated fallback.`,
        },
        recommendations: fallback.recommendations,
      };
    });
  }
}
