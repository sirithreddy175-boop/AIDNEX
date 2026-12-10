import type { AgentDefinition, AgentId } from '../types/agents';

export const AGENT_DEFINITIONS: AgentDefinition[] = [
  {
    id: 'incident-analysis',
    name: 'Incident Analysis Agent',
    description:
      'Analyzes incident reports, classifies events, and flags missing field data.',
    purpose:
      'Standardize incoming emergency reports into structured classifications and severity assessments.',
    responsibilities: [
      'Analyze incident information and field descriptions',
      'Recommend incident classification',
      'Identify missing or incomplete report information',
      'Suggest severity assessments for coordinator review',
    ],
    inputDataSpec: [
      'EmergencyIncident[] (title, type, severity, description, affectedPeople)',
    ],
    outputFormatSpec:
      '{ classificationSummary, missingFields[], suggestedSeverityAdjustments[] }',
    dependsOn: [],
  },
  {
    id: 'risk-assessment',
    name: 'Risk Assessment Agent',
    description:
      'Evaluates severity and regional exposure to identify escalation risks.',
    purpose:
      'Provide early warning on secondary hazards and regional escalation priorities.',
    responsibilities: [
      'Analyze incident severity and affected regions',
      'Identify potential escalation risks',
      'Generate regional risk summaries',
      'Suggest monitoring priorities',
    ],
    inputDataSpec: [
      'EmergencyIncident[]',
      'Incident Analysis Agent output',
    ],
    outputFormatSpec:
      '{ highRiskRegions[], escalationRisks[], monitoringPriorities[] }',
    dependsOn: ['incident-analysis'],
  },
  {
    id: 'relief-coordination',
    name: 'Relief Coordination Agent',
    description:
      'Reviews pending relief requests, prioritizes urgent needs, and flags gaps.',
    purpose:
      'Ensure critical life-saving relief requests are surfaced and prioritized.',
    responsibilities: [
      'Analyze pending and under-review relief requests',
      'Identify urgent and critical requirements',
      'Recommend request prioritization',
      'Identify unmet requirements',
    ],
    inputDataSpec: [
      'ReliefRequest[]',
      'Risk Assessment Agent output',
    ],
    outputFormatSpec:
      '{ urgentRequestIds[], recommendedApprovals[], unmetNeedsSummary }',
    dependsOn: ['risk-assessment'],
  },
  {
    id: 'supply-optimization',
    name: 'Supply Optimization Agent',
    description:
      'Matches approved requests against depot inventory and flags shortages.',
    purpose:
      'Maximize relief coverage while detecting stockouts and resource conflicts early.',
    responsibilities: [
      'Analyze depot inventory and approved relief requests',
      'Identify supply shortages and low-stock items',
      'Recommend possible supply allocations',
      'Highlight resource conflicts across depots',
    ],
    inputDataSpec: [
      'SupplyItem[]',
      'ReliefRequest[]',
      'Relief Coordination Agent output',
    ],
    outputFormatSpec:
      '{ shortageAlerts[], recommendedAllocations[], resourceConflicts[] }',
    dependsOn: ['relief-coordination'],
  },
  {
    id: 'logistics',
    name: 'Logistics Agent',
    description:
      'Prioritizes delivery of approved allocations and flags corridor constraints.',
    purpose:
      'Coordinate dispatch readiness and identify route or capacity bottlenecks.',
    responsibilities: [
      'Analyze approved supply allocations',
      'Prioritize delivery requirements',
      'Identify logistical constraints',
      'Generate delivery coordination recommendations',
    ],
    inputDataSpec: [
      'SupplyAllocation[]',
      'EmergencyIncident[]',
      'Supply Optimization Agent output',
    ],
    outputFormatSpec:
      '{ prioritizedDeliveries[], logisticalConstraints[], dispatchPlan }',
    dependsOn: ['supply-optimization'],
  },
  {
    id: 'command-intelligence',
    name: 'Command Intelligence Agent',
    description:
      'Consolidates all agent outputs into an executive emergency response summary.',
    purpose:
      'Provide human coordinators with a unified operational picture and pending decisions.',
    responsibilities: [
      'Consolidate outputs from all upstream agents',
      'Generate an emergency response summary',
      'Highlight critical pending human decisions',
      'Provide actionable coordination recommendations',
    ],
    inputDataSpec: [
      'Outputs from Agents 1–5',
      'Active Incidents & Relief Requests',
    ],
    outputFormatSpec:
      '{ executiveSummary, criticalDecisionsPending[], actionPlan[] }',
    dependsOn: [
      'incident-analysis',
      'risk-assessment',
      'relief-coordination',
      'supply-optimization',
      'logistics',
    ],
  },
];

export const WORKFLOW_ORDER: AgentId[] = [
  'incident-analysis',
  'risk-assessment',
  'relief-coordination',
  'supply-optimization',
  'logistics',
  'command-intelligence',
];
