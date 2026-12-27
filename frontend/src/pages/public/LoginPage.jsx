import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiEye, FiEyeOff, FiLock, FiMail, FiTruck } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { isValidEmail } from '../../utils/validators';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!isValidEmail(email)) errs.email = 'Enter a valid email address.';
    if (!password) errs.password = 'Password is required.';
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      const user = await login({ email: email.trim().toLowerCase(), password });
      toast.success(`Welcome back, ${user.full_name}!`);
      const from = location.state?.from?.pathname;
      if (from) {
        navigate(from, { replace: true });
      } else {
        navigate(user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setErrors({});
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md page-card p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-primary text-primary-content mx-auto flex items-center justify-center shadow-sm">
            <FiTruck className="w-6 h-6" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight">Sign in to SwiftRoute</h1>
          <p className="mt-1 text-sm text-base-content/60">
            Access your shipments, tracking tools, and dashboard.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="form-control">
            <label htmlFor="login-email" className="label py-1">
              <span className="label-text text-sm font-medium">Email Address</span>
            </label>
            <div className="relative">
              <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40 w-4 h-4" />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrors((prev) => ({ ...prev, email: '' }));
                }}
                placeholder="you@example.com"
                className={`input input-bordered w-full pl-10 rounded-xl text-sm ${
                  errors.email ? 'input-error' : ''
                }`}
              />
            </div>
            {errors.email && <span className="text-xs text-error mt-1">{errors.email}</span>}
          </div>

          <div className="form-control">
            <div className="flex items-center justify-between py-1">
              <label htmlFor="login-password" className="label-text text-sm font-medium">
                Password
              </label>
              <Link to="/forgot-password" className="text-xs text-primary hover:underline font-medium">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40 w-4 h-4" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrors((prev) => ({ ...prev, password: '' }));
                }}
                placeholder="Enter your password"
                className={`input input-bordered w-full pl-10 pr-10 rounded-xl text-sm ${
                  errors.password ? 'input-error' : ''
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/45 hover:text-base-content"
              >
                {showPassword ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <span className="text-xs text-error mt-1">{errors.password}</span>}
          </div>

          <button type="submit" className="btn btn-primary w-full rounded-xl mt-2" disabled={submitting}>
            {submitting && <span className="loading loading-spinner loading-sm" />}
            Sign In
          </button>
        </form>

        {/* Subtle Demo Quick-Fill for Evaluation */}
        <div className="mt-6 pt-5 border-t border-base-300">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-base-content/45 text-center mb-2.5">
            Demo Evaluation Accounts
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('admin@swiftroute.dev', 'Admin@123')}
              className="btn btn-outline btn-xs rounded-lg"
            >
              Fill Admin Demo
            </button>
            <button
              type="button"
              onClick={() => fillDemo('user@swiftroute.dev', 'User@123')}
              className="btn btn-outline btn-xs rounded-lg"
            >
              Fill Customer Demo
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-base-content/65">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="text-primary font-semibold hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
