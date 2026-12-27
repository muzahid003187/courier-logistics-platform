import { FiCheckCircle, FiMapPin, FiTrash2, FiXCircle } from 'react-icons/fi';
import StatusBadge from '../common/StatusBadge';
import { SHIPMENT_STATUS_MAP } from '../../utils/constants';
import { formatDateTime } from '../../utils/formatters';

const PROGRESS_STEPS = [
  { key: 'pending', label: 'Booked' },
  { key: 'picked_up', label: 'Picked Up' },
  { key: 'in_transit', label: 'In Transit' },
  { key: 'out_for_delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

export default function TrackingTimeline({
  currentStatus,
  events = [],
  canManage = false,
  onDeleteEvent,
}) {
  const isCancelled = currentStatus === 'cancelled';
  const currentStep = SHIPMENT_STATUS_MAP[currentStatus]?.step ?? 0;

  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      {isCancelled ? (
        <div className="alert alert-error rounded-xl">
          <FiXCircle className="w-5 h-5 shrink-0" />
          <span className="font-medium">This shipment has been cancelled.</span>
        </div>
      ) : (
        <div className="overflow-x-auto pb-2">
          <ul className="steps steps-horizontal w-full min-w-[460px]">
            {PROGRESS_STEPS.map((step, idx) => {
              const reached = idx <= currentStep;
              return (
                <li
                  key={step.key}
                  className={`step text-xs sm:text-sm font-medium ${
                    reached ? 'step-primary' : ''
                  }`}
                >
                  {step.label}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Chronological Events */}
      <div className="space-y-0">
        {events.length === 0 ? (
          <p className="text-sm text-base-content/55 py-4 text-center">
            No tracking milestones logged yet.
          </p>
        ) : (
          events.map((ev, index) => {
            const isLatest = index === 0;
            return (
              <div
                key={ev.id ?? `${ev.status}-${ev.created_at}-${index}`}
                className="relative pl-8 pb-6 last:pb-0"
              >
                {index !== events.length - 1 && (
                  <span className="absolute left-[11px] top-6 bottom-0 w-px bg-base-300" />
                )}
                <span
                  className={`absolute left-0 top-1 w-6 h-6 rounded-full flex items-center justify-center ${
                    isLatest
                      ? 'bg-primary text-primary-content ring-4 ring-primary/15'
                      : 'bg-base-200 text-base-content/50 border border-base-300'
                  }`}
                >
                  <FiCheckCircle className="w-3.5 h-3.5" />
                </span>

                <div className="p-3.5 rounded-xl bg-base-200/60 border border-base-300/70 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center flex-wrap gap-2">
                      <StatusBadge status={ev.status} />
                      <span className="text-xs text-base-content/55">
                        {formatDateTime(ev.created_at)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold flex items-center gap-1.5">
                      <FiMapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                      {ev.location}
                    </p>
                    {ev.note && (
                      <p className="mt-1 text-sm text-base-content/70">{ev.note}</p>
                    )}
                    {ev.actor_name && (
                      <p className="mt-1 text-[11px] text-base-content/45">
                        Updated by {ev.actor_name}
                      </p>
                    )}
                  </div>

                  {canManage && onDeleteEvent && ev.id && (
                    <button
                      type="button"
                      onClick={() => onDeleteEvent(ev)}
                      className="btn btn-ghost btn-xs text-error btn-circle shrink-0"
                      title="Delete event"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
