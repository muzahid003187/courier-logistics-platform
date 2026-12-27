import { SHIPMENT_STATUS_MAP } from '../../utils/constants';

export default function StatusBadge({ status }) {
  const meta = SHIPMENT_STATUS_MAP[status] || {
    label: status || 'Unknown',
    badge: 'badge-ghost',
  };
  return (
    <span className={`badge badge-sm font-medium whitespace-nowrap ${meta.badge}`}>
      {meta.label}
    </span>
  );
}
