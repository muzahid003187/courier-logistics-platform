import { useState } from 'react';
import toast from 'react-hot-toast';
import { FiLock, FiSave, FiUser } from 'react-icons/fi';
import { authApi } from '../../api/authApi';
import Breadcrumb from '../../components/common/Breadcrumb';
import { FormInput } from '../../components/forms/FormField';
import { useAuth } from '../../context/AuthContext';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { isValidPhone, validatePassword } from '../../utils/validators';

export default function ProfilePage() {
  const { user, isAdmin, updateUser } = useAuth();

  const [profile, setProfile] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [pw, setPw] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [pwErrors, setPwErrors] = useState({});
  const [savingPw, setSavingPw] = useState(false);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!profile.full_name.trim() || profile.full_name.trim().length < 2) {
      errs.full_name = 'Full name must be at least 2 characters.';
    }
    if (profile.phone.trim() && !isValidPhone(profile.phone)) {
      errs.phone = 'Enter a valid phone number.';
    }
    if (Object.keys(errs).length > 0) {
      setProfileErrors(errs);
      return;
    }

    setSavingProfile(true);
    try {
      const updated = await authApi.updateMe({
        full_name: profile.full_name.trim(),
        phone: profile.phone.trim() || null,
      });
      updateUser(updated);
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!pw.current_password) errs.current_password = 'Enter your current password.';
    const pwErr = validatePassword(pw.new_password);
    if (pwErr) errs.new_password = pwErr;
    if (pw.new_password !== pw.confirm_password) {
      errs.confirm_password = 'Passwords do not match.';
    }
    if (Object.keys(errs).length > 0) {
      setPwErrors(errs);
      return;
    }

    setSavingPw(true);
    try {
      const res = await authApi.changePassword({
        current_password: pw.current_password,
        new_password: pw.new_password,
      });
      toast.success(res.message);
      setPw({ current_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to change password.'));
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <Breadcrumb
        items={[
          { label: isAdmin ? 'Admin' : 'Dashboard', to: isAdmin ? '/admin' : '/dashboard' },
          { label: 'Profile & Security' },
        ]}
      />

      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Profile &amp; Security</h1>
        <p className="text-sm text-base-content/60 mt-0.5">
          Manage your account details and update your password.
        </p>
      </div>

      {/* Profile Info */}
      <form onSubmit={handleProfileSubmit} className="page-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base flex items-center gap-2">
            <FiUser className="text-primary" /> Personal Information
          </h2>
          <span className="badge badge-primary badge-sm uppercase">{user?.role}</span>
        </div>

        <FormInput
          label="Email Address"
          name="email"
          value={user?.email || ''}
          disabled
          hint="Email address cannot be changed."
        />
        <FormInput
          label="Full Name"
          name="full_name"
          required
          value={profile.full_name}
          onChange={(e) => {
            setProfile((p) => ({ ...p, full_name: e.target.value }));
            setProfileErrors((p) => ({ ...p, full_name: '' }));
          }}
          error={profileErrors.full_name}
        />
        <FormInput
          label="Phone Number"
          name="phone"
          value={profile.phone}
          onChange={(e) => {
            setProfile((p) => ({ ...p, phone: e.target.value }));
            setProfileErrors((p) => ({ ...p, phone: '' }));
          }}
          error={profileErrors.phone}
          placeholder="+8801700000000"
        />

        <div className="flex justify-end pt-2">
          <button type="submit" className="btn btn-primary btn-sm gap-2" disabled={savingProfile}>
            {savingProfile ? <span className="loading loading-spinner loading-xs" /> : <FiSave />}
            Save Profile
          </button>
        </div>
      </form>

      {/* Password Change */}
      <form onSubmit={handlePasswordSubmit} className="page-card p-6 space-y-4">
        <h2 className="font-bold text-base flex items-center gap-2">
          <FiLock className="text-warning" /> Change Password
        </h2>
        <FormInput
          label="Current Password"
          name="current_password"
          type="password"
          required
          value={pw.current_password}
          onChange={(e) => {
            setPw((p) => ({ ...p, current_password: e.target.value }));
            setPwErrors((p) => ({ ...p, current_password: '' }));
          }}
          error={pwErrors.current_password}
        />
        <FormInput
          label="New Password"
          name="new_password"
          type="password"
          required
          value={pw.new_password}
          onChange={(e) => {
            setPw((p) => ({ ...p, new_password: e.target.value }));
            setPwErrors((p) => ({ ...p, new_password: '' }));
          }}
          error={pwErrors.new_password}
        />
        <FormInput
          label="Confirm New Password"
          name="confirm_password"
          type="password"
          required
          value={pw.confirm_password}
          onChange={(e) => {
            setPw((p) => ({ ...p, confirm_password: e.target.value }));
            setPwErrors((p) => ({ ...p, confirm_password: '' }));
          }}
          error={pwErrors.confirm_password}
        />
        <div className="flex justify-end pt-2">
          <button type="submit" className="btn btn-warning btn-sm gap-2" disabled={savingPw}>
            {savingPw ? <span className="loading loading-spinner loading-xs" /> : <FiLock />}
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
}
