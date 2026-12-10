import type {
  EmergencyIncident,
  ReliefRequest,
  SupplyAllocation,
  SupplyItem,
} from '../types/dashboard';

export type AgentId =
  | 'incident-analysis'
  | 'risk-assessment'
  | 'relief-coordination'
  | 'supply-optimization'
  | 'logistics'
  | 'command-intelligence';

export type AgentActivityStatus =
  | 'Idle'
  | 'Processing'
  | 'Completed'
  | 'Failed'
  | 'Awaiting Approval';

export type ApprovalState = 'Pending Approval' | 'Approved' | 'Rejected';

export interface AgentRecommendation {
  id: string;
  agentId: AgentId;
  title: string;
  summary: string;
  actionType:
    | 'Approve Critical Request'
    | 'Confirm Supply Allocation'
    | 'Change Response Priority'
    | 'Advisory';
  requiresHumanApproval: boolean;
  approvalState: ApprovalState;
  createdAt: string;
}

export interface AgentActivityEntry {
  id: string;
  agentId: AgentId;
  agentName: string;
  assignedTask: string;
  startTime: string;
  completionTime: string;
  status: AgentActivityStatus;
  outputSummary: string;
  durationMs?: number;
  isFallback?: boolean;
  errorMessage?: string;
}

export interface AgentDefinition {
  id: AgentId;
  name: string;
  description: string;
  purpose: string;
  responsibilities: string[];
  inputDataSpec: string[];
  outputFormatSpec: string;
  dependsOn: AgentId[];
}

export interface CoordinationInput {
  incidents: EmergencyIncident[];
  reliefRequests: ReliefRequest[];
  supplies: SupplyItem[];
  allocations: SupplyAllocation[];
}

export interface AgentRuntimeState {
  status: AgentActivityStatus;
  assignedTasks: number;
  lastActivity: string;
  latestOutput: string;
  durationMs?: number;
  isFallback?: boolean;
  errorMessage?: string;
}
