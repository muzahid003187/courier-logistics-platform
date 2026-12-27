import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  FiLogOut,
  FiMenu,
  FiMoon,
  FiPackage,
  FiSearch,
  FiSun,
  FiTruck,
  FiUser,
  FiX,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { APP_NAME } from '../../utils/constants';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem('sr_theme') === 'dark');

  useEffect(() => {
    const theme = dark ? 'dark' : 'swiftroute';
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('sr_theme', theme);
  }, [dark]);

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/');
  };

  const dashboardPath = isAdmin ? '/admin' : '/dashboard';

  return (
    <header className="sticky top-0 z-40 bg-base-100/95 backdrop-blur border-b border-base-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 font-extrabold text-xl tracking-tight">
          <span className="w-9 h-9 rounded-xl bg-primary text-primary-content flex items-center justify-center shadow-sm">
            <FiTruck className="w-5 h-5" />
          </span>
          <span>
            {APP_NAME}
            <span className="text-primary">.</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden md:flex items-center gap-1">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                isActive ? 'text-primary bg-primary/10' : 'text-base-content/75 hover:bg-base-200'
              }`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/track"
            className={({ isActive }) =>
              `px-3.5 py-2 rounded-lg text-sm font-medium transition flex items-center gap-1.5 ${
                isActive ? 'text-primary bg-primary/10' : 'text-base-content/75 hover:bg-base-200'
              }`
            }
          >
            <FiSearch className="w-4 h-4" /> Track Parcel
          </NavLink>
          {isAuthenticated && (
            <NavLink
              to={dashboardPath}
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-lg text-sm font-medium transition flex items-center gap-1.5 ${
                  isActive ? 'text-primary bg-primary/10' : 'text-base-content/75 hover:bg-base-200'
                }`
              }
            >
              <FiPackage className="w-4 h-4" /> Dashboard
            </NavLink>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Toggle color theme"
            onClick={() => setDark((d) => !d)}
            className="btn btn-ghost btn-sm btn-circle"
          >
            {dark ? <FiSun className="w-4 h-4" /> : <FiMoon className="w-4 h-4" />}
          </button>

          {isAuthenticated ? (
            <div className="dropdown dropdown-end">
              <button
                tabIndex={0}
                type="button"
                className="btn btn-ghost btn-sm gap-2 rounded-xl border border-base-300"
              >
                <span className="w-6 h-6 rounded-full bg-primary/15 text-primary flex items-center justify-center text-xs font-bold">
                  {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
                <span className="max-w-[120px] truncate text-sm font-medium">
                  {user?.full_name}
                </span>
                <span className="badge badge-xs badge-primary uppercase">{user?.role}</span>
              </button>
              <ul
                tabIndex={0}
                className="dropdown-content menu p-2 shadow-lg bg-base-100 rounded-xl w-52 border border-base-300 mt-2"
              >
                <li>
                  <Link to={dashboardPath}>
                    <FiPackage className="w-4 h-4" />
                    {isAdmin ? 'Admin Dashboard' : 'My Dashboard'}
                  </Link>
                </li>
                <li>
                  <Link to={isAdmin ? '/admin/profile' : '/profile'}>
                    <FiUser className="w-4 h-4" /> Profile & Security
                  </Link>
                </li>
                <li className="border-t border-base-200 mt-1 pt-1">
                  <button type="button" onClick={handleLogout} className="text-error">
                    <FiLogOut className="w-4 h-4" /> Log out
                  </button>
                </li>
              </ul>
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Sign In
              </Link>
              <Link to="/signup" className="btn btn-primary btn-sm px-4">
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex md:hidden items-center gap-1">
          <button
            type="button"
            aria-label="Toggle color theme"
            onClick={() => setDark((d) => !d)}
            className="btn btn-ghost btn-sm btn-circle"
          >
            {dark ? <FiSun className="w-4 h-4" /> : <FiMoon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((o) => !o)}
            className="btn btn-ghost btn-sm btn-circle"
          >
            {mobileOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-base-300 bg-base-100 px-4 py-4 space-y-2 shadow-lg">
          <Link to="/" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-base-200 font-medium">
            Home
          </Link>
          <Link to="/track" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-base-200 font-medium">
            Track Parcel
          </Link>
          {isAuthenticated ? (
            <>
              <Link to={dashboardPath} onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-base-200 font-medium">
                {isAdmin ? 'Admin Dashboard' : 'My Dashboard'}
              </Link>
              <Link to={isAdmin ? '/admin/profile' : '/profile'} onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-base-200 font-medium">
                Profile & Security
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 rounded-lg text-error hover:bg-error/10 font-medium"
              >
                Log out
              </button>
            </>
          ) : (
            <div className="pt-2 flex gap-2">
              <Link to="/login" onClick={() => setMobileOpen(false)} className="btn btn-outline btn-sm flex-1">
                Sign In
              </Link>
              <Link to="/signup" onClick={() => setMobileOpen(false)} className="btn btn-primary btn-sm flex-1">
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
