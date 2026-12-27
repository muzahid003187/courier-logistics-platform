import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiEye, FiEyeOff, FiLock, FiMail, FiPhone, FiTruck, FiUser } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { getApiErrorMessage, getApiFieldErrors } from '../../utils/errorHandler';
import { isValidEmail, isValidPhone, validatePassword } from '../../utils/validators';

export default function SignupPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!values.full_name || values.full_name.trim().length < 2) {
      errs.full_name = 'Full name must be at least 2 characters.';
    }
    if (!isValidEmail(values.email)) {
      errs.email = 'Enter a valid email address.';
    }
    if (values.phone.trim() && !isValidPhone(values.phone)) {
      errs.phone = 'Enter a valid phone number.';
    }
    const pwErr = validatePassword(values.password);
    if (pwErr) errs.password = pwErr;
    if (values.password !== values.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setSubmitting(true);
    try {
      await register({
        full_name: values.full_name.trim(),
        email: values.email.trim().toLowerCase(),
        phone: values.phone.trim() || null,
        password: values.password,
      });
      toast.success('Account created successfully!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const fieldErrs = getApiFieldErrors(err);
      if (Object.keys(fieldErrs).length > 0) setErrors(fieldErrs);
      toast.error(getApiErrorMessage(err, 'Could not create account.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md page-card p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-primary text-primary-content mx-auto flex items-center justify-center shadow-sm">
            <FiTruck className="w-6 h-6" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight">Create your account</h1>
          <p className="mt-1 text-sm text-base-content/60">
            Start shipping and tracking parcels in minutes.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="form-control">
            <label htmlFor="full_name" className="label py-1">
              <span className="label-text text-sm font-medium">Full Name *</span>
            </label>
            <div className="relative">
              <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40 w-4 h-4" />
              <input
                id="full_name"
                name="full_name"
                value={values.full_name}
                onChange={handleChange}
                placeholder="Arif Rahman"
                className={`input input-bordered w-full pl-10 rounded-xl text-sm ${
                  errors.full_name ? 'input-error' : ''
                }`}
              />
            </div>
            {errors.full_name && <span className="text-xs text-error mt-1">{errors.full_name}</span>}
          </div>

          <div className="form-control">
            <label htmlFor="email" className="label py-1">
              <span className="label-text text-sm font-medium">Email Address *</span>
            </label>
            <div className="relative">
              <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40 w-4 h-4" />
              <input
                id="email"
                name="email"
                type="email"
                value={values.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className={`input input-bordered w-full pl-10 rounded-xl text-sm ${
                  errors.email ? 'input-error' : ''
                }`}
              />
            </div>
            {errors.email && <span className="text-xs text-error mt-1">{errors.email}</span>}
          </div>

          <div className="form-control">
            <label htmlFor="phone" className="label py-1">
              <span className="label-text text-sm font-medium">Phone (Optional)</span>
            </label>
            <div className="relative">
              <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40 w-4 h-4" />
              <input
                id="phone"
                name="phone"
                value={values.phone}
                onChange={handleChange}
                placeholder="+8801700000000"
                className={`input input-bordered w-full pl-10 rounded-xl text-sm ${
                  errors.phone ? 'input-error' : ''
                }`}
              />
            </div>
            {errors.phone && <span className="text-xs text-error mt-1">{errors.phone}</span>}
          </div>

          <div className="form-control">
            <label htmlFor="password" className="label py-1">
              <span className="label-text text-sm font-medium">Password *</span>
            </label>
            <div className="relative">
              <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40 w-4 h-4" />
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={values.password}
                onChange={handleChange}
                placeholder="Min 8 chars, letters & numbers"
                className={`input input-bordered w-full pl-10 pr-10 rounded-xl text-sm ${
                  errors.password ? 'input-error' : ''
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/45"
              >
                {showPassword ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <span className="text-xs text-error mt-1">{errors.password}</span>}
          </div>

          <div className="form-control">
            <label htmlFor="confirmPassword" className="label py-1">
              <span className="label-text text-sm font-medium">Confirm Password *</span>
            </label>
            <div className="relative">
              <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40 w-4 h-4" />
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                value={values.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter your password"
                className={`input input-bordered w-full pl-10 rounded-xl text-sm ${
                  errors.confirmPassword ? 'input-error' : ''
                }`}
              />
            </div>
            {errors.confirmPassword && (
              <span className="text-xs text-error mt-1">{errors.confirmPassword}</span>
            )}
          </div>

          <button type="submit" className="btn btn-primary w-full rounded-xl mt-2" disabled={submitting}>
            {submitting && <span className="loading loading-spinner loading-sm" />}
            Create Account
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-base-content/65">
          Already have an account?{' '}
          <Link to="/login" className="text-primary font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
