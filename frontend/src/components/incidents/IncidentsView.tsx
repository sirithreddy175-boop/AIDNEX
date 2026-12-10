import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Eye,
  Edit3,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Activity,
  FileWarning,
  Loader2,
} from 'lucide-react';
import { INITIAL_INCIDENTS } from '../../data/incidentsData';
import type {
  EmergencyIncident,
  IncidentSeverity,
  IncidentStatus,
  IncidentType,
  ReliefRequest,
} from '../../types/dashboard';
import { IncidentFormModal } from './IncidentFormModal';
import { IncidentDetailView } from './IncidentDetailView';

const SEVERITY_BADGE: Record<IncidentSeverity, string> = {
  Critical: 'bg-red-50 text-red-700 ring-1 ring-red-200',
  High: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  Medium: 'bg-blue-50 text-blue-800 ring-1 ring-blue-200',
  Low: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200',
};

const STATUS_BADGE: Record<IncidentStatus, string> = {
  Reported: 'bg-slate-100 text-slate-700',
  Verified: 'bg-blue-50 text-blue-800',
  'Response in Progress': 'bg-amber-50 text-amber-800',
  Resolved: 'bg-emerald-50 text-emerald-700',
};

interface IncidentsViewProps {
  incidents?: EmergencyIncident[];
  setIncidents?: React.Dispatch<React.SetStateAction<EmergencyIncident[]>>;
  reliefRequests?: ReliefRequest[];
}

export const IncidentsView: React.FC<IncidentsViewProps> = ({
  incidents: externalIncidents,
  setIncidents: externalSetIncidents,
  reliefRequests = [],
}) => {
  const [internalIncidents, setInternalIncidents] =
    useState<EmergencyIncident[]>(INITIAL_INCIDENTS);
  const incidents = externalIncidents ?? internalIncidents;
  const setIncidents = externalSetIncidents ?? setInternalIncidents;
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingIncident, setEditingIncident] = useState<EmergencyIncident | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EmergencyIncident | null>(null);

  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [isLoading] = useState(false);

  const regions = useMemo(
    () => Array.from(new Set(incidents.map((i) => i.region))),
    [incidents]
  );

  const stats = useMemo(() => {
    const total = incidents.length;
    const active = incidents.filter((i) => i.status !== 'Resolved').length;
    const critical = incidents.filter((i) => i.severity === 'Critical').length;
    const resolved = incidents.filter((i) => i.status === 'Resolved').length;
    return { total, active, critical, resolved };
  }, [incidents]);

  const filteredIncidents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return incidents.filter((item) => {
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q);
      const matchesSeverity =
        severityFilter === 'All' || item.severity === severityFilter;
      const matchesType = typeFilter === 'All' || item.type === typeFilter;
      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter;
      const matchesRegion =
        regionFilter === 'All' || item.region === regionFilter;
      return (
        matchesSearch &&
        matchesSeverity &&
        matchesType &&
        matchesStatus &&
        matchesRegion
      );
    });
  }, [incidents, search, severityFilter, typeFilter, statusFilter, regionFilter]);

  const selectedIncident = useMemo(
    () => incidents.find((i) => i.id === selectedIncidentId) ?? null,
    [incidents, selectedIncidentId]
  );

  const nextGeneratedId = useMemo(() => {
    const maxNum = incidents.reduce((max, item) => {
      const num = parseInt(item.id.replace(/\D/g, ''), 10);
      return Number.isNaN(num) ? max : Math.max(max, num);
    }, 2041);
    return `INC-${maxNum + 1}`;
  }, [incidents]);

  const handleSaveIncident = (
    payload: Omit<EmergencyIncident, 'timeline' | 'status'>
  ) => {
    if (editingIncident) {
      setIncidents((prev) =>
        prev.map((item) =>
          item.id === editingIncident.id ? { ...item, ...payload } : item
        )
      );
    } else {
      const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
      const newIncident: EmergencyIncident = {
        ...payload,
        status: 'Reported',
        timeline: [
          {
            id: `TL-${Date.now()}`,
            status: 'Reported',
            timestamp: nowStr,
            note: 'Incident registered in AIDNEX Command Centre.',
            updatedBy: 'Ops Coordinator',
          },
        ],
      };
      setIncidents((prev) => [newIncident, ...prev]);
    }
    setFormOpen(false);
    setEditingIncident(null);
  };

  const handleStatusChange = (id: string, newStatus: IncidentStatus) => {
    const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setIncidents((prev) =>
      prev.map((item) => {
        if (item.id !== id || item.status === newStatus) return item;
        return {
          ...item,
          status: newStatus,
          timeline: [
            ...item.timeline,
            {
              id: `TL-${Date.now()}`,
              status: newStatus,
              timestamp: nowStr,
              note: `Status updated to ${newStatus}.`,
              updatedBy: 'Ops Coordinator',
            },
          ],
        };
      })
    );
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setIncidents((prev) => prev.filter((i) => i.id !== deleteTarget.id));
    if (selectedIncidentId === deleteTarget.id) {
      setSelectedIncidentId(null);
    }
    setDeleteTarget(null);
  };

  if (selectedIncident) {
    return (
      <>
        <IncidentDetailView
          incident={selectedIncident}
          relatedRequests={reliefRequests.filter(
            (r) => r.incidentId === selectedIncident.id
          )}
          onBack={() => setSelectedIncidentId(null)}
          onEdit={(inc) => {
            setEditingIncident(inc);
            setFormOpen(true);
          }}
          onDelete={(inc) => setDeleteTarget(inc)}
          onStatusChange={handleStatusChange}
        />

        {formOpen && (
          <IncidentFormModal
            initialIncident={editingIncident}
            generatedId={nextGeneratedId}
            onSave={handleSaveIncident}
            onClose={() => {
              setFormOpen(false);
              setEditingIncident(null);
            }}
          />
        )}

        {deleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
              <h3 className="text-base font-semibold text-slate-900">
                Delete Incident {deleteTarget.id}?
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Are you sure you want to remove{' '}
                <span className="font-semibold text-slate-900">
                  {deleteTarget.title}
                </span>
                ? This action cannot be undone.
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
                >
                  Delete Incident
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="space-y-6">
      {/* Incident Dashboard Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 border-l-4 border-l-blue-900 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Incidents
            </span>
            <FileWarning className="h-4 w-4 text-blue-900" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{stats.total}</p>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-amber-500 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Active Incidents
            </span>
            <Activity className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{stats.active}</p>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-red-600 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Critical Incidents
            </span>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{stats.critical}</p>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-emerald-600 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Resolved Incidents
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{stats.resolved}</p>
        </div>
      </div>

      {/* Search, Filters & Register Button */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search incidents by name or ID"
              placeholder="Search by incident name or ID (e.g. INC-2041)..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-blue-800 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingIncident(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
          >
            <Plus className="h-4 w-4" />
            Register Incident
          </button>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            aria-label="Filter by severity"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-800 focus:outline-none"
          >
            <option value="All">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as IncidentType | 'All')}
            aria-label="Filter by incident type"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-800 focus:outline-none"
          >
            <option value="All">All Types</option>
            <option value="Flood">Flood</option>
            <option value="Fire">Fire</option>
            <option value="Earthquake">Earthquake</option>
            <option value="Cyclone">Cyclone</option>
            <option value="Landslide">Landslide</option>
            <option value="Other">Other</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-800 focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Reported">Reported</option>
            <option value="Verified">Verified</option>
            <option value="Response in Progress">Response in Progress</option>
            <option value="Resolved">Resolved</option>
          </select>

          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            aria-label="Filter by region"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-800 focus:outline-none"
          >
            <option value="All">All Regions</option>
            {regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Incidents Table / States */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-blue-900" />
            Loading incidents...
          </div>
        ) : filteredIncidents.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm font-semibold text-slate-700">
              No matching incidents found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try adjusting your search or filter criteria, or register a new incident.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Incident</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Severity</th>
                  <th className="px-4 py-3">Region</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredIncidents.map((inc) => (
                  <tr key={inc.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-mono text-xs font-semibold text-blue-900">
                        {inc.id}
                      </div>
                      <div className="font-medium text-slate-900">{inc.title}</div>
                      <div className="text-xs text-slate-500">
                        {inc.affectedPeople.toLocaleString()} affected
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-slate-700">
                      {inc.type}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          SEVERITY_BADGE[inc.severity]
                        }`}
                      >
                        {inc.severity}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {inc.region}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={inc.status}
                        onChange={(e) =>
                          handleStatusChange(inc.id, e.target.value as IncidentStatus)
                        }
                        className={`rounded-md border border-slate-200 px-2 py-1 text-xs font-semibold focus:border-blue-800 focus:outline-none ${
                          STATUS_BADGE[inc.status]
                        }`}
                      >
                        <option value="Reported">Reported</option>
                        <option value="Verified">Verified</option>
                        <option value="Response in Progress">
                          Response in Progress
                        </option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedIncidentId(inc.id)}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-900"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingIncident(inc);
                            setFormOpen(true);
                          }}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-900"
                          title="Edit Incident"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(inc)}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          title="Delete Incident"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {formOpen && (
        <IncidentFormModal
          initialIncident={editingIncident}
          generatedId={nextGeneratedId}
          onSave={handleSaveIncident}
          onClose={() => {
            setFormOpen(false);
            setEditingIncident(null);
          }}
        />
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-base font-semibold text-slate-900">
              Delete Incident {deleteTarget.id}?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Are you sure you want to remove{' '}
              <span className="font-semibold text-slate-900">
                {deleteTarget.title}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
              >
                Delete Incident
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
