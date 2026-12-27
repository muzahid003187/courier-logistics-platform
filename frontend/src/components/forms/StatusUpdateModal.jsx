import { useEffect, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { ALLOWED_NEXT_STATUSES, SHIPMENT_STATUSES } from '../../utils/constants';
import { FormInput, FormSelect, FormTextarea } from './FormField';

export default function StatusUpdateModal({
  open,
  shipment,
  submitting = false,
  onSubmit,
  onClose,
}) {
  const [status, setStatus] = useState('');
  const [location, setLocation] = useState('');
  const [note, setNote] = useState('');
  const [forceOverride, setForceOverride] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open && shipment) {
      const nextList = ALLOWED_NEXT_STATUSES[shipment.status] || [];
      setStatus(nextList[0] || shipment.status);
      setLocation(`${shipment.origin_city} Sorting Hub`);
      setNote('');
      setForceOverride(false);
      setError('');
    }
  }, [open, shipment]);

  if (!open || !shipment) return null;

  const allowedNext = ALLOWED_NEXT_STATUSES[shipment.status] || [];
  const options = forceOverride
    ? SHIPMENT_STATUSES.map((s) => ({ value: s.value, label: s.label }))
    : SHIPMENT_STATUSES.filter(
        (s) => s.value === shipment.status || allowedNext.includes(s.value)
      ).map((s) => ({ value: s.value, label: s.label }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!location.trim() || location.trim().length < 2) {
      setError('Location must be at least 2 characters.');
      return;
    }
    onSubmit({
      status,
      location: location.trim(),
      note: note.trim() || null,
      force_override: forceOverride,
    });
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

        <h3 className="font-bold text-lg">Update Shipment Status</h3>
        <p className="text-xs text-base-content/60 mt-0.5 mb-4">
          Tracking ID: <strong className="font-mono">{shipment.tracking_id}</strong>
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormSelect
            label="New Status"
            name="status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            options={options}
            required
          />
          <FormInput
            label="Current Location / Hub"
            name="location"
            required
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setError('');
            }}
            error={error}
            placeholder="e.g., Dhaka Central Hub"
          />
          <FormTextarea
            label="Timeline Note (Optional)"
            name="note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g., Package cleared sorting and loaded onto van."
            rows={2}
          />
          <label className="flex items-center gap-2 cursor-pointer text-xs text-base-content/70">
            <input
              type="checkbox"
              className="checkbox checkbox-xs checkbox-warning"
              checked={forceOverride}
              onChange={(e) => setForceOverride(e.target.checked)}
            />
            <span>Allow admin override (skip or revert status transition)</span>
          </label>

          <div className="pt-2 flex justify-end gap-2">
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm px-5" disabled={submitting}>
              {submitting && <span className="loading loading-spinner loading-xs" />}
              Update Status
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
