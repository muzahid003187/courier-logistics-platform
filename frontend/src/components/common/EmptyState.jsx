import { FiInbox } from 'react-icons/fi';

export default function EmptyState({
  icon: Icon = FiInbox,
  title = 'No records found',
  description = 'Try adjusting your search or filter criteria, or create a new record.',
  action,
}) {
  return (
    <div className="py-14 px-6 flex flex-col items-center justify-center text-center">
      <div className="w-14 h-14 rounded-2xl bg-base-200 text-base-content/45 flex items-center justify-center mb-4">
        <Icon className="w-7 h-7" />
      </div>
      <h3 className="text-base font-semibold text-base-content">{title}</h3>
      <p className="mt-1.5 text-sm text-base-content/60 max-w-md">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
