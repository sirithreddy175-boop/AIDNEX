import React, { useState } from 'react';
import {
  AlertTriangle,
  MapPin,
  ClipboardList,
  Package,
  Truck,
  CheckCircle2,
} from 'lucide-react';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { KpiCard } from './components/overview/KpiCard';
import { IncidentActivity } from './components/overview/IncidentActivity';
import { RegionalMap } from './components/overview/RegionalMap';
import { AiAgentActivityPanel } from './components/overview/AiAgentActivityPanel';
import { PlaceholderView } from './components/PlaceholderView';
import { IncidentsView } from './components/incidents/IncidentsView';
import { ReliefRequestsView } from './components/relief/ReliefRequestsView';
import { SupplyNetworkView } from './components/supply/SupplyNetworkView';
import { AgentSwarmView } from './components/agents/AgentSwarmView';
import { NAV_ITEMS, SIMULATED_KPIS } from './data/simulatedData';
import { INITIAL_INCIDENTS } from './data/incidentsData';
import {
  INITIAL_ALLOCATIONS,
  INITIAL_RELIEF_REQUESTS,
  INITIAL_SUPPLIES,
} from './data/reliefSupplyData';
import type {
  EmergencyIncident,
  NavRouteId,
  ReliefRequest,
  ReliefStatus,
  SupplyAllocation,
  SupplyItem,
} from './types/dashboard';

const KPI_ICONS: Record<string, React.ReactNode> = {
  'active-emergencies': <AlertTriangle className="h-5 w-5 text-red-600" />,
  'affected-regions': <MapPin className="h-5 w-5" />,
  'pending-requests': <ClipboardList className="h-5 w-5 text-amber-600" />,
  'available-supplies': <Package className="h-5 w-5" />,
  'active-vehicles': <Truck className="h-5 w-5" />,
  'completed-deliveries': <CheckCircle2 className="h-5 w-5 text-emerald-600" />,
};

export function App() {
  const [activeRoute, setActiveRoute] = useState<NavRouteId>('overview');
  const [mobileOpen, setMobileOpen] = useState(false);

  const [incidents, setIncidents] =
    useState<EmergencyIncident[]>(INITIAL_INCIDENTS);
  const [reliefRequests, setReliefRequests] = useState<ReliefRequest[]>(
    INITIAL_RELIEF_REQUESTS
  );
  const [supplies, setSupplies] = useState<SupplyItem[]>(INITIAL_SUPPLIES);
  const [allocations, setAllocations] =
    useState<SupplyAllocation[]>(INITIAL_ALLOCATIONS);

  const currentNav = NAV_ITEMS.find((item) => item.id === activeRoute);
  const pageTitle = currentNav?.label ?? 'Overview';

  const handleCreateRequest = (
    payload: Omit<ReliefRequest, 'status' | 'quantityAllocated'>
  ) => {
    setReliefRequests((prev) => [
      { ...payload, status: 'Pending', quantityAllocated: 0 },
      ...prev,
    ]);
  };

  const handleUpdateRequest = (
    id: string,
    payload: Omit<ReliefRequest, 'status' | 'quantityAllocated'>
  ) => {
    setReliefRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...payload } : r))
    );
  };

  const handleRequestStatusChange = (id: string, status: ReliefStatus) => {
    setReliefRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
  };

  const handleDeleteRequest = (id: string) => {
    setReliefRequests((prev) => prev.filter((r) => r.id !== id));
  };

  const handleAddSupply = (payload: Omit<SupplyItem, 'lastUpdated'>) => {
    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setSupplies((prev) => [{ ...payload, lastUpdated: nowStr }, ...prev]);
  };

  const handleUpdateSupply = (
    id: string,
    payload: Omit<SupplyItem, 'lastUpdated'>
  ) => {
    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setSupplies((prev) =>
      prev.map((s) => (s.id === id ? { ...payload, lastUpdated: nowStr } : s))
    );
  };

  const handleDeleteSupply = (id: string) => {
    setSupplies((prev) => prev.filter((s) => s.id !== id));
  };

  const handleAllocateSupply = (
    requestId: string,
    supplyId: string,
    quantity: number
  ): { ok: boolean; error?: string } => {
    const req = reliefRequests.find((r) => r.id === requestId);
    const sup = supplies.find((s) => s.id === supplyId);
    if (!req || !sup) {
      return { ok: false, error: 'Selected request or supply not found.' };
    }

    const remainingNeeded = req.quantityRequired - req.quantityAllocated;
    if (quantity > sup.availableQuantity) {
      return {
        ok: false,
        error: `Insufficient stock: only ${sup.availableQuantity} ${sup.unit} available.`,
      };
    }
    if (quantity > remainingNeeded) {
      return {
        ok: false,
        error: `Allocation exceeds remaining request quantity (${remainingNeeded} ${req.unit}).`,
      };
    }

    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');

    setSupplies((prev) =>
      prev.map((s) =>
        s.id === supplyId
          ? {
              ...s,
              availableQuantity: s.availableQuantity - quantity,
              lastUpdated: nowStr,
            }
          : s
      )
    );

    setReliefRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        const newAllocated = r.quantityAllocated + quantity;
        const newStatus: ReliefStatus =
          newAllocated >= r.quantityRequired
            ? 'Fulfilled'
            : 'Partially Fulfilled';
        return {
          ...r,
          quantityAllocated: newAllocated,
          status: newStatus,
        };
      })
    );

    setAllocations((prev) => [
      {
        id: `ALC-${Date.now().toString().slice(-4)}`,
        requestId,
        supplyId,
        itemName: sup.itemName,
        quantity,
        unit: sup.unit,
        allocatedAt: nowStr,
        allocatedBy: 'Ops Coordinator',
      },
      ...prev,
    ]);

    return { ok: true };
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeRoute={activeRoute}
        onSelectRoute={setActiveRoute}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          pageTitle={pageTitle}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6">
          {activeRoute === 'overview' ? (
            <div className="mx-auto max-w-7xl space-y-6">
              {/* KPI Grid */}
              <section aria-label="Key Operational Metrics">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {SIMULATED_KPIS.map((metric) => (
                    <KpiCard
                      key={metric.id}
                      metric={metric}
                      icon={KPI_ICONS[metric.id]}
                    />
                  ))}
                </div>
              </section>

              {/* Map + AI Agent Activity */}
              <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <RegionalMap
                    incidents={incidents}
                    reliefRequests={reliefRequests}
                  />
                </div>
                <div>
                  <AiAgentActivityPanel />
                </div>
              </section>

              {/* Incident Activity */}
              <section>
                <IncidentActivity />
              </section>
            </div>
          ) : activeRoute === 'incidents' ? (
            <div className="mx-auto max-w-7xl">
              <IncidentsView
                incidents={incidents}
                setIncidents={setIncidents}
                reliefRequests={reliefRequests}
              />
            </div>
          ) : activeRoute === 'relief-requests' ? (
            <div className="mx-auto max-w-7xl">
              <ReliefRequestsView
                requests={reliefRequests}
                incidents={incidents}
                onCreateRequest={handleCreateRequest}
                onUpdateRequest={handleUpdateRequest}
                onStatusChange={handleRequestStatusChange}
                onDeleteRequest={handleDeleteRequest}
              />
            </div>
          ) : activeRoute === 'supply-network' ? (
            <div className="mx-auto max-w-7xl">
              <SupplyNetworkView
                supplies={supplies}
                requests={reliefRequests}
                allocations={allocations}
                onAddSupply={handleAddSupply}
                onUpdateSupply={handleUpdateSupply}
                onDeleteSupply={handleDeleteSupply}
                onAllocateSupply={handleAllocateSupply}
              />
            </div>
          ) : activeRoute === 'ai-swarm' ? (
            <div className="mx-auto max-w-7xl">
              <AgentSwarmView
                coordinationInput={{
                  incidents,
                  reliefRequests,
                  supplies,
                  allocations,
                }}
              />
            </div>
          ) : (
            <div className="mx-auto max-w-7xl">
              <PlaceholderView title={pageTitle} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
