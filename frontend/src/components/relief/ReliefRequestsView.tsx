import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Eye,
  Edit3,
  Trash2,
  Check,
  X,
  ClipboardList,
  Clock,
  CheckCircle2,
  AlertTriangle,
  PackageCheck,
} from 'lucide-react';
import type {
  EmergencyIncident,
  ReliefPriority,
  ReliefRequest,
  ReliefStatus,
} from '../../types/dashboard';
import { ReliefRequestFormModal } from './ReliefRequestFormModal';

interface ReliefRequestsViewProps {
  requests: ReliefRequest[];
  incidents: EmergencyIncident[];
  onCreateRequest: (
    payload: Omit<ReliefRequest, 'status' | 'quantityAllocated'>
  ) => void;
  onUpdateRequest: (
    id: string,
    payload: Omit<ReliefRequest, 'status' | 'quantityAllocated'>
  ) => void;
  onStatusChange: (id: string, status: ReliefStatus) => void;
  onDeleteRequest: (id: string) => void;
}

const PRIORITY_BADGE: Record<ReliefPriority, string> = {
  Critical: 'bg-red-50 text-red-700 ring-1 ring-red-200',
  High: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  Medium: 'bg-blue-50 text-blue-800 ring-1 ring-blue-200',
  Low: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200',
};

const STATUS_BADGE: Record<ReliefStatus, string> = {
  Pending: 'bg-slate-100 text-slate-700',
  'Under Review': 'bg-blue-50 text-blue-800',
  Approved: 'bg-indigo-50 text-indigo-800',
  Rejected: 'bg-red-50 text-red-700',
  'Partially Fulfilled': 'bg-amber-50 text-amber-800',
  Fulfilled: 'bg-emerald-50 text-emerald-700',
};

export const ReliefRequestsView: React.FC<ReliefRequestsViewProps> = ({
  requests,
  incidents,
  onCreateRequest,
  onUpdateRequest,
  onStatusChange,
  onDeleteRequest,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingRequest, setEditingRequest] = useState<ReliefRequest | null>(
    null
  );
  const [viewingRequest, setViewingRequest] = useState<ReliefRequest | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<ReliefRequest | null>(null);

  const stats = useMemo(() => {
    const total = requests.length;
    const pending = requests.filter(
      (r) => r.status === 'Pending' || r.status === 'Under Review'
    ).length;
    const approved = requests.filter((r) => r.status === 'Approved').length;
    const fulfilled = requests.filter((r) => r.status === 'Fulfilled').length;
    const urgent = requests.filter(
      (r) => r.priority === 'Critical' || r.priority === 'High'
    ).length;
    return { total, pending, approved, fulfilled, urgent };
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests.filter((r) => {
      const matchesSearch =
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.itemName.toLowerCase().includes(q) ||
        r.incidentId.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'All' || r.status === statusFilter;
      const matchesPriority =
        priorityFilter === 'All' || r.priority === priorityFilter;
      const matchesCategory =
        categoryFilter === 'All' || r.category === categoryFilter;
      return (
        matchesSearch && matchesStatus && matchesPriority && matchesCategory
      );
    });
  }, [requests, search, statusFilter, priorityFilter, categoryFilter]);

  const nextGeneratedId = useMemo(() => {
    const maxNum = requests.reduce((max, item) => {
      const num = parseInt(item.id.replace(/\D/g, ''), 10);
      return Number.isNaN(num) ? max : Math.max(max, num);
    }, 1005);
    return `REL-${maxNum + 1}`;
  }, [requests]);

  const handleSave = (
    payload: Omit<ReliefRequest, 'status' | 'quantityAllocated'>
  ) => {
    if (editingRequest) {
      onUpdateRequest(editingRequest.id, payload);
    } else {
      onCreateRequest(payload);
    }
    setFormOpen(false);
    setEditingRequest(null);
  };

  return (
    <div className="space-y-6">
      {/* 5 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-200 border-l-4 border-l-blue-900 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Requests
            </span>
            <ClipboardList className="h-4 w-4 text-blue-900" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{stats.total}</p>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-amber-500 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Pending
            </span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.pending}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-indigo-600 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Approved
            </span>
            <CheckCircle2 className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.approved}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-emerald-600 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Fulfilled
            </span>
            <PackageCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.fulfilled}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-red-600 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Urgent
            </span>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{stats.urgent}</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search relief requests by ID or item"
              placeholder="Search by Request ID, item name, or Incident ID..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-blue-800 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingRequest(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
          >
            <Plus className="h-4 w-4" />
            Create Relief Request
          </button>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by request status"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-800 focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Under Review">Under Review</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Partially Fulfilled">Partially Fulfilled</option>
            <option value="Fulfilled">Fulfilled</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter by priority"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-800 focus:outline-none"
          >
            <option value="All">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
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
      </div>

      {/* Requests Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        {filteredRequests.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm font-semibold text-slate-700">
              No relief requests match your filters
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Adjust your search/filters or create a new relief request.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Request &amp; Item</th>
                  <th className="px-4 py-3">Incident</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Progress</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-mono text-xs font-semibold text-blue-900">
                        {req.id}
                      </div>
                      <div className="font-medium text-slate-900">
                        {req.itemName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {req.category} · {req.deliveryLocation}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                      {req.incidentId}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          PRIORITY_BADGE[req.priority]
                        }`}
                      >
                        {req.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      <span className="font-semibold">
                        {req.quantityAllocated}
                      </span>{' '}
                      / {req.quantityRequired} {req.unit}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={req.status}
                        onChange={(e) =>
                          onStatusChange(req.id, e.target.value as ReliefStatus)
                        }
                        className={`rounded-md border border-slate-200 px-2 py-1 text-xs font-semibold focus:border-blue-800 focus:outline-none ${
                          STATUS_BADGE[req.status]
                        }`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Under Review">Under Review</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Partially Fulfilled">
                          Partially Fulfilled
                        </option>
                        <option value="Fulfilled">Fulfilled</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        {(req.status === 'Pending' ||
                          req.status === 'Under Review') && (
                          <>
                            <button
                              type="button"
                              onClick={() => onStatusChange(req.id, 'Approved')}
                              className="rounded-md p-1.5 text-emerald-600 hover:bg-emerald-50"
                              title="Approve Request"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onStatusChange(req.id, 'Rejected')}
                              className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                              title="Reject Request"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => setViewingRequest(req)}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-900"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRequest(req);
                            setFormOpen(true);
                          }}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-blue-900"
                          title="Edit Request"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(req)}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          title="Delete Request"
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

      {/* Create / Edit Modal */}
      {formOpen && (
        <ReliefRequestFormModal
          initialRequest={editingRequest}
          generatedId={nextGeneratedId}
          incidents={incidents}
          onSave={handleSave}
          onClose={() => {
            setFormOpen(false);
            setEditingRequest(null);
          }}
        />
      )}

      {/* View Details Modal */}
      {viewingRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="font-mono text-xs font-semibold text-blue-900">
                  {viewingRequest.id} · {viewingRequest.incidentId}
                </span>
                <h3 className="mt-1 text-base font-bold text-slate-900">
                  {viewingRequest.itemName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingRequest(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-2 text-xs text-slate-700">
              <p>
                <span className="font-semibold">Category:</span>{' '}
                {viewingRequest.category}
              </p>
              <p>
                <span className="font-semibold">Priority:</span>{' '}
                {viewingRequest.priority}
              </p>
              <p>
                <span className="font-semibold">Status:</span>{' '}
                {viewingRequest.status}
              </p>
              <p>
                <span className="font-semibold">Quantity:</span>{' '}
                {viewingRequest.quantityAllocated} allocated /{' '}
                {viewingRequest.quantityRequired} {viewingRequest.unit} required
              </p>
              <p>
                <span className="font-semibold">Delivery Location:</span>{' '}
                {viewingRequest.deliveryLocation}
              </p>
              <p>
                <span className="font-semibold">People Affected:</span>{' '}
                {viewingRequest.affectedPeople.toLocaleString()}
              </p>
              <p>
                <span className="font-semibold">Request Date:</span>{' '}
                {viewingRequest.requestDate}
              </p>
              <p className="pt-1 text-slate-600">{viewingRequest.description}</p>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setViewingRequest(null)}
                className="rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-base font-semibold text-slate-900">
              Delete Request {deleteTarget.id}?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Are you sure you want to remove{' '}
              <span className="font-semibold text-slate-900">
                {deleteTarget.itemName}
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
                onClick={() => {
                  onDeleteRequest(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
              >
                Delete Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
