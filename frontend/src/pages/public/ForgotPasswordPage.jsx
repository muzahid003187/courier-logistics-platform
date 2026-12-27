import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiCheckCircle, FiMail } from 'react-icons/fi';
import { authApi } from '../../api/authApi';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { isValidEmail } from '../../utils/validators';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [response, setResponse] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const data = await authApi.forgotPassword(email.trim().toLowerCase());
      setResponse(data);
      toast.success('Reset instructions processed.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Unable to process request.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md page-card p-6 sm:p-8">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-base-content/60 hover:text-primary mb-5">
          <FiArrowLeft className="w-4 h-4" /> Back to Sign In
        </Link>

        <h1 className="text-2xl font-extrabold tracking-tight">Forgot your password?</h1>
        <p className="mt-1.5 text-sm text-base-content/65">
          Enter your registered email address and we&apos;ll send you a secure link to reset your password.
        </p>

        {response ? (
          <div className="mt-6 space-y-4">
            <div className="alert alert-success rounded-xl">
              <FiCheckCircle className="w-5 h-5 shrink-0" />
              <span className="text-sm">{response.message}</span>
            </div>

            {response.demo_reset_token && (
              <div className="p-4 rounded-xl bg-warning/10 border border-warning/30 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-warning">
                  Demo Mode (SMTP Not Configured)
                </p>
                <p className="text-xs text-base-content/75">
                  Use the direct link below to complete the password reset flow:
                </p>
                <Link
                  to={`/reset-password?token=${encodeURIComponent(response.demo_reset_token)}`}
                  className="btn btn-warning btn-sm w-full"
                >
                  Open Reset Password Page
                </Link>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div className="form-control">
              <label htmlFor="forgot-email" className="label py-1">
                <span className="label-text text-sm font-medium">Email Address</span>
              </label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40 w-4 h-4" />
                <input
                  id="forgot-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  placeholder="you@example.com"
                  className={`input input-bordered w-full pl-10 rounded-xl text-sm ${
                    error ? 'input-error' : ''
                  }`}
                />
              </div>
              {error && <span className="text-xs text-error mt-1">{error}</span>}
            </div>

            <button type="submit" className="btn btn-primary w-full rounded-xl" disabled={submitting}>
              {submitting && <span className="loading loading-spinner loading-sm" />}
              Send Reset Link
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
