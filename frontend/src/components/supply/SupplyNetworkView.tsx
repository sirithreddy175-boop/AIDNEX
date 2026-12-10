import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  AlertTriangle,
  ArrowRightLeft,
  History,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import type {
  ReliefRequest,
  SupplyAllocation,
  SupplyItem,
} from '../../types/dashboard';
import { SupplyFormModal } from './SupplyFormModal';

interface SupplyNetworkViewProps {
  supplies: SupplyItem[];
  requests: ReliefRequest[];
  allocations: SupplyAllocation[];
  onAddSupply: (payload: Omit<SupplyItem, 'lastUpdated'>) => void;
  onUpdateSupply: (id: string, payload: Omit<SupplyItem, 'lastUpdated'>) => void;
  onDeleteSupply: (id: string) => void;
  onAllocateSupply: (
    requestId: string,
    supplyId: string,
    quantity: number
  ) => { ok: boolean; error?: string };
}

export const SupplyNetworkView: React.FC<SupplyNetworkViewProps> = ({
  supplies,
  requests,
  allocations,
  onAddSupply,
  onUpdateSupply,
  onDeleteSupply,
  onAllocateSupply,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [formOpen, setFormOpen] = useState(false);
  const [editingSupply, setEditingSupply] = useState<SupplyItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SupplyItem | null>(null);

  // Allocation form state
  const eligibleRequests = useMemo(
    () =>
      requests.filter(
        (r) =>
          (r.status === 'Approved' || r.status === 'Partially Fulfilled') &&
          r.quantityRequired - r.quantityAllocated > 0
      ),
    [requests]
  );

  const [selectedRequestId, setSelectedRequestId] = useState('');
  const [selectedSupplyId, setSelectedSupplyId] = useState('');
  const [allocQty, setAllocQty] = useState('');
  const [allocMessage, setAllocMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const filteredSupplies = useMemo(() => {
    const q = search.trim().toLowerCase();
    return supplies.filter((s) => {
      const matchesSearch =
        !q ||
        s.id.toLowerCase().includes(q) ||
        s.itemName.toLowerCase().includes(q) ||
        s.storageLocation.toLowerCase().includes(q);
      const matchesCategory =
        categoryFilter === 'All' || s.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [supplies, search, categoryFilter]);

  const nextGeneratedId = useMemo(() => {
    const maxNum = supplies.reduce((max, item) => {
      const num = parseInt(item.id.replace(/\D/g, ''), 10);
      return Number.isNaN(num) ? max : Math.max(max, num);
    }, 305);
    return `SUP-${maxNum + 1}`;
  }, [supplies]);

  const activeRequest = useMemo(
    () => eligibleRequests.find((r) => r.id === selectedRequestId) ?? null,
    [eligibleRequests, selectedRequestId]
  );

  const activeSupply = useMemo(
    () => supplies.find((s) => s.id === selectedSupplyId) ?? null,
    [supplies, selectedSupplyId]
  );

  const handleSaveSupply = (payload: Omit<SupplyItem, 'lastUpdated'>) => {
    if (editingSupply) {
      onUpdateSupply(editingSupply.id, payload);
    } else {
      onAddSupply(payload);
    }
    setFormOpen(false);
    setEditingSupply(null);
  };

  const handleAllocateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAllocMessage(null);

    if (!selectedRequestId || !selectedSupplyId) {
      setAllocMessage({
        type: 'error',
        text: 'Select both an approved relief request and a supply item.',
      });
      return;
    }

    const qty = Number(allocQty);
    if (Number.isNaN(qty) || qty <= 0) {
      setAllocMessage({
        type: 'error',
        text: 'Allocation quantity must be greater than 0.',
      });
      return;
    }

    const result = onAllocateSupply(selectedRequestId, selectedSupplyId, qty);
    if (!result.ok) {
      setAllocMessage({
        type: 'error',
        text: result.error ?? 'Allocation failed.',
      });
      return;
    }

    setAllocMessage({
      type: 'success',
      text: `Allocated ${qty} units to ${selectedRequestId} and updated inventory.`,
    });
    setAllocQty('');
  };

  return (
    <div className="space-y-6">
      {/* Supply Allocation Panel */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <ArrowRightLeft className="h-4 w-4 text-blue-900" />
          <h2 className="text-sm font-semibold text-slate-900">
            Supply Allocation
          </h2>
        </div>

        <form
          onSubmit={handleAllocateSubmit}
          className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-4"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Approved Relief Request
            </label>
            <select
              value={selectedRequestId}
              onChange={(e) => setSelectedRequestId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-blue-800 focus:outline-none"
            >
              <option value="">Select request...</option>
              {eligibleRequests.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.id} — {r.itemName} (Need:{' '}
                  {r.quantityRequired - r.quantityAllocated} {r.unit})
                </option>
              ))}
            </select>
            {activeRequest && (
              <p className="mt-1 text-[11px] text-slate-500">
                Remaining:{' '}
                <span className="font-semibold text-slate-800">
                  {activeRequest.quantityRequired -
                    activeRequest.quantityAllocated}{' '}
                  {activeRequest.unit}
                </span>
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Available Supply
            </label>
            <select
              value={selectedSupplyId}
              onChange={(e) => setSelectedSupplyId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-blue-800 focus:outline-none"
            >
              <option value="">Select supply...</option>
              {supplies.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} — {s.itemName} ({s.availableQuantity} {s.unit})
                </option>
              ))}
            </select>
            {activeSupply && (
              <p className="mt-1 text-[11px] text-slate-500">
                In stock:{' '}
                <span className="font-semibold text-slate-800">
                  {activeSupply.availableQuantity} {activeSupply.unit}
                </span>
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Allocation Quantity
            </label>
            <input
              type="number"
              min={1}
              value={allocQty}
              onChange={(e) => setAllocQty(e.target.value)}
              placeholder="Enter quantity"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-blue-800 focus:outline-none"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              Allocate Supplies
            </button>
          </div>
        </form>

        {allocMessage && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-3 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
              allocMessage.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            {allocMessage.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{allocMessage.text}</span>
          </div>
        )}
      </div>

      {/* Supply Inventory Search & Add */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search supplies by ID, name, or depot"
                placeholder="Search by Supply ID, item name, or depot..."
                className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-blue-800 focus:outline-none"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter supplies by category"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-800 focus:outline-none"
            >
              <option value="All">All Categories</option>
              <option value="Food">Food</option>
              <option value="Drinking Water">Drinking Water</option>
              <option value="Medical Supplies">Medical Supplies</option>
              <option value="Clothing">Clothing</option>
              <option value="Shelter">Shelter</option>
              <option value="Rescue Equipment">Rescue Equipment</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingSupply(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
          >
            <Plus className="h-4 w-4" />
            Add Supplies
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        {filteredSupplies.length === 0 ? (
          <div className="py-14 text-center">
            <p className="text-sm font-semibold text-slate-700">
              No supply items found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Adjust your search/filters or add new inventory.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Supply Item</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Available</th>
                  <th className="px-4 py-3">Storage Location</th>
                  <th className="px-4 py-3">Last Updated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSupplies.map((item) => {
                  const isLowStock =
                    item.availableQuantity <= item.lowStockThreshold;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <div className="font-mono text-xs font-semibold text-blue-900">
                          {item.id}
                        </div>
                        <div className="font-medium text-slate-900">
                          {item.itemName}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        {item.category}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">
                            {item.availableQuantity} {item.unit}
                          </span>
                          {isLowStock && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700 ring-1 ring-red-200">
                              <AlertTriangle className="h-3 w-3" />
                              Low Stock
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {item.storageLocation}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {item.lastUpdated}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSupply(item);
                              setFormOpen(true);
                            }}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-900"
                            title="Edit Supply"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                            title="Remove Supply"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Allocation History */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <History className="h-4 w-4 text-blue-900" />
          <h2 className="text-sm font-semibold text-slate-900">
            Allocation History
          </h2>
        </div>

        {allocations.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500">
            No supply allocations recorded yet.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-slate-100">
            {allocations.map((alc) => (
              <div
                key={alc.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
              >
                <div>
                  <span className="font-mono font-semibold text-blue-900">
                    {alc.id}
                  </span>{' '}
                  · Allocated{' '}
                  <span className="font-semibold text-slate-900">
                    {alc.quantity} {alc.unit}
                  </span>{' '}
                  of {alc.itemName} to{' '}
                  <span className="font-mono font-semibold text-slate-800">
                    {alc.requestId}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400">
                  {alc.allocatedAt} · {alc.allocatedBy}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {formOpen && (
        <SupplyFormModal
          initialSupply={editingSupply}
          generatedId={nextGeneratedId}
          onSave={handleSaveSupply}
          onClose={() => {
            setFormOpen(false);
            setEditingSupply(null);
          }}
        />
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-base font-semibold text-slate-900">
              Remove {deleteTarget.id}?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Are you sure you want to remove{' '}
              <span className="font-semibold text-slate-900">
                {deleteTarget.itemName}
              </span>{' '}
              from inventory?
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
                onClick={() => {
                  onDeleteSupply(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
              >
                Remove Item
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
