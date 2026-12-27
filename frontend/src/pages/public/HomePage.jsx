import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FiArrowRight,
  FiClock,
  FiMapPin,
  FiPackage,
  FiSearch,
  FiShield,
  FiTruck,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

export default function HomePage() {
  const [trackingId, setTrackingId] = useState('');
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin } = useAuth();

  const handleTrack = (e) => {
    e.preventDefault();
    const cleaned = trackingId.trim();
    if (!cleaned) {
      navigate('/track');
      return;
    }
    navigate(`/track?id=${encodeURIComponent(cleaned.toUpperCase())}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-secondary via-brand-900 to-primary text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold tracking-wide uppercase">
              <FiTruck className="w-3.5 h-3.5 text-accent" />
              Smart Courier &amp; Logistics Platform
            </span>

            <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Deliver Faster. Track Every Mile with Confidence.
            </h1>

            <p className="mt-5 text-base sm:text-lg text-white/80 max-w-2xl leading-relaxed">
              Manage shipments, assign active couriers, monitor real-time status
              milestones, and streamline logistics operations from one unified
              platform.
            </p>

            {/* Quick Tracking Box */}
            <form
              onSubmit={handleTrack}
              className="mt-8 flex flex-col sm:flex-row gap-2.5 max-w-xl bg-white p-2 rounded-2xl shadow-2xl"
            >
              <div className="flex items-center gap-2.5 flex-1 px-3">
                <FiSearch className="w-5 h-5 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={trackingId}
                  onChange={(e) => setTrackingId(e.target.value)}
                  placeholder="Enter Tracking ID (e.g., CLP-2026-100103)"
                  className="w-full py-2.5 text-sm text-slate-900 bg-transparent outline-none placeholder:text-slate-400 font-medium"
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary rounded-xl px-6 gap-2 shrink-0"
              >
                Track Now <FiArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-white/75">
              <span>Try sample ID:</span>
              <button
                type="button"
                onClick={() => setTrackingId('CLP-2026-100103')}
                className="font-mono text-xs px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 transition"
              >
                CLP-2026-100103
              </button>
              <button
                type="button"
                onClick={() => setTrackingId('CLP-2026-100101')}
                className="font-mono text-xs px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 transition"
              >
                CLP-2026-100101
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { value: '99.4%', label: 'On-Time Delivery Rate' },
            { value: '64', label: 'Districts Covered' },
            { value: '24/7', label: 'Live Milestone Tracking' },
            { value: '15K+', label: 'Parcels Delivered' },
          ].map((stat) => (
            <div key={stat.label} className="page-card p-5 text-center">
              <p className="text-2xl sm:text-3xl font-extrabold text-primary">
                {stat.value}
              </p>
              <p className="mt-1 text-xs sm:text-sm text-base-content/65 font-medium">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-extrabold tracking-tight">
            Built for Customers &amp; Operations Teams
          </h2>
          <p className="mt-3 text-base-content/65">
            Role-based dashboards, automated pricing, and full parcel lifecycle
            visibility from pickup to doorstep.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: FiPackage,
              title: 'Shipment Management',
              desc: 'Create, edit, filter, sort, and paginate shipments effortlessly with server-verified pricing.',
            },
            {
              icon: FiMapPin,
              title: 'Live Tracking Timeline',
              desc: 'Share public tracking links safely without exposing sensitive sender or receiver addresses.',
            },
            {
              icon: FiClock,
              title: 'Real-Time Status Flow',
              desc: 'Validated status transitions from Booked to Delivered with hub locations and timestamps.',
            },
            {
              icon: FiShield,
              title: 'Secure Role Access',
              desc: 'JWT authentication with refresh token rotation, bcrypt hashing, and strict Admin/User routes.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="page-card p-6 hover:shadow-md transition">
              <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base">{title}</h3>
              <p className="mt-2 text-sm text-base-content/65 leading-relaxed">
                {desc}
              </p>
            </div>
          ))}
        </div>

        {/* CTA Banner */}
        <div className="mt-16 rounded-3xl bg-primary text-primary-content p-8 sm:p-12 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl sm:text-3xl font-extrabold">
              Ready to streamline your next delivery?
            </h3>
            <p className="mt-2 text-primary-content/80 max-w-xl">
              Book shipments in seconds, get instant cost estimates, and monitor
              every status change from your personal dashboard.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            {isAuthenticated ? (
              <Link
                to={isAdmin ? '/admin' : '/dashboard'}
                className="btn bg-white text-primary hover:bg-slate-100 border-0 px-6"
              >
                Go to Dashboard <FiArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/signup"
                  className="btn bg-white text-primary hover:bg-slate-100 border-0 px-6"
                >
                  Create Free Account
                </Link>
                <Link
                  to="/login"
                  className="btn btn-outline border-white/40 text-white hover:bg-white/10"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
