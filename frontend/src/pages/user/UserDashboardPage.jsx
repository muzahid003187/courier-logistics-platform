import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiCheckCircle,
  FiClock,
  FiDollarSign,
  FiPackage,
  FiPlusCircle,
  FiTruck,
} from 'react-icons/fi';
import { dashboardApi } from '../../api/dashboardApi';
import Breadcrumb from '../../components/common/Breadcrumb';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { CardsSkeleton } from '../../components/common/LoadingSkeleton';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function UserDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await dashboardApi.getUser();
      setStats(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load dashboard summary.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: 'Dashboard' }]} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.full_name?.split(' ')[0]}!
          </h1>
          <p className="text-sm text-base-content/60 mt-0.5">
            Track your active deliveries and manage recent bookings.
          </p>
        </div>
        <Link to="/shipments/new" className="btn btn-primary btn-sm sm:btn-md gap-2 self-start">
          <FiPlusCircle /> Book New Shipment
        </Link>
      </div>

      {loading ? (
        <CardsSkeleton count={4} />
      ) : error ? (
        <div className="page-card">
          <ErrorState message={error} onRetry={load} />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Shipments"
              value={stats.total_shipments}
              subtitle={`${stats.pending_shipments} pending pickup`}
              icon={FiPackage}
            />
            <StatCard
              title="Active Deliveries"
              value={stats.active_shipments}
              subtitle="Picked up & in transit"
              icon={FiTruck}
              accent="bg-info/10 text-info"
            />
            <StatCard
              title="Delivered"
              value={stats.delivered_shipments}
              subtitle={`${stats.cancelled_shipments} cancelled`}
              icon={FiCheckCircle}
              accent="bg-success/10 text-success"
            />
            <StatCard
              title="Total Spent"
              value={formatCurrency(stats.total_spent)}
              subtitle="Excludes cancelled orders"
              icon={FiDollarSign}
              accent="bg-warning/15 text-warning"
            />
          </div>

          <div className="page-card overflow-hidden">
            <div className="px-6 py-4 border-b border-base-300 flex items-center justify-between">
              <h2 className="font-bold text-base flex items-center gap-2">
                <FiClock className="text-primary" /> Recent Shipments
              </h2>
              <Link to="/shipments" className="text-xs font-semibold text-primary hover:underline">
                View all →
              </Link>
            </div>

            {stats.recent_shipments.length === 0 ? (
              <EmptyState
                title="No shipments yet"
                description="Book your first parcel delivery to see live updates here."
                action={
                  <Link to="/shipments/new" className="btn btn-primary btn-sm gap-1.5">
                    <FiPlusCircle /> Create Shipment
                  </Link>
                }
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="table table-sm w-full">
                  <thead>
                    <tr className="bg-base-200/70 text-xs uppercase text-base-content/60">
                      <th className="py-3">Tracking ID</th>
                      <th>Title</th>
                      <th>Route</th>
                      <th>Status</th>
                      <th>Cost</th>
                      <th>Booked</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recent_shipments.map((sh) => (
                      <tr key={sh.id} className="hover:bg-base-200/40">
                        <td className="font-mono text-xs font-bold text-primary">
                          <Link to={`/shipments/${sh.id}`} className="hover:underline">
                            {sh.tracking_id}
                          </Link>
                        </td>
                        <td className="font-medium max-w-[220px] truncate">{sh.title}</td>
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
            )}
          </div>
        </>
      )}
    </div>
  );
}
