import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiCheckCircle,
  FiClock,
  FiDollarSign,
  FiPackage,
  FiPlusCircle,
  FiTruck,
  FiUsers,
} from 'react-icons/fi';
import { dashboardApi } from '../../api/dashboardApi';
import Breadcrumb from '../../components/common/Breadcrumb';
import ErrorState from '../../components/common/ErrorState';
import { CardsSkeleton } from '../../components/common/LoadingSkeleton';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { SHIPMENT_STATUSES } from '../../utils/constants';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { formatCurrency, formatDate, titleize } from '../../utils/formatters';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await dashboardApi.getAdmin();
      setStats(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load admin analytics.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: 'Admin Console' }]} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Admin Dashboard</h1>
          <p className="text-sm text-base-content/60 mt-0.5">
            Real-time overview of shipments, couriers, customers, and revenue.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/couriers" className="btn btn-outline btn-sm gap-1.5">
            <FiTruck /> Couriers
          </Link>
          <Link to="/admin/shipments/new" className="btn btn-primary btn-sm gap-1.5">
            <FiPlusCircle /> New Shipment
          </Link>
        </div>
      </div>

      {loading ? (
        <CardsSkeleton count={4} />
      ) : error ? (
        <div className="page-card">
          <ErrorState message={error} onRetry={load} />
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Shipments"
              value={stats.total_shipments}
              subtitle={`${stats.pending_shipments} pending • ${stats.in_transit_shipments} active`}
              icon={FiPackage}
            />
            <StatCard
              title="Revenue"
              value={formatCurrency(stats.total_revenue)}
              subtitle="Non-cancelled shipments"
              icon={FiDollarSign}
              accent="bg-success/10 text-success"
            />
            <StatCard
              title="Couriers"
              value={stats.total_couriers}
              subtitle={`${stats.available_couriers} available now`}
              icon={FiTruck}
              accent="bg-info/10 text-info"
            />
            <StatCard
              title="Registered Users"
              value={stats.total_users}
              subtitle={`${stats.active_users} active accounts`}
              icon={FiUsers}
              accent="bg-warning/15 text-warning"
            />
          </div>

          {/* Breakdown Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="page-card p-6">
              <h2 className="font-bold text-base flex items-center gap-2 mb-4">
                <FiCheckCircle className="text-primary" /> Status Breakdown
              </h2>
              <div className="space-y-3">
                {SHIPMENT_STATUSES.map((s) => {
                  const count = stats.status_breakdown[s.value] || 0;
                  const pct =
                    stats.total_shipments > 0
                      ? Math.round((count / stats.total_shipments) * 100)
                      : 0;
                  return (
                    <div key={s.value} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium">{s.label}</span>
                        <span className="text-base-content/60">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <progress
                        className="progress progress-primary w-full h-2"
                        value={pct}
                        max="100"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="page-card p-6">
              <h2 className="font-bold text-base flex items-center gap-2 mb-4">
                <FiClock className="text-info" /> 7-Day Shipment Activity
              </h2>
              <div className="grid grid-cols-7 gap-2 items-end h-44 pt-4">
                {(() => {
                  const maxVal = Math.max(
                    1,
                    ...stats.daily_trend.map((p) => p.count)
                  );
                  return stats.daily_trend.map((point) => {
                    const heightPct = Math.max(8, Math.round((point.count / maxVal) * 100));
                    return (
                      <div key={point.date} className="flex flex-col items-center gap-1.5 h-full justify-end">
                        <span className="text-[11px] font-bold text-base-content/75">
                          {point.count}
                        </span>
                        <div
                          className="w-full max-w-[36px] rounded-t-lg bg-primary/80 hover:bg-primary transition-all"
                          style={{ height: `${heightPct}%` }}
                          title={`${point.date}: ${point.count} shipment(s)`}
                        />
                        <span className="text-[10px] text-base-content/50 whitespace-nowrap">
                          {point.date.split(' ')[1]}
                        </span>
                      </div>
                    );
                  });
                })()}
              </div>
              <div className="mt-4 pt-4 border-t border-base-200 flex flex-wrap gap-2">
                {Object.entries(stats.category_breakdown).map(([cat, count]) => (
                  <span key={cat} className="badge badge-outline badge-sm gap-1">
                    {titleize(cat)}: <strong>{count}</strong>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Shipments */}
          <div className="page-card overflow-hidden">
            <div className="px-6 py-4 border-b border-base-300 flex items-center justify-between">
              <h2 className="font-bold text-base">Recent Shipments</h2>
              <Link to="/admin/shipments" className="text-xs font-semibold text-primary hover:underline">
                Manage all →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="table table-sm w-full">
                <thead>
                  <tr className="bg-base-200/70 text-xs uppercase text-base-content/60">
                    <th className="py-3">Tracking ID</th>
                    <th>Title</th>
                    <th>Owner</th>
                    <th>Route</th>
                    <th>Status</th>
                    <th>Cost</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recent_shipments.map((sh) => (
                    <tr key={sh.id} className="hover:bg-base-200/40">
                      <td className="font-mono text-xs font-bold text-primary">
                        <Link to={`/admin/shipments/${sh.id}`} className="hover:underline">
                          {sh.tracking_id}
                        </Link>
                      </td>
                      <td className="font-medium max-w-[180px] truncate">{sh.title}</td>
                      <td className="text-xs text-base-content/70">
                        {sh.user?.full_name || '—'}
                      </td>
                      <td className="text-xs whitespace-nowrap">
                        {sh.origin_city} → {sh.destination_city}
                      </td>
                      <td>
                        <StatusBadge status={sh.status} />
                      </td>
                      <td className="font-semibold text-xs">
                        {formatCurrency(sh.shipping_cost)}
                      </td>
                      <td className="text-xs text-base-content/60 whitespace-nowrap">
                        {formatDate(sh.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
