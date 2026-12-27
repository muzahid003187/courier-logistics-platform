import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  FiGrid,
  FiLogOut,
  FiMenu,
  FiMoon,
  FiPackage,
  FiPlusCircle,
  FiSearch,
  FiSun,
  FiTruck,
  FiUser,
  FiUsers,
  FiX,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { APP_NAME } from '../utils/constants';

export default function DashboardLayout({ mode = 'user' }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem('sr_theme') === 'dark');

  useEffect(() => {
    const theme = dark ? 'dark' : 'swiftroute';
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('sr_theme', theme);
  }, [dark]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems =
    mode === 'admin'
      ? [
          { to: '/admin', label: 'Dashboard', icon: FiGrid, end: true },
          { to: '/admin/shipments', label: 'Shipments', icon: FiPackage },
          { to: '/admin/shipments/new', label: 'Create Shipment', icon: FiPlusCircle },
          { to: '/admin/couriers', label: 'Couriers', icon: FiTruck },
          { to: '/admin/users', label: 'Users', icon: FiUsers },
          { to: '/track', label: 'Public Tracking', icon: FiSearch },
          { to: '/admin/profile', label: 'Profile & Security', icon: FiUser },
        ]
      : [
          { to: '/dashboard', label: 'Dashboard', icon: FiGrid, end: true },
          { to: '/shipments', label: 'My Shipments', icon: FiPackage, end: true },
          { to: '/shipments/new', label: 'New Shipment', icon: FiPlusCircle },
          { to: '/track', label: 'Track Parcel', icon: FiSearch },
          { to: '/profile', label: 'Profile & Security', icon: FiUser },
        ];

  const SidebarContent = (
    <div className="h-full flex flex-col bg-base-100 border-r border-base-300">
      <div className="h-16 px-5 flex items-center justify-between border-b border-base-300">
        <Link to="/" className="flex items-center gap-2.5 font-extrabold text-lg tracking-tight">
          <span className="w-8 h-8 rounded-xl bg-primary text-primary-content flex items-center justify-center shadow-sm">
            <FiTruck className="w-4 h-4" />
          </span>
          <span>
            {APP_NAME}
            <span className="text-primary">.</span>
          </span>
        </Link>
        <button
          type="button"
          className="btn btn-ghost btn-sm btn-circle lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        >
          <FiX className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 pt-4 pb-2">
        <span className="text-[11px] font-bold uppercase tracking-widest text-base-content/45 px-2">
          {mode === 'admin' ? 'Admin Console' : 'Customer Portal'}
        </span>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'sidebar-link-active' : 'sidebar-link-inactive'}`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-base-300">
        <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-base-200/70">
          <div className="w-9 h-9 rounded-full bg-primary/15 text-primary flex items-center justify-center font-bold shrink-0">
            {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold truncate">{user?.full_name}</p>
            <p className="text-xs text-base-content/55 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-2 w-full btn btn-ghost btn-sm justify-start gap-2.5 text-error hover:bg-error/10"
        >
          <FiLogOut className="w-4 h-4" /> Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-base-200">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 max-w-[85vw] h-full shadow-2xl">{SidebarContent}</div>
          <div
            className="flex-1 bg-black/45 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-base-100/95 backdrop-blur border-b border-base-300 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="btn btn-ghost btn-sm btn-circle lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <FiMenu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-sm text-base-content/65">
              <span>Signed in as</span>
              <span className="font-semibold text-base-content">{user?.full_name}</span>
              <span className="badge badge-xs badge-primary uppercase">{user?.role}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Toggle color theme"
              onClick={() => setDark((d) => !d)}
              className="btn btn-ghost btn-sm btn-circle"
            >
              {dark ? <FiSun className="w-4 h-4" /> : <FiMoon className="w-4 h-4" />}
            </button>
            <Link
              to={mode === 'admin' ? '/admin/shipments/new' : '/shipments/new'}
              className="btn btn-primary btn-sm gap-1.5"
            >
              <FiPlusCircle className="w-4 h-4" />
              <span className="hidden sm:inline">New Shipment</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          <Outlet />
        </main>

        <footer className="px-6 py-4 text-xs text-base-content/45 border-t border-base-300/70 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} {APP_NAME} Logistics Platform</span>
          <span>Need help? support@swiftroute.dev</span>
        </footer>
      </div>
    </div>
  );
}
