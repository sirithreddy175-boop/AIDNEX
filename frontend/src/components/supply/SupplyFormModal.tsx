import React, { useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import type { ReliefCategory, SupplyItem } from '../../types/dashboard';

interface SupplyFormModalProps {
  initialSupply?: SupplyItem | null;
  generatedId: string;
  onSave: (payload: Omit<SupplyItem, 'lastUpdated'>) => void;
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

export const SupplyFormModal: React.FC<SupplyFormModalProps> = ({
  initialSupply,
  generatedId,
  onSave,
  onClose,
}) => {
  const [itemName, setItemName] = useState(initialSupply?.itemName ?? '');
  const [category, setCategory] = useState<ReliefCategory>(
    initialSupply?.category ?? 'Food'
  );
  const [availableQuantity, setAvailableQuantity] = useState(
    initialSupply?.availableQuantity?.toString() ?? '100'
  );
  const [unit, setUnit] = useState(initialSupply?.unit ?? 'units');
  const [storageLocation, setStorageLocation] = useState(
    initialSupply?.storageLocation ?? ''
  );
  const [lowStockThreshold, setLowStockThreshold] = useState(
    initialSupply?.lowStockThreshold?.toString() ?? '50'
  );
  const [error, setError] = useState<string | null>(null);

  const isEditing = Boolean(initialSupply);
  const supplyId = initialSupply?.id ?? generatedId;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim() || !storageLocation.trim()) {
      setError('Item Name and Storage Location are required.');
      return;
    }
    const qty = Number(availableQuantity);
    const threshold = Number(lowStockThreshold);
    if (Number.isNaN(qty) || qty < 0) {
      setError('Available quantity must be 0 or greater.');
      return;
    }
    if (Number.isNaN(threshold) || threshold < 0) {
      setError('Low stock threshold must be 0 or greater.');
      return;
    }

    onSave({
      id: supplyId,
      itemName: itemName.trim(),
      category,
      availableQuantity: qty,
      unit: unit.trim() || 'units',
      storageLocation: storageLocation.trim(),
      lowStockThreshold: threshold,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {isEditing ? 'Edit Supply Item' : 'Add Supply Item'}
            </h2>
            <p className="text-xs text-slate-500">
              Supply ID:{' '}
              <span className="font-mono font-semibold text-blue-900">
                {supplyId}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Category *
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Available Quantity *
              </label>
              <input
                type="number"
                min={0}
                value={availableQuantity}
                onChange={(e) => setAvailableQuantity(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Low-Stock Warning Threshold
              </label>
              <input
                type="number"
                min={0}
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-800 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Storage Location *
            </label>
            <input
              type="text"
              value={storageLocation}
              onChange={(e) => setStorageLocation(e.target.value)}
              placeholder="e.g., Depot A · North Hub"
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
              {isEditing ? 'Save Changes' : 'Add Supply'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
