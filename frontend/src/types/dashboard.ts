export type NavRouteId =
  | 'overview'
  | 'incidents'
  | 'relief-requests'
  | 'supply-network'
  | 'fleet'
  | 'routes'
  | 'ai-swarm'
  | 'delivery-tracking';

export interface NavItem {
  id: NavRouteId;
  label: string;
  badge?: string;
}

export interface KpiMetric {
  id: string;
  label: string;
  value: string;
  subtext: string;
  accent?: 'navy' | 'red' | 'emerald' | 'amber';
}

export type SeverityLevel = 'Critical' | 'High' | 'Moderate';

export interface IncidentItem {
  id: string;
  title: string;
  region: string;
  severity: SeverityLevel;
  status: 'Active' | 'Responding' | 'Monitoring';
  updatedAt: string;
  affectedPopulation: string;
}

export interface AgentActivityItem {
  id: string;
  agentName: string;
  role: string;
  action: string;
  timestamp: string;
  status: 'Completed' | 'In Progress' | 'Standby';
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  severity: SeverityLevel;
}

export type IncidentType =
  | 'Flood'
  | 'Fire'
  | 'Earthquake'
  | 'Cyclone'
  | 'Landslide'
  | 'Other';

export type IncidentSeverity = 'Low' | 'Medium' | 'High' | 'Critical';

export type IncidentStatus =
  | 'Reported'
  | 'Verified'
  | 'Response in Progress'
  | 'Resolved';

export interface IncidentTimelineEntry {
  id: string;
  status: IncidentStatus;
  timestamp: string;
  note: string;
  updatedBy: string;
}

export interface GeoCoordinates {
  lat: number;
  lng: number;
}

export interface EmergencyIncident {
  id: string;
  title: string;
  type: IncidentType;
  severity: IncidentSeverity;
  status: IncidentStatus;
  location: string;
  region: string;
  description: string;
  affectedPeople: number;
  reportedAt: string;
  contactInfo: string;
  coordinates?: GeoCoordinates;
  timeline: IncidentTimelineEntry[];
}

export type ReliefCategory =
  | 'Food'
  | 'Drinking Water'
  | 'Medical Supplies'
  | 'Clothing'
  | 'Shelter'
  | 'Rescue Equipment'
  | 'Other';

export type ReliefPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export type ReliefStatus =
  | 'Pending'
  | 'Under Review'
  | 'Approved'
  | 'Rejected'
  | 'Partially Fulfilled'
  | 'Fulfilled';

export interface ReliefRequest {
  id: string;
  incidentId: string;
  category: ReliefCategory;
  itemName: string;
  quantityRequired: number;
  quantityAllocated: number;
  unit: string;
  priority: ReliefPriority;
  status: ReliefStatus;
  deliveryLocation: string;
  affectedPeople: number;
  description: string;
  requestDate: string;
  coordinates?: GeoCoordinates;
}

export interface SupplyItem {
  id: string;
  itemName: string;
  category: ReliefCategory;
  availableQuantity: number;
  unit: string;
  storageLocation: string;
  lowStockThreshold: number;
  lastUpdated: string;
}

export interface SupplyAllocation {
  id: string;
  requestId: string;
  supplyId: string;
  itemName: string;
  quantity: number;
  unit: string;
  allocatedAt: string;
  allocatedBy: string;
}
