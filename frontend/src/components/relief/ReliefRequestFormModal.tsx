import React, { useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import type {
  EmergencyIncident,
  ReliefCategory,
  ReliefPriority,
  ReliefRequest,
} from '../../types/dashboard';

interface ReliefRequestFormModalProps {
  initialRequest?: ReliefRequest | null;
  generatedId: string;
  incidents: EmergencyIncident[];
  onSave: (
    payload: Omit<ReliefRequest, 'status' | 'quantityAllocated'>
  ) => void;
  onClose: () => void;
}

const CATEGORIES: ReliefCategory[] = [
  'Food',
  'Drinking Water',
  'Medical Supplies',
  'Clothing',
  'Shelter',
  'Rescue Equipment',
  'Other',
];

const PRIORITIES: ReliefPriority[] = ['Low', 'Medium', 'High', 'Critical'];

export const ReliefRequestFormModal: React.FC<ReliefRequestFormModalProps> = ({
  initialRequest,
  generatedId,
  incidents,
  onSave,
  onClose,
}) => {
  const [incidentId, setIncidentId] = useState(
    initialRequest?.incidentId ?? incidents[0]?.id ?? ''
  );
  const [category, setCategory] = useState<ReliefCategory>(
    initialRequest?.category ?? 'Food'
  );
  const [itemName, setItemName] = useState(initialRequest?.itemName ?? '');
  const [quantityRequired, setQuantityRequired] = useState(
    initialRequest?.quantityRequired?.toString() ?? '100'
  );
  const [unit, setUnit] = useState(initialRequest?.unit ?? 'units');
  const [priority, setPriority] = useState<ReliefPriority>(
    initialRequest?.priority ?? 'High'
  );
  const [deliveryLocation, setDeliveryLocation] = useState(
    initialRequest?.deliveryLocation ?? ''
  );
  const [affectedPeople, setAffectedPeople] = useState(
    initialRequest?.affectedPeople?.toString() ?? '0'
  );
  const [description, setDescription] = useState(
    initialRequest?.description ?? ''
  );
  const [requestDate, setRequestDate] = useState(
    initialRequest?.requestDate ?? new Date().toISOString().slice(0, 10)
  );
  const [error, setError] = useState<string | null>(null);

  const isEditing = Boolean(initialRequest);
  const requestId = initialRequest?.id ?? generatedId;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incidentId || !itemName.trim() || !deliveryLocation.trim()) {
      setError(
        'Please select a linked incident and fill in Item Name and Delivery Location.'
      );
      return;
    }
    const qty = Number(quantityRequired);
    const people = Number(affectedPeople);
    if (Number.isNaN(qty) || qty <= 0) {
      setError('Quantity required must be greater than 0.');
      return;
    }
    if (Number.isNaN(people) || people < 0) {
      setError('Affected people must be a valid non-negative number.');
      return;
    }

    onSave({
      id: requestId,
      incidentId,
      category,
      itemName: itemName.trim(),
      quantityRequired: qty,
      unit: unit.trim() || 'units',
      priority,
      deliveryLocation: deliveryLocation.trim(),
      affectedPeople: people,
      description: description.trim() || 'Standard relief request.',
      requestDate,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {isEditing ? 'Edit Relief Request' : 'Create Relief Request'}
            </h2>
            <p className="text-xs text-slate-500">
              Request ID:{' '}
              <span className="font-mono font-semibold text-blue-900">
                {requestId}
              </span>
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
              Linked Emergency Incident *
            </label>
            <select
              value={incidentId}
              onChange={(e) => setIncidentId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
            >
              {incidents.map((inc) => (
                <option key={inc.id} value={inc.id}>
                  {inc.id} — {inc.title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Relief Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ReliefCategory)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Priority *
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as ReliefPriority)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Item Name *
              </label>
              <input
                type="text"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="e.g., Potable Water Jerrycans (20L)"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Unit
              </label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="units / kits / packs"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Quantity Required *
              </label>
              <input
                type="number"
                min={1}
                value={quantityRequired}
                onChange={(e) => setQuantityRequired(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                People Affected *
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
                Request Date *
              </label>
              <input
                type="date"
                value={requestDate}
                onChange={(e) => setRequestDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Delivery Location *
            </label>
            <input
              type="text"
              value={deliveryLocation}
              onChange={(e) => setDeliveryLocation(e.target.value)}
              placeholder="e.g., Dhemaji Relief Camp A, Ward 4"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Request Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Additional delivery or urgency notes..."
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
              {isEditing ? 'Save Changes' : 'Submit Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
