import { Link } from 'react-router-dom';
import { FiShieldOff } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

export default function UnauthorizedPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  return (
    <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center px-4 py-16">
      <div className="text-center max-w-md page-card p-8">
        <div className="w-16 h-16 rounded-2xl bg-error/10 text-error mx-auto flex items-center justify-center mb-4">
          <FiShieldOff className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-extrabold">403</h1>
        <h2 className="mt-2 text-lg font-bold">Access Denied</h2>
        <p className="mt-2 text-sm text-base-content/65">
          You don&apos;t have permission to access this page. Please contact an administrator if you believe this is a mistake.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to={isAuthenticated ? (isAdmin ? '/admin' : '/dashboard') : '/'} className="btn btn-primary btn-sm">
            Go to Safe Page
          </Link>
        </div>
      </div>
    </div>
  );
}
