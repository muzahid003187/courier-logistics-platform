import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiKey, FiLock } from 'react-icons/fi';
import { authApi } from '../../api/authApi';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { validatePassword } from '../../utils/validators';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [token, setToken] = useState(searchParams.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!token.trim()) errs.token = 'Reset token is required.';
    const pwErr = validatePassword(newPassword);
    if (pwErr) errs.newPassword = pwErr;
    if (newPassword !== confirmPassword) errs.confirmPassword = 'Passwords do not match.';
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setSubmitting(true);
    try {
      await authApi.resetPassword({ token: token.trim(), new_password: newPassword });
      toast.success('Password reset successfully! Please sign in.');
      navigate('/login', { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Invalid or expired reset token.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md page-card p-6 sm:p-8">
        <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
          <FiKey className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight">Set a new password</h1>
        <p className="mt-1 text-sm text-base-content/65">
          Choose a strong password (minimum 8 characters with letters and numbers).
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div className="form-control">
            <label htmlFor="reset-token" className="label py-1">
              <span className="label-text text-sm font-medium">Reset Token</span>
            </label>
            <input
              id="reset-token"
              value={token}
              onChange={(e) => {
                setToken(e.target.value);
                setErrors((p) => ({ ...p, token: '' }));
              }}
              placeholder="Paste your reset token"
              className={`input input-bordered w-full rounded-xl text-sm font-mono ${
                errors.token ? 'input-error' : ''
              }`}
            />
            {errors.token && <span className="text-xs text-error mt-1">{errors.token}</span>}
          </div>

          <div className="form-control">
            <label htmlFor="new-password" className="label py-1">
              <span className="label-text text-sm font-medium">New Password</span>
            </label>
            <div className="relative">
              <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40 w-4 h-4" />
              <input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setErrors((p) => ({ ...p, newPassword: '' }));
                }}
                placeholder="New strong password"
                className={`input input-bordered w-full pl-10 rounded-xl text-sm ${
                  errors.newPassword ? 'input-error' : ''
                }`}
              />
            </div>
            {errors.newPassword && <span className="text-xs text-error mt-1">{errors.newPassword}</span>}
          </div>

          <div className="form-control">
            <label htmlFor="confirm-new-password" className="label py-1">
              <span className="label-text text-sm font-medium">Confirm New Password</span>
            </label>
            <div className="relative">
              <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40 w-4 h-4" />
              <input
                id="confirm-new-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setErrors((p) => ({ ...p, confirmPassword: '' }));
                }}
                placeholder="Confirm new password"
                className={`input input-bordered w-full pl-10 rounded-xl text-sm ${
                  errors.confirmPassword ? 'input-error' : ''
                }`}
              />
            </div>
            {errors.confirmPassword && (
              <span className="text-xs text-error mt-1">{errors.confirmPassword}</span>
            )}
          </div>

          <button type="submit" className="btn btn-primary w-full rounded-xl" disabled={submitting}>
            {submitting && <span className="loading loading-spinner loading-sm" />}
            Reset Password
          </button>
        </form>

        <p className="mt-5 text-center text-sm">
          <Link to="/login" className="text-primary hover:underline font-medium">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
