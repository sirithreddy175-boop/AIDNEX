import React from 'react';
import { AlertCircle } from 'lucide-react';
import { SIMULATED_INCIDENTS } from '../../data/simulatedData';
import type { SeverityLevel } from '../../types/dashboard';

const SEVERITY_BADGE: Record<SeverityLevel, string> = {
  Critical: 'bg-red-50 text-red-700 ring-1 ring-red-200',
  High: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  Moderate: 'bg-blue-50 text-blue-800 ring-1 ring-blue-200',
};

export const IncidentActivity: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div className="flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-red-600" />
          <h2 className="text-sm font-semibold text-slate-900">Incident Activity</h2>
        </div>
        <span className="text-xs font-medium text-slate-500">
          Simulated Feed
        </span>
      </div>

      <div className="divide-y divide-slate-100">
        {SIMULATED_INCIDENTS.map((incident) => (
          <div
            key={incident.id}
            className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold text-blue-900">
                  {incident.id}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    SEVERITY_BADGE[incident.severity]
                  }`}
                >
                  {incident.severity}
                </span>
              </div>
              <p className="mt-1 text-sm font-medium text-slate-900">
                {incident.title}
              </p>
              <p className="text-xs text-slate-500">
                {incident.region} · Est. affected: {incident.affectedPopulation}
              </p>
            </div>
            <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                {incident.status}
              </span>
              <span className="text-[11px] text-slate-400">{incident.updatedAt}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
