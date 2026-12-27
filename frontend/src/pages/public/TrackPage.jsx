import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiCalendar, FiMapPin, FiPackage, FiSearch } from 'react-icons/fi';
import { trackingApi } from '../../api/trackingApi';
import CategoryBadge from '../../components/common/CategoryBadge';
import StatusBadge from '../../components/common/StatusBadge';
import TrackingTimeline from '../../components/data/TrackingTimeline';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { formatDate, formatWeight } from '../../utils/formatters';

export default function TrackPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialId = searchParams.get('id') || '';

  const [input, setInput] = useState(initialId);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTracking = async (id) => {
    const normalized = id.trim().toUpperCase();
    if (!normalized) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const data = await trackingApi.track(normalized);
      setResult(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Shipment not found.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = searchParams.get('id');
    if (id) {
      setInput(id);
      fetchTracking(id);
    }
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = input.trim().toUpperCase();
    if (!cleaned) {
      setError('Please enter a valid tracking ID.');
      return;
    }
    setSearchParams({ id: cleaned });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="text-center mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full">
          <FiSearch className="w-3.5 h-3.5" /> Public Parcel Tracker
        </span>
        <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight">
          Track Your Shipment
        </h1>
        <p className="mt-2 text-base-content/65 text-sm sm:text-base">
          Enter your tracking ID to view real-time route milestones and estimated delivery.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="page-card p-3 flex flex-col sm:flex-row gap-2.5 mb-8"
      >
        <div className="flex items-center gap-2.5 flex-1 px-3">
          <FiPackage className="w-5 h-5 text-base-content/40 shrink-0" />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g., CLP-2026-100103"
            className="w-full py-2.5 bg-transparent outline-none text-sm font-mono uppercase placeholder:normal-case placeholder:font-sans"
          />
        </div>
        <button type="submit" className="btn btn-primary px-6 gap-2" disabled={loading}>
          {loading ? <span className="loading loading-spinner loading-sm" /> : <FiSearch />}
          Track Shipment
        </button>
      </form>

      {loading && (
        <div className="page-card p-8 space-y-4">
          <div className="skeleton h-6 w-48" />
          <div className="skeleton h-4 w-72" />
          <div className="skeleton h-20 w-full rounded-xl" />
          <div className="skeleton h-28 w-full rounded-xl" />
        </div>
      )}

      {!loading && error && (
        <div className="alert alert-error rounded-2xl shadow-sm">
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && result && (
        <div className="page-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-base-300 pb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-base-content/50">
                Tracking ID
              </p>
              <p className="text-2xl font-extrabold font-mono text-primary mt-0.5">
                {result.tracking_id}
              </p>
              <p className="text-base font-semibold mt-1">{result.title}</p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <CategoryBadge category={result.category} />
              <StatusBadge status={result.status} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-base-200/70">
              <p className="text-xs text-base-content/55 flex items-center gap-1">
                <FiMapPin className="w-3.5 h-3.5" /> Route
              </p>
              <p className="mt-1 font-bold text-sm">
                {result.origin_city} → {result.destination_city}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-base-200/70">
              <p className="text-xs text-base-content/55 flex items-center gap-1">
                <FiPackage className="w-3.5 h-3.5" /> Package Weight
              </p>
              <p className="mt-1 font-bold text-sm">{formatWeight(result.weight_kg)}</p>
            </div>
            <div className="p-4 rounded-xl bg-base-200/70">
              <p className="text-xs text-base-content/55 flex items-center gap-1">
                <FiCalendar className="w-3.5 h-3.5" /> Estimated Delivery
              </p>
              <p className="mt-1 font-bold text-sm">
                {result.delivered_at
                  ? `Delivered ${formatDate(result.delivered_at)}`
                  : formatDate(result.estimated_delivery)}
              </p>
            </div>
          </div>

          <div>
            <h2 className="font-bold text-base mb-4">Shipment Timeline</h2>
            <TrackingTimeline currentStatus={result.status} events={result.events || []} />
          </div>

          <p className="text-xs text-base-content/45 pt-2 border-t border-base-200">
            For privacy protection, personal phone numbers and street addresses are hidden on the public tracking page. Sign in to view full shipment details.
          </p>
        </div>
      )}

      {!loading && !error && !result && (
        <div className="page-card p-8 text-center">
          <p className="text-sm text-base-content/60">
            Sample seeded tracking IDs to try:
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {['CLP-2026-100101', 'CLP-2026-100103', 'CLP-2026-100104', 'CLP-2026-100106'].map(
              (sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setSearchParams({ id: sample })}
                  className="btn btn-outline btn-xs font-mono"
                >
                  {sample}
                </button>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
