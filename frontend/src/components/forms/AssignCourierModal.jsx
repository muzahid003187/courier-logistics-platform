import { useEffect, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { FormSelect } from './FormField';

export default function AssignCourierModal({
  open,
  shipment,
  couriers = [],
  submitting = false,
  onSubmit,
  onClose,
}) {
  const [courierId, setCourierId] = useState('');

  useEffect(() => {
    if (open && shipment) {
      setCourierId(shipment.courier_id ? String(shipment.courier_id) : '');
    }
  }, [open, shipment]);

  if (!open || !shipment) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(courierId ? Number(courierId) : null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-base-100 rounded-2xl border border-base-300 shadow-2xl w-full max-w-md p-6 relative">
        <button
          type="button"
          onClick={onClose}
          className="btn btn-ghost btn-sm btn-circle absolute top-3 right-3"
          aria-label="Close"
        >
          <FiX className="w-4 h-4" />
        </button>

        <h3 className="font-bold text-lg">Assign Courier</h3>
        <p className="text-xs text-base-content/60 mt-0.5 mb-4">
          Shipment: <strong className="font-mono">{shipment.tracking_id}</strong> ({shipment.origin_city} → {shipment.destination_city})
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormSelect
            label="Select Active Courier"
            name="courier_id"
            value={courierId}
            onChange={(e) => setCourierId(e.target.value)}
            placeholder="Unassigned"
            options={couriers.map((c) => ({
              value: String(c.id),
              label: `${c.name} — ${c.zone} (${c.vehicle_type}, ${c.status.replace('_', ' ')})`,
            }))}
          />
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm px-5" disabled={submitting}>
              {submitting && <span className="loading loading-spinner loading-xs" />}
              Save Assignment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
