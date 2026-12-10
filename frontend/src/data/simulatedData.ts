import type {
  AgentActivityItem,
  IncidentItem,
  KpiMetric,
  NavItem,
  NotificationItem,
} from '../types/dashboard';

export const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'incidents', label: 'Emergency Incidents', badge: '6' },
  { id: 'relief-requests', label: 'Relief Requests', badge: '14' },
  { id: 'supply-network', label: 'Supply Network' },
  { id: 'fleet', label: 'Fleet Management' },
  { id: 'routes', label: 'Route Planning' },
  { id: 'ai-swarm', label: 'AI Agent Swarm' },
  { id: 'delivery-tracking', label: 'Delivery Tracking' },
];

export const SIMULATED_KPIS: KpiMetric[] = [
  {
    id: 'active-emergencies',
    label: 'Active Emergencies',
    value: '6',
    subtext: '2 Critical · 4 High priority (Simulated)',
    accent: 'red',
  },
  {
    id: 'affected-regions',
    label: 'Affected Regions',
    value: '11',
    subtext: 'River basin & coastal zones (Simulated)',
    accent: 'navy',
  },
  {
    id: 'pending-requests',
    label: 'Pending Relief Requests',
    value: '42',
    subtext: '14 urgent medical & water (Simulated)',
    accent: 'amber',
  },
  {
    id: 'available-supplies',
    label: 'Available Supplies',
    value: '18.4 t',
    subtext: 'Across 5 regional depots (Simulated)',
    accent: 'navy',
  },
  {
    id: 'active-vehicles',
    label: 'Active Vehicles',
    value: '29',
    subtext: '19 trucks · 6 boats · 4 drones (Simulated)',
    accent: 'navy',
  },
  {
    id: 'completed-deliveries',
    label: 'Completed Deliveries',
    value: '128',
    subtext: '+16 in last 24 hours (Simulated)',
    accent: 'emerald',
  },
];

export const SIMULATED_INCIDENTS: IncidentItem[] = [
  {
    id: 'INC-2041',
    title: 'Flash Flood — Brahmaputra North Basin',
    region: 'Sector 4 · Riverine Zone',
    severity: 'Critical',
    status: 'Active',
    updatedAt: '4 mins ago',
    affectedPopulation: '~14,200',
  },
  {
    id: 'INC-2039',
    title: 'Bridge Washout — Highway NH-27',
    region: 'Sector 2 · East Corridor',
    severity: 'Critical',
    status: 'Responding',
    updatedAt: '18 mins ago',
    affectedPopulation: '~6,800',
  },
  {
    id: 'INC-2036',
    title: 'Substation Power Outage & Waterlogging',
    region: 'Sector 7 · Coastal District',
    severity: 'High',
    status: 'Responding',
    updatedAt: '41 mins ago',
    affectedPopulation: '~9,500',
  },
  {
    id: 'INC-2033',
    title: 'Landslide Blocking Relief Access Road',
    region: 'Sector 1 · Highland Foothills',
    severity: 'Moderate',
    status: 'Monitoring',
    updatedAt: '1 hr ago',
    affectedPopulation: '~2,100',
  },
];

export const SIMULATED_AGENT_ACTIVITY: AgentActivityItem[] = [
  {
    id: 'AGT-01',
    agentName: 'Triage-Agent',
    role: 'Incident Prioritization',
    action: 'Flagged Sector 4 flash flood as Critical; queued 3 medical kits.',
    timestamp: '2 mins ago',
    status: 'Completed',
  },
  {
    id: 'AGT-02',
    agentName: 'Supply-Matcher',
    role: 'Inventory Allocation',
    action: 'Matched 4.2 t potable water from Depot B to 6 pending requests.',
    timestamp: '9 mins ago',
    status: 'Completed',
  },
  {
    id: 'AGT-03',
    agentName: 'Route-Optimizer',
    role: 'Corridor Assessment',
    action: 'Recalculating convoy path around NH-27 bridge washout.',
    timestamp: '14 mins ago',
    status: 'In Progress',
  },
  {
    id: 'AGT-04',
    agentName: 'Dispatch-Coordinator',
    role: 'Fleet Assignment',
    action: 'Awaiting confirmation for 2 rescue boats in Sector 4.',
    timestamp: '25 mins ago',
    status: 'Standby',
  },
];

export const SIMULATED_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'N-1',
    title: 'Critical Flood Alert — Sector 4',
    detail: 'Water level exceeded threshold (Simulated alert).',
    time: '4m ago',
    severity: 'Critical',
  },
  {
    id: 'N-2',
    title: 'Route NH-27 Blocked',
    detail: 'Convoy #12 requires alternate corridor.',
    time: '18m ago',
    severity: 'High',
  },
  {
    id: 'N-3',
    title: 'Depot B Restocked',
    detail: '3.5 t emergency rations logged.',
    time: '1h ago',
    severity: 'Moderate',
  },
];
