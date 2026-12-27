import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiEdit2, FiPlusCircle, FiSearch, FiTrash2, FiTruck, FiX } from 'react-icons/fi';
import { courierApi } from '../../api/courierApi';
import Breadcrumb from '../../components/common/Breadcrumb';
import ConfirmModal from '../../components/common/ConfirmModal';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { TableSkeleton } from '../../components/common/LoadingSkeleton';
import Pagination from '../../components/data/Pagination';
import CourierFormModal from '../../components/forms/CourierFormModal';
import { useDebounce } from '../../hooks/useDebounce';
import { COURIER_STATUSES, COURIER_STATUS_MAP, VEHICLE_TYPES } from '../../utils/constants';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { titleize } from '../../utils/formatters';

export default function AdminCouriersPage() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [statusFilter, setStatusFilter] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [data, setData] = useState({ items: [], total: 0, total_pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const fetchCouriers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, page_size: pageSize, sort_by: sortBy, sort_order: sortOrder };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (statusFilter) params.status = statusFilter;
      if (vehicleFilter) params.vehicle_type = vehicleFilter;
      const res = await courierApi.list(params);
      setData(res);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load couriers.'));
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, sortBy, sortOrder, debouncedSearch, statusFilter, vehicleFilter]);

  useEffect(() => {
    fetchCouriers();
  }, [fetchCouriers]);

  const handleSave = async (payload) => {
    setBusy(true);
    try {
      if (editing) {
        await courierApi.update(editing.id, payload);
        toast.success(`Courier ${payload.name} updated.`);
      } else {
        await courierApi.create(payload);
        toast.success(`Courier ${payload.name} added.`);
      }
      setModalOpen(false);
      setEditing(null);
      fetchCouriers();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to save courier.'));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await courierApi.remove(deleteTarget.id);
      toast.success(`Courier ${deleteTarget.name} deleted.`);
      setDeleteTarget(null);
      fetchCouriers();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete courier.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <Breadcrumb items={[{ label: 'Admin', to: '/admin' }, { label: 'Couriers' }]} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Manage Couriers</h1>
          <p className="text-sm text-base-content/60 mt-0.5">
            Add riders, manage delivery zones, vehicles, and availability.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="btn btn-primary btn-sm sm:btn-md gap-2 self-start"
        >
          <FiPlusCircle /> Add Courier
        </button>
      </div>

      {/* Filters */}
      <div className="page-card p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative md:col-span-1">
          <FiSearch className="w-4 h-4 text-base-content/40 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, zone, vehicle..."
            className="input input-bordered input-sm w-full pl-9 pr-8 rounded-xl h-10"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-base-content/45"
            >
              <FiX className="w-4 h-4" />
            </button>
          )}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="select select-bordered select-sm rounded-xl h-10"
        >
          <option value="">All Statuses</option>
          {COURIER_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>

        <select
          value={vehicleFilter}
          onChange={(e) => {
            setVehicleFilter(e.target.value);
            setPage(1);
          }}
          className="select select-bordered select-sm rounded-xl h-10"
        >
          <option value="">All Vehicles</option>
          {VEHICLE_TYPES.map((v) => (
            <option key={v.value} value={v.value}>{v.label}</option>
          ))}
        </select>

        <select
          value={`${sortBy}:${sortOrder}`}
          onChange={(e) => {
            const [sb, so] = e.target.value.split(':');
            setSortBy(sb);
            setSortOrder(so);
            setPage(1);
          }}
          className="select select-bordered select-sm rounded-xl h-10"
        >
          <option value="created_at:desc">Sort: Newest First</option>
          <option value="name:asc">Sort: Name (A–Z)</option>
          <option value="zone:asc">Sort: Zone (A–Z)</option>
        </select>
      </div>

      {/* Data */}
      <div className="page-card overflow-hidden">
        {loading ? (
          <TableSkeleton rows={5} cols={6} />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchCouriers} />
        ) : data.items.length === 0 ? (
          <EmptyState
            icon={FiTruck}
            title="No couriers found"
            description="Try clearing your filters or add a new delivery courier."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="table table-sm w-full">
                <thead>
                  <tr className="bg-base-200/70 text-xs uppercase text-base-content/60">
                    <th className="py-3.5">Name</th>
                    <th>Contact</th>
                    <th>Vehicle</th>
                    <th>Zone</th>
                    <th>Active Loads</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((c) => {
                    const sm = COURIER_STATUS_MAP[c.status] || { label: c.status, badge: 'badge-ghost' };
                    return (
                      <tr key={c.id} className="hover:bg-base-200/40">
                        <td className="font-semibold">{c.name}</td>
                        <td className="text-xs">
                          <p>{c.email}</p>
                          <p className="text-base-content/55">{c.phone}</p>
                        </td>
                        <td className="text-xs">
                          <span className="font-medium">{titleize(c.vehicle_type)}</span>
                          <p className="font-mono text-base-content/55">{c.vehicle_number}</p>
                        </td>
                        <td className="text-xs font-medium">{c.zone}</td>
                        <td className="text-xs font-bold">{c.active_shipments_count}</td>
                        <td>
                          <span className={`badge badge-sm ${sm.badge}`}>{sm.label}</span>
                        </td>
                        <td>
                          <div className="flex justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditing(c);
                                setModalOpen(true);
                              }}
                              className="btn btn-ghost btn-xs btn-square"
                              title="Edit courier"
                            >
                              <FiEdit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(c)}
                              className="btn btn-ghost btn-xs btn-square text-error"
                              title="Delete courier"
                            >
                              <FiTrash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Pagination
              page={data.page}
              pageSize={data.page_size}
              total={data.total}
              totalPages={data.total_pages}
              onPageChange={setPage}
              onPageSizeChange={(sz) => {
                setPageSize(sz);
                setPage(1);
              }}
            />
          </>
        )}
      </div>

      <CourierFormModal
        open={modalOpen}
        courier={editing}
        submitting={busy}
        onSubmit={handleSave}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Courier"
        message={`Delete courier ${deleteTarget?.name}? Any shipments assigned to them will be marked unassigned without losing delivery history.`}
        confirmText="Delete Courier"
        loading={busy}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
