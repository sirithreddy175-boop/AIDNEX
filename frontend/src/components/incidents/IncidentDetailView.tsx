import React from 'react';
import {
  ArrowLeft,
  MapPin,
  Users,
  Phone,
  Clock,
  Edit3,
  Trash2,
  ClipboardList,
} from 'lucide-react';
import type {
  EmergencyIncident,
  IncidentSeverity,
  IncidentStatus,
  ReliefRequest,
} from '../../types/dashboard';

interface IncidentDetailViewProps {
  incident: EmergencyIncident;
  relatedRequests: ReliefRequest[];
  onBack: () => void;
  onEdit: (incident: EmergencyIncident) => void;
  onDelete: (incident: EmergencyIncident) => void;
  onStatusChange: (id: string, status: IncidentStatus) => void;
}

const SEVERITY_BADGE: Record<IncidentSeverity, string> = {
  Critical: 'bg-red-50 text-red-700 ring-1 ring-red-200',
  High: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  Medium: 'bg-blue-50 text-blue-800 ring-1 ring-blue-200',
  Low: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200',
};

const STATUS_OPTIONS: IncidentStatus[] = [
  'Reported',
  'Verified',
  'Response in Progress',
  'Resolved',
];

export const IncidentDetailView: React.FC<IncidentDetailViewProps> = ({
  incident,
  relatedRequests,
  onBack,
  onEdit,
  onDelete,
  onStatusChange,
}) => {
  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Incidents
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(incident)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => onDelete(incident)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      </div>

      {/* Main Details Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-blue-900">
                {incident.id}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  SEVERITY_BADGE[incident.severity]
                }`}
              >
                {incident.severity} Severity
              </span>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                {incident.type}
              </span>
            </div>
            <h2 className="mt-2 text-lg font-bold text-slate-900">
              {incident.title}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-500">
              Status:
            </label>
            <select
              value={incident.status}
              onChange={(e) =>
                onStatusChange(incident.id, e.target.value as IncidentStatus)
              }
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-800 focus:outline-none"
            >
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-700">
          {incident.description}
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-blue-900" />
              Location &amp; Region
            </div>
            <p className="mt-1 text-xs font-semibold text-slate-900">
              {incident.location}
            </p>
            <p className="text-[11px] text-slate-500">{incident.region}</p>
          </div>

          <div className="rounded-lg bg-slate-50 p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Users className="h-3.5 w-3.5 text-blue-900" />
              Affected Population
            </div>
            <p className="mt-1 text-sm font-bold text-slate-900">
              {incident.affectedPeople.toLocaleString()}
            </p>
            <p className="text-[11px] text-slate-500">Estimated people</p>
          </div>

          <div className="rounded-lg bg-slate-50 p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Clock className="h-3.5 w-3.5 text-blue-900" />
              Reported At
            </div>
            <p className="mt-1 text-xs font-semibold text-slate-900">
              {incident.reportedAt.replace('T', ' ')}
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Phone className="h-3.5 w-3.5 text-blue-900" />
              Field Contact
            </div>
            <p className="mt-1 text-xs font-semibold text-slate-900">
              {incident.contactInfo}
            </p>
          </div>
        </div>
      </div>

      {/* Timeline + Related Relief Requests */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h3 className="text-sm font-semibold text-slate-900">
            Status Change Timeline
          </h3>
          <div className="mt-4 space-y-4">
            {incident.timeline.map((entry) => (
              <div key={entry.id} className="flex gap-3">
                <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-blue-900" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-900">
                      {entry.status}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {entry.timestamp} · {entry.updatedBy}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600">{entry.note}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Related Relief Requests
            </h3>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
              {relatedRequests.length}
            </span>
          </div>

          {relatedRequests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <ClipboardList className="h-6 w-6 text-slate-400" />
              <p className="mt-2 text-xs text-slate-500">
                No relief requests linked to {incident.id} yet.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {relatedRequests.map((req) => (
                <div key={req.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-blue-900">
                      {req.id}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {req.priority}
                      </span>
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-800">
                        {req.status}
                      </span>
                    </div>
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-900">
                    {req.itemName}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Allocated: {req.quantityAllocated} / {req.quantityRequired}{' '}
                    {req.unit}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
