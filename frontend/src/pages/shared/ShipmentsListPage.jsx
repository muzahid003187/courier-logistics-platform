import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FiEdit2,
  FiEye,
  FiPlusCircle,
  FiRefreshCw,
  FiSearch,
  FiTrash2,
  FiTruck,
  FiX,
} from 'react-icons/fi';
import { courierApi } from '../../api/courierApi';
import { shipmentApi } from '../../api/shipmentApi';
import Breadcrumb from '../../components/common/Breadcrumb';
import CategoryBadge from '../../components/common/CategoryBadge';
import ConfirmModal from '../../components/common/ConfirmModal';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { TableSkeleton } from '../../components/common/LoadingSkeleton';
import StatusBadge from '../../components/common/StatusBadge';
import Pagination from '../../components/data/Pagination';
import AssignCourierModal from '../../components/forms/AssignCourierModal';
import StatusUpdateModal from '../../components/forms/StatusUpdateModal';
import { useDebounce } from '../../hooks/useDebounce';
import { SHIPMENT_CATEGORIES, SHIPMENT_STATUSES } from '../../utils/constants';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function ShipmentsListPage({ isAdmin = false }) {
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(searchInput, 300);

  const statusFilter = searchParams.get('status') || '';
  const categoryFilter = searchParams.get('category') || '';
  const dateFrom = searchParams.get('date_from') || '';
  const dateTo = searchParams.get('date_to') || '';
  const sortBy = searchParams.get('sort_by') || 'created_at';
  const sortOrder = searchParams.get('sort_order') || 'desc';
  const page = Number(searchParams.get('page') || '1');
  const pageSize = Number(searchParams.get('page_size') || '10');

  const [data, setData] = useState({ items: [], total: 0, total_pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Admin helpers
  const [couriers, setCouriers] = useState([]);
  const [statusModalTarget, setStatusModalTarget] = useState(null);
  const [assignModalTarget, setAssignModalTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const basePath = isAdmin ? '/admin/shipments' : '/shipments';

  const updateParams = useCallback(
    (updates, resetPage = true) => {
      const next = new URLSearchParams(searchParams);
      Object.entries(updates).forEach(([key, value]) => {
        if (value === '' || value === null || value === undefined) {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      });
      if (resetPage) next.set('page', '1');
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  // Sync debounced search into URL
  useEffect(() => {
    const current = searchParams.get('search') || '';
    if (debouncedSearch !== current) {
      updateParams({ search: debouncedSearch.trim() }, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const fetchShipments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        page_size: pageSize,
        sort_by: sortBy,
        sort_order: sortOrder,
      };
      const urlSearch = searchParams.get('search');
      if (urlSearch) params.search = urlSearch;
      if (statusFilter) params.status = statusFilter;
      if (categoryFilter) params.category = categoryFilter;
      if (dateFrom) params.date_from = dateFrom;
      if (dateTo) params.date_to = dateTo;

      const res = await shipmentApi.list(params);
      setData(res);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to fetch shipments.'));
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, sortBy, sortOrder, searchParams, statusFilter, categoryFilter, dateFrom, dateTo]);

  useEffect(() => {
    fetchShipments();
  }, [fetchShipments]);

  useEffect(() => {
    if (isAdmin) {
      courierApi.listAvailable().then(setCouriers).catch(() => {});
    }
  }, [isAdmin]);

  const clearFilters = () => {
    setSearchInput('');
    setSearchParams({ page: '1', page_size: String(pageSize) }, { replace: true });
  };

  const hasActiveFilters = Boolean(
    searchInput || statusFilter || categoryFilter || dateFrom || dateTo
  );

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setActionLoading(true);
    try {
      await shipmentApi.remove(deleteTarget.id);
      toast.success(`Shipment ${deleteTarget.tracking_id} deleted.`);
      setDeleteTarget(null);
      fetchShipments();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not delete shipment.'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusUpdate = async (payload) => {
    if (!statusModalTarget) return;
    setActionLoading(true);
    try {
      await shipmentApi.updateStatus(statusModalTarget.id, payload);
      toast.success(`Status updated for ${statusModalTarget.tracking_id}.`);
      setStatusModalTarget(null);
      fetchShipments();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update status.'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleAssignCourier = async (courierId) => {
    if (!assignModalTarget) return;
    setActionLoading(true);
    try {
      await shipmentApi.assignCourier(assignModalTarget.id, courierId);
      toast.success(`Courier assignment saved for ${assignModalTarget.tracking_id}.`);
      setAssignModalTarget(null);
      fetchShipments();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to assign courier.'));
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <Breadcrumb
        items={[
          { label: isAdmin ? 'Admin' : 'Dashboard', to: isAdmin ? '/admin' : '/dashboard' },
          { label: isAdmin ? 'All Shipments' : 'My Shipments' },
        ]}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {isAdmin ? 'Manage Shipments' : 'My Shipments'}
          </h1>
          <p className="text-sm text-base-content/60 mt-0.5">
            Search, filter, sort, and manage {isAdmin ? 'all platform' : 'your'} deliveries.
          </p>
        </div>
        <Link to={`${basePath}/new`} className="btn btn-primary btn-sm sm:btn-md gap-2 self-start">
          <FiPlusCircle className="w-4 h-4" /> New Shipment
        </Link>
      </div>

      {/* Search, Filters & Sort Bar */}
      <div className="page-card p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-4 relative">
            <FiSearch className="w-4 h-4 text-base-content/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search tracking ID, title, name, or city..."
              className="input input-bordered input-sm w-full pl-9 pr-8 rounded-xl h-10"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-base-content/45 hover:text-base-content"
                aria-label="Clear search"
              >
                <FiX className="w-4 h-4" />
              </button>
            )}
          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => updateParams({ status: e.target.value })}
            className="select select-bordered select-sm lg:col-span-2 rounded-xl h-10"
          >
            <option value="">All Statuses</option>
            {SHIPMENT_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => updateParams({ category: e.target.value })}
            className="select select-bordered select-sm lg:col-span-2 rounded-xl h-10"
          >
            <option value="">All Categories</option>
            {SHIPMENT_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort by"
            value={`${sortBy}:${sortOrder}`}
            onChange={(e) => {
              const [sb, so] = e.target.value.split(':');
              updateParams({ sort_by: sb, sort_order: so });
            }}
            className="select select-bordered select-sm lg:col-span-4 rounded-xl h-10"
          >
            <option value="created_at:desc">Sort: Newest First</option>
            <option value="created_at:asc">Sort: Oldest First</option>
            <option value="title:asc">Sort: Title (A–Z)</option>
            <option value="title:desc">Sort: Title (Z–A)</option>
            <option value="shipping_cost:desc">Sort: Cost (High → Low)</option>
            <option value="shipping_cost:asc">Sort: Cost (Low → High)</option>
            <option value="weight_kg:desc">Sort: Weight (Heaviest)</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-base-content/55 font-medium">From:</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => updateParams({ date_from: e.target.value })}
              className="input input-bordered input-xs rounded-lg h-8"
            />
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-base-content/55 font-medium">To:</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => updateParams({ date_to: e.target.value })}
              className="input input-bordered input-xs rounded-lg h-8"
            />
          </div>

          {hasActiveFilters && (
            <button type="button" onClick={clearFilters} className="btn btn-ghost btn-xs text-error gap-1">
              <FiX className="w-3.5 h-3.5" /> Clear Filters
            </button>
          )}

          <button
            type="button"
            onClick={fetchShipments}
            className="btn btn-ghost btn-xs gap-1 ml-auto"
          >
            <FiRefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>
      </div>

      {/* Table Card */}
      <div className="page-card overflow-hidden">
        {loading ? (
          <TableSkeleton rows={6} cols={isAdmin ? 7 : 6} />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchShipments} />
        ) : data.items.length === 0 ? (
          <EmptyState
            title="No shipments found"
            description={
              hasActiveFilters
                ? 'No shipments match your current search or filter criteria.'
                : 'Get started by creating your first shipment.'
            }
            action={
              hasActiveFilters ? (
                <button type="button" onClick={clearFilters} className="btn btn-outline btn-sm">
                  Reset Filters
                </button>
              ) : (
                <Link to={`${basePath}/new`} className="btn btn-primary btn-sm gap-1.5">
                  <FiPlusCircle /> Create Shipment
                </Link>
              )
            }
          />
        ) : (
          <>
            {/* Desktop & Tablet Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="table table-sm w-full">
                <thead>
                  <tr className="bg-base-200/70 text-xs uppercase text-base-content/60">
                    <th className="py-3.5">Tracking ID</th>
                    <th>Shipment</th>
                    <th>Route</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Cost</th>
                    {isAdmin && <th>Courier</th>}
                    <th>Created</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((sh) => {
                    const canEdit = isAdmin || sh.status === 'pending';
                    return (
                      <tr key={sh.id} className="hover:bg-base-200/40 transition">
                        <td className="font-mono text-xs font-bold text-primary whitespace-nowrap">
                          <Link to={`${basePath}/${sh.id}`} className="hover:underline">
                            {sh.tracking_id}
                          </Link>
                        </td>
                        <td className="max-w-[210px]">
                          <p className="font-semibold text-sm truncate">{sh.title}</p>
                          <p className="text-xs text-base-content/55 truncate">
                            To: {sh.receiver_name}
                          </p>
                        </td>
                        <td className="text-xs whitespace-nowrap">
                          <span className="font-medium">{sh.origin_city}</span>
                          <span className="text-base-content/40 mx-1">→</span>
                          <span className="font-medium">{sh.destination_city}</span>
                        </td>
                        <td>
                          <CategoryBadge category={sh.category} />
                        </td>
                        <td>
                          <StatusBadge status={sh.status} />
                        </td>
                        <td className="font-semibold text-sm whitespace-nowrap">
                          {formatCurrency(sh.shipping_cost)}
                        </td>
                        {isAdmin && (
                          <td className="text-xs whitespace-nowrap">
                            {sh.courier ? (
                              <span className="font-medium">{sh.courier.name}</span>
                            ) : (
                              <span className="text-base-content/40 italic">Unassigned</span>
                            )}
                          </td>
                        )}
                        <td className="text-xs text-base-content/60 whitespace-nowrap">
                          {formatDate(sh.created_at)}
                        </td>
                        <td>
                          <div className="flex items-center justify-end gap-1">
                            <Link
                              to={`${basePath}/${sh.id}`}
                              className="btn btn-ghost btn-xs btn-square"
                              title="View details"
                            >
                              <FiEye className="w-3.5 h-3.5" />
                            </Link>
                            {isAdmin && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setStatusModalTarget(sh)}
                                  className="btn btn-ghost btn-xs btn-square text-primary"
                                  title="Update status"
                                >
                                  <FiRefreshCw className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setAssignModalTarget(sh)}
                                  className="btn btn-ghost btn-xs btn-square text-info"
                                  title="Assign courier"
                                >
                                  <FiTruck className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                            {canEdit && (
                              <>
                                <Link
                                  to={`${basePath}/${sh.id}/edit`}
                                  className="btn btn-ghost btn-xs btn-square"
                                  title="Edit"
                                >
                                  <FiEdit2 className="w-3.5 h-3.5" />
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(sh)}
                                  className="btn btn-ghost btn-xs btn-square text-error"
                                  title="Delete"
                                >
                                  <FiTrash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card Layout */}
            <div className="md:hidden divide-y divide-base-300">
              {data.items.map((sh) => {
                const canEdit = isAdmin || sh.status === 'pending';
                return (
                  <div key={sh.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`${basePath}/${sh.id}`}
                          className="font-mono text-xs font-bold text-primary"
                        >
                          {sh.tracking_id}
                        </Link>
                        <p className="font-semibold text-sm">{sh.title}</p>
                      </div>
                      <StatusBadge status={sh.status} />
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-base-content/65">
                      <span>{sh.origin_city} → {sh.destination_city}</span>
                      <span>•</span>
                      <span className="font-semibold text-base-content">
                        {formatCurrency(sh.shipping_cost)}
                      </span>
                      <span>•</span>
                      <span>{formatDate(sh.created_at)}</span>
                    </div>
                    <div className="flex items-center flex-wrap gap-2 pt-1">
                      <Link to={`${basePath}/${sh.id}`} className="btn btn-outline btn-xs">
                        View
                      </Link>
                      {isAdmin && (
                        <>
                          <button
                            type="button"
                            onClick={() => setStatusModalTarget(sh)}
                            className="btn btn-outline btn-primary btn-xs"
                          >
                            Status
                          </button>
                          <button
                            type="button"
                            onClick={() => setAssignModalTarget(sh)}
                            className="btn btn-outline btn-info btn-xs"
                          >
                            Courier
                          </button>
                        </>
                      )}
                      {canEdit && (
                        <>
                          <Link to={`${basePath}/${sh.id}/edit`} className="btn btn-ghost btn-xs">
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(sh)}
                            className="btn btn-ghost btn-xs text-error"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <Pagination
              page={data.page}
              pageSize={data.page_size}
              total={data.total}
              totalPages={data.total_pages}
              onPageChange={(p) => updateParams({ page: p }, false)}
              onPageSizeChange={(size) => updateParams({ page_size: size }, true)}
            />
          </>
        )}
      </div>

      {/* Modals */}
      <StatusUpdateModal
        open={Boolean(statusModalTarget)}
        shipment={statusModalTarget}
        submitting={actionLoading}
        onSubmit={handleStatusUpdate}
        onClose={() => setStatusModalTarget(null)}
      />

      <AssignCourierModal
        open={Boolean(assignModalTarget)}
        shipment={assignModalTarget}
        couriers={couriers}
        submitting={actionLoading}
        onSubmit={handleAssignCourier}
        onClose={() => setAssignModalTarget(null)}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Shipment"
        message={`Are you sure you want to permanently delete shipment ${deleteTarget?.tracking_id}? Its tracking timeline will also be removed.`}
        confirmText="Delete Shipment"
        loading={actionLoading}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
