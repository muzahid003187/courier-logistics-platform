import { FiAlertCircle, FiRefreshCw } from 'react-icons/fi';

export default function ErrorState({
  title = 'Unable to load data',
  message = 'Something went wrong while fetching data from the server.',
  onRetry,
}) {
  return (
    <div className="py-12 px-6 flex flex-col items-center justify-center text-center">
      <div className="w-14 h-14 rounded-2xl bg-error/10 text-error flex items-center justify-center mb-4">
        <FiAlertCircle className="w-7 h-7" />
      </div>
      <h3 className="text-base font-semibold text-base-content">{title}</h3>
      <p className="mt-1.5 text-sm text-base-content/65 max-w-md">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-outline btn-sm mt-5 gap-2">
          <FiRefreshCw className="w-4 h-4" /> Try Again
        </button>
      )}
    </div>
  );
}
