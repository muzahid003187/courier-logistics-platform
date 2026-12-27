import { SHIPMENT_CATEGORY_MAP } from '../../utils/constants';

export default function CategoryBadge({ category }) {
  const meta = SHIPMENT_CATEGORY_MAP[category] || {
    label: category || 'Other',
  };
  return (
    <span className="badge badge-sm badge-outline font-medium whitespace-nowrap">
      {meta.label}
    </span>
  );
}
