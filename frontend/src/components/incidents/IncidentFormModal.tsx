import React, { useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import type {
  EmergencyIncident,
  IncidentSeverity,
  IncidentType,
} from '../../types/dashboard';

interface IncidentFormModalProps {
  initialIncident?: EmergencyIncident | null;
  generatedId: string;
  onSave: (incident: Omit<EmergencyIncident, 'timeline' | 'status'>) => void;
  onClose: () => void;
}

const INCIDENT_TYPES: IncidentType[] = [
  'Flood',
  'Fire',
  'Earthquake',
  'Cyclone',
  'Landslide',
  'Other',
];

const SEVERITIES: IncidentSeverity[] = ['Low', 'Medium', 'High', 'Critical'];

export const IncidentFormModal: React.FC<IncidentFormModalProps> = ({
  initialIncident,
  generatedId,
  onSave,
  onClose,
}) => {
  const [title, setTitle] = useState(initialIncident?.title ?? '');
  const [type, setType] = useState<IncidentType>(initialIncident?.type ?? 'Flood');
  const [severity, setSeverity] = useState<IncidentSeverity>(
    initialIncident?.severity ?? 'High'
  );
  const [location, setLocation] = useState(initialIncident?.location ?? '');
  const [region, setRegion] = useState(initialIncident?.region ?? '');
  const [description, setDescription] = useState(
    initialIncident?.description ?? ''
  );
  const [affectedPeople, setAffectedPeople] = useState(
    initialIncident?.affectedPeople?.toString() ?? '0'
  );
  const [reportedAt, setReportedAt] = useState(
    initialIncident?.reportedAt ?? new Date().toISOString().slice(0, 16)
  );
  const [contactInfo, setContactInfo] = useState(
    initialIncident?.contactInfo ?? ''
  );
  const [error, setError] = useState<string | null>(null);

  const isEditing = Boolean(initialIncident);
  const incidentId = initialIncident?.id ?? generatedId;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !location.trim() || !region.trim() || !contactInfo.trim()) {
      setError('Please fill in all required fields (Title, Location, Region, Contact).');
      return;
    }
    const parsedPeople = Number(affectedPeople);
    if (Number.isNaN(parsedPeople) || parsedPeople < 0) {
      setError('Number of affected people must be a valid non-negative number.');
      return;
    }

    onSave({
      id: incidentId,
      title: title.trim(),
      type,
      severity,
      location: location.trim(),
      region: region.trim(),
      description: description.trim() || 'No additional description provided.',
      affectedPeople: parsedPeople,
      reportedAt,
      contactInfo: contactInfo.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {isEditing ? 'Edit Emergency Incident' : 'Register Emergency Incident'}
            </h2>
            <p className="text-xs text-slate-500">
              Incident ID: <span className="font-mono font-semibold text-blue-900">{incidentId}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Incident Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Flash Flood — North River Basin"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Incident Type *
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as IncidentType)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
              >
                {INCIDENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Severity *
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as IncidentSeverity)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
              >
                {SEVERITIES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Location *
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Ward 4–9, Dhemaji"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Affected Region *
              </label>
              <input
                type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="e.g., Sector 4 · Riverine Zone"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Number of Affected People *
              </label>
              <input
                type="number"
                min={0}
                value={affectedPeople}
                onChange={(e) => setAffectedPeople(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Reported Date &amp; Time *
              </label>
              <input
                type="datetime-local"
                value={reportedAt}
                onChange={(e) => setReportedAt(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Contact Information *
            </label>
            <input
              type="text"
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
              placeholder="e.g., District Control Room · +91-98001-44210"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Situation summary, access constraints, immediate hazards..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              {isEditing ? 'Save Changes' : 'Register Incident'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
