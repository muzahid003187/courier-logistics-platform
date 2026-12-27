import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  FiCopy,
  FiEdit2,
  FiMapPin,
  FiPhone,
  FiRefreshCw,
  FiTrash2,
  FiTruck,
  FiUser,
  FiXCircle,
} from 'react-icons/fi';
import { courierApi } from '../../api/courierApi';
import { shipmentApi } from '../../api/shipmentApi';
import Breadcrumb from '../../components/common/Breadcrumb';
import CategoryBadge from '../../components/common/CategoryBadge';
import ConfirmModal from '../../components/common/ConfirmModal';
import ErrorState from '../../components/common/ErrorState';
import StatusBadge from '../../components/common/StatusBadge';
import TrackingTimeline from '../../components/data/TrackingTimeline';
import AssignCourierModal from '../../components/forms/AssignCourierModal';
import StatusUpdateModal from '../../components/forms/StatusUpdateModal';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { formatCurrency, formatDate, formatWeight } from '../../utils/formatters';

export default function ShipmentDetailPage({ isAdmin = false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const basePath = isAdmin ? '/admin/shipments' : '/shipments';

  const [shipment, setShipment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [couriers, setCouriers] = useState([]);

  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const fetchDetail = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await shipmentApi.get(id);
      setShipment(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load shipment details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  useEffect(() => {
    if (isAdmin) {
      courierApi.listAvailable().then(setCouriers).catch(() => {});
    }
  }, [isAdmin]);

  const copyTrackingId = () => {
    if (!shipment) return;
    navigator.clipboard?.writeText(shipment.tracking_id);
    toast.success('Tracking ID copied!');
  };

  const handleStatusUpdate = async (payload) => {
    setBusy(true);
    try {
      const updated = await shipmentApi.updateStatus(shipment.id, payload);
      setShipment(updated);
      setStatusModalOpen(false);
      toast.success('Shipment status updated.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update status.'));
    } finally {
      setBusy(false);
    }
  };

  const handleAssignCourier = async (courierId) => {
    setBusy(true);
    try {
      const updated = await shipmentApi.assignCourier(shipment.id, courierId);
      setShipment(updated);
      setAssignModalOpen(false);
      toast.success('Courier assignment updated.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to assign courier.'));
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async () => {
    setBusy(true);
    try {
      const updated = await shipmentApi.cancel(shipment.id, 'Cancelled from detail page.');
      setShipment(updated);
      setConfirmCancelOpen(false);
      toast.success('Shipment cancelled.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to cancel shipment.'));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await shipmentApi.remove(shipment.id);
      toast.success('Shipment deleted.');
      navigate(basePath);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete shipment.'));
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteEvent = async () => {
    if (!eventToDelete) return;
    setBusy(true);
    try {
      await shipmentApi.deleteEvent(shipment.id, eventToDelete.id);
      toast.success('Tracking event removed.');
      setEventToDelete(null);
      fetchDetail();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete event.'));
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-5 w-48" />
        <div className="page-card p-8 space-y-4">
          <div className="skeleton h-8 w-64" />
          <div className="skeleton h-28 w-full" />
        </div>
      </div>
    );
  }

  if (error || !shipment) {
    return (
      <div className="page-card">
        <ErrorState message={error || 'Shipment not found.'} onRetry={fetchDetail} />
      </div>
    );
  }

  const canEdit = isAdmin || shipment.status === 'pending';
  const canCancel =
    shipment.status !== 'cancelled' &&
    shipment.status !== 'delivered' &&
    (isAdmin || shipment.status === 'pending');

  return (
    <div className="space-y-6">
      <Breadcrumb
        items={[
          { label: isAdmin ? 'Admin' : 'Dashboard', to: isAdmin ? '/admin' : '/dashboard' },
          { label: 'Shipments', to: basePath },
          { label: shipment.tracking_id },
        ]}
      />

      {/* Top Header Card */}
      <div className="page-card p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div>
          <div className="flex items-center flex-wrap gap-2">
            <span className="font-mono text-sm font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-lg">
              {shipment.tracking_id}
            </span>
            <button
              type="button"
              onClick={copyTrackingId}
              className="btn btn-ghost btn-xs btn-circle"
              title="Copy Tracking ID"
            >
              <FiCopy className="w-3.5 h-3.5" />
            </button>
            <StatusBadge status={shipment.status} />
            <CategoryBadge category={shipment.category} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">{shipment.title}</h1>
          {shipment.description && (
            <p className="text-sm text-base-content/65 mt-1">{shipment.description}</p>
          )}
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          {isAdmin && (
            <>
              <button
                type="button"
                onClick={() => setStatusModalOpen(true)}
                className="btn btn-primary btn-sm gap-1.5"
              >
                <FiRefreshCw className="w-3.5 h-3.5" /> Update Status
              </button>
              <button
                type="button"
                onClick={() => setAssignModalOpen(true)}
                className="btn btn-outline btn-info btn-sm gap-1.5"
              >
                <FiTruck className="w-3.5 h-3.5" /> Assign Courier
              </button>
            </>
          )}
          {canEdit && (
            <Link to={`${basePath}/${shipment.id}/edit`} className="btn btn-outline btn-sm gap-1.5">
              <FiEdit2 className="w-3.5 h-3.5" /> Edit
            </Link>
          )}
          {canCancel && (
            <button
              type="button"
              onClick={() => setConfirmCancelOpen(true)}
              className="btn btn-outline btn-warning btn-sm gap-1.5"
            >
              <FiXCircle className="w-3.5 h-3.5" /> Cancel
            </button>
          )}
          {canEdit && (
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(true)}
              className="btn btn-outline btn-error btn-sm gap-1.5"
            >
              <FiTrash2 className="w-3.5 h-3.5" /> Delete
            </button>
          )}
        </div>
      </div>

      {/* Info Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="page-card p-4">
          <p className="text-xs text-base-content/55 font-medium">Route</p>
          <p className="font-bold text-sm sm:text-base mt-1">
            {shipment.origin_city} → {shipment.destination_city}
          </p>
        </div>
        <div className="page-card p-4">
          <p className="text-xs text-base-content/55 font-medium">Weight</p>
          <p className="font-bold text-sm sm:text-base mt-1">{formatWeight(shipment.weight_kg)}</p>
        </div>
        <div className="page-card p-4">
          <p className="text-xs text-base-content/55 font-medium">Shipping Cost</p>
          <p className="font-bold text-sm sm:text-base text-primary mt-1">
            {formatCurrency(shipment.shipping_cost)}
          </p>
        </div>
        <div className="page-card p-4">
          <p className="text-xs text-base-content/55 font-medium">Est. Delivery</p>
          <p className="font-bold text-sm sm:text-base mt-1">
            {shipment.delivered_at
              ? formatDate(shipment.delivered_at)
              : formatDate(shipment.estimated_delivery)}
          </p>
        </div>
      </div>

      {/* Sender / Receiver / Courier */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="page-card p-5 space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-info flex items-center gap-1.5">
            <FiUser /> Sender Details
          </h2>
          <p className="font-bold">{shipment.sender_name}</p>
          <p className="text-sm text-base-content/70 flex items-center gap-2">
            <FiPhone className="w-3.5 h-3.5 shrink-0" /> {shipment.sender_phone}
          </p>
          <p className="text-sm text-base-content/70 flex items-start gap-2">
            <FiMapPin className="w-3.5 h-3.5 shrink-0 mt-1" /> {shipment.sender_address}
          </p>
        </div>

        <div className="page-card p-5 space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-success flex items-center gap-1.5">
            <FiUser /> Receiver Details
          </h2>
          <p className="font-bold">{shipment.receiver_name}</p>
          <p className="text-sm text-base-content/70 flex items-center gap-2">
            <FiPhone className="w-3.5 h-3.5 shrink-0" /> {shipment.receiver_phone}
          </p>
          <p className="text-sm text-base-content/70 flex items-start gap-2">
            <FiMapPin className="w-3.5 h-3.5 shrink-0 mt-1" /> {shipment.receiver_address}
          </p>
        </div>

        <div className="page-card p-5 space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
            <FiTruck /> Assigned Courier
          </h2>
          {shipment.courier ? (
            <>
              <p className="font-bold">{shipment.courier.name}</p>
              <p className="text-sm text-base-content/70 flex items-center gap-2">
                <FiPhone className="w-3.5 h-3.5 shrink-0" /> {shipment.courier.phone}
              </p>
              <p className="text-sm text-base-content/70">
                {shipment.courier.vehicle_type.toUpperCase()} •{' '}
                <span className="font-mono">{shipment.courier.vehicle_number}</span> ({shipment.courier.zone})
              </p>
            </>
          ) : (
            <p className="text-sm text-base-content/50 italic pt-1">
              No courier assigned yet.
            </p>
          )}
          {shipment.notes && (
            <div className="pt-2 border-t border-base-200 text-xs text-base-content/65">
              <strong>Notes:</strong> {shipment.notes}
            </div>
          )}
        </div>
      </div>

      {/* Tracking Timeline */}
      <div className="page-card p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold">Tracking Timeline</h2>
          <Link
            to={`/track?id=${encodeURIComponent(shipment.tracking_id)}`}
            className="text-xs text-primary font-semibold hover:underline"
          >
            Open Public Tracking View →
          </Link>
        </div>
        <TrackingTimeline
          currentStatus={shipment.status}
          events={shipment.events || []}
          canManage={isAdmin}
          onDeleteEvent={(ev) => setEventToDelete(ev)}
        />
      </div>

      {/* Modals */}
      <StatusUpdateModal
        open={statusModalOpen}
        shipment={shipment}
        submitting={busy}
        onSubmit={handleStatusUpdate}
        onClose={() => setStatusModalOpen(false)}
      />
      <AssignCourierModal
        open={assignModalOpen}
        shipment={shipment}
        couriers={couriers}
        submitting={busy}
        onSubmit={handleAssignCourier}
        onClose={() => setAssignModalOpen(false)}
      />
      <ConfirmModal
        open={confirmCancelOpen}
        title="Cancel Shipment"
        message={`Are you sure you want to cancel shipment ${shipment.tracking_id}?`}
        confirmText="Yes, Cancel"
        variant="warning"
        loading={busy}
        onConfirm={handleCancel}
        onCancel={() => setConfirmCancelOpen(false)}
      />
      <ConfirmModal
        open={confirmDeleteOpen}
        title="Delete Shipment"
        message={`Permanently delete shipment ${shipment.tracking_id} and all tracking events?`}
        confirmText="Delete Permanently"
        loading={busy}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
      <ConfirmModal
        open={Boolean(eventToDelete)}
        title="Delete Tracking Event"
        message="Remove this tracking event entry from the timeline?"
        confirmText="Remove Event"
        loading={busy}
        onConfirm={handleDeleteEvent}
        onCancel={() => setEventToDelete(null)}
      />
    </div>
  );
}
