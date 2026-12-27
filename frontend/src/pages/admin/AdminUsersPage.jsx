import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiEdit2, FiPlusCircle, FiSearch, FiTrash2, FiUsers, FiX } from 'react-icons/fi';
import { userApi } from '../../api/userApi';
import Breadcrumb from '../../components/common/Breadcrumb';
import ConfirmModal from '../../components/common/ConfirmModal';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { TableSkeleton } from '../../components/common/LoadingSkeleton';
import Pagination from '../../components/data/Pagination';
import { FormInput, FormSelect } from '../../components/forms/FormField';
import { useAuth } from '../../context/AuthContext';
import { useDebounce } from '../../hooks/useDebounce';
import { getApiErrorMessage } from '../../utils/errorHandler';
import { formatDate } from '../../utils/formatters';
import { isValidEmail, validatePassword } from '../../utils/validators';

export default function AdminUsersPage() {
  const { user: currentAdmin } = useAuth();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [roleFilter, setRoleFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [data, setData] = useState({ items: [], total: 0, total_pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    role: 'user',
    is_active: true,
  });
  const [formErrors, setFormErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, page_size: pageSize, sort_by: sortBy, sort_order: sortOrder };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (roleFilter) params.role = roleFilter;
      if (activeFilter !== '') params.is_active = activeFilter === 'true';
      const res = await userApi.list(params);
      setData(res);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load users.'));
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, sortBy, sortOrder, debouncedSearch, roleFilter, activeFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const openCreate = () => {
    setEditing(null);
    setForm({ full_name: '', email: '', phone: '', password: '', role: 'user', is_active: true });
    setFormErrors({});
    setModalOpen(true);
  };

  const openEdit = (u) => {
    setEditing(u);
    setForm({
      full_name: u.full_name,
      email: u.email,
      phone: u.phone || '',
      password: '',
      role: u.role,
      is_active: u.is_active,
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.full_name.trim() || form.full_name.trim().length < 2) {
      errs.full_name = 'Full name must be at least 2 characters.';
    }
    if (!editing) {
      if (!isValidEmail(form.email)) errs.email = 'Enter a valid email address.';
      const pwErr = validatePassword(form.password);
      if (pwErr) errs.password = pwErr;
    }
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    setBusy(true);
    try {
      if (editing) {
        await userApi.update(editing.id, {
          full_name: form.full_name.trim(),
          phone: form.phone.trim() || null,
          role: form.role,
          is_active: form.is_active,
        });
        toast.success('User account updated.');
      } else {
        await userApi.create({
          full_name: form.full_name.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim() || null,
          password: form.password,
          role: form.role,
          is_active: form.is_active,
        });
        toast.success('User account created.');
      }
      setModalOpen(false);
      fetchUsers();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to save user.'));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await userApi.remove(deleteTarget.id);
      toast.success(`User ${deleteTarget.email} deleted.`);
      setDeleteTarget(null);
      fetchUsers();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete user.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <Breadcrumb items={[{ label: 'Admin', to: '/admin' }, { label: 'Users' }]} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Manage Users</h1>
          <p className="text-sm text-base-content/60 mt-0.5">
            Create accounts, assign roles, and activate or deactivate users.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn btn-primary btn-sm sm:btn-md gap-2 self-start">
          <FiPlusCircle /> Add User
        </button>
      </div>

      {/* Filters */}
      <div className="page-card p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative">
          <FiSearch className="w-4 h-4 text-base-content/40 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, email, phone..."
            className="input input-bordered input-sm w-full pl-9 pr-8 rounded-xl h-10"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-base-content/45"
            >
              <FiX className="w-4 h-4" />
            </button>
          )}
        </div>

        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          className="select select-bordered select-sm rounded-xl h-10"
        >
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="user">Customer (User)</option>
        </select>

        <select
          value={activeFilter}
          onChange={(e) => {
            setActiveFilter(e.target.value);
            setPage(1);
          }}
          className="select select-bordered select-sm rounded-xl h-10"
        >
          <option value="">All Statuses</option>
          <option value="true">Active</option>
          <option value="false">Deactivated</option>
        </select>

        <select
          value={`${sortBy}:${sortOrder}`}
          onChange={(e) => {
            const [sb, so] = e.target.value.split(':');
            setSortBy(sb);
            setSortOrder(so);
            setPage(1);
          }}
          className="select select-bordered select-sm rounded-xl h-10"
        >
          <option value="created_at:desc">Sort: Newest First</option>
          <option value="full_name:asc">Sort: Name (A–Z)</option>
          <option value="email:asc">Sort: Email (A–Z)</option>
        </select>
      </div>

      {/* Table */}
      <div className="page-card overflow-hidden">
        {loading ? (
          <TableSkeleton rows={5} cols={6} />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchUsers} />
        ) : data.items.length === 0 ? (
          <EmptyState icon={FiUsers} title="No users found" description="Try adjusting your search or filter options." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="table table-sm w-full">
                <thead>
                  <tr className="bg-base-200/70 text-xs uppercase text-base-content/60">
                    <th className="py-3.5">User</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Shipments</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((u) => {
                    const isSelf = u.id === currentAdmin?.id;
                    return (
                      <tr key={u.id} className="hover:bg-base-200/40">
                        <td>
                          <p className="font-semibold text-sm">
                            {u.full_name} {isSelf && <span className="badge badge-xs badge-ghost ml-1">You</span>}
                          </p>
                          <p className="text-xs text-base-content/55">{u.email}</p>
                        </td>
                        <td className="text-xs">{u.phone || '—'}</td>
                        <td>
                          <span className={`badge badge-sm uppercase ${u.role === 'admin' ? 'badge-primary' : 'badge-ghost'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="text-xs font-bold">{u.shipment_count}</td>
                        <td>
                          <span className={`badge badge-sm ${u.is_active ? 'badge-success' : 'badge-error'}`}>
                            {u.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="text-xs text-base-content/60 whitespace-nowrap">
                          {formatDate(u.created_at)}
                        </td>
                        <td>
                          <div className="flex justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => openEdit(u)}
                              className="btn btn-ghost btn-xs btn-square"
                              title="Edit user"
                            >
                              <FiEdit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={isSelf}
                              onClick={() => setDeleteTarget(u)}
                              className="btn btn-ghost btn-xs btn-square text-error disabled:opacity-30"
                              title={isSelf ? 'Cannot delete yourself' : 'Delete user'}
                            >
                              <FiTrash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Pagination
              page={data.page}
              pageSize={data.page_size}
              total={data.total}
              totalPages={data.total_pages}
              onPageChange={setPage}
              onPageSizeChange={(sz) => {
                setPageSize(sz);
                setPage(1);
              }}
            />
          </>
        )}
      </div>

      {/* Add / Edit User Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-base-100 rounded-2xl border border-base-300 shadow-2xl w-full max-w-md p-6 relative">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn btn-ghost btn-sm btn-circle absolute top-3 right-3"
              aria-label="Close"
            >
              <FiX className="w-4 h-4" />
            </button>
            <h3 className="font-bold text-lg mb-4">
              {editing ? 'Edit User' : 'Create User Account'}
            </h3>
            <form onSubmit={handleSave} className="space-y-4" noValidate>
              <FormInput
                label="Full Name"
                name="full_name"
                required
                value={form.full_name}
                onChange={(e) => {
                  setForm((f) => ({ ...f, full_name: e.target.value }));
                  setFormErrors((p) => ({ ...p, full_name: '' }));
                }}
                error={formErrors.full_name}
              />
              {!editing && (
                <>
                  <FormInput
                    label="Email Address"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, email: e.target.value }));
                      setFormErrors((p) => ({ ...p, email: '' }));
                    }}
                    error={formErrors.email}
                  />
                  <FormInput
                    label="Password"
                    name="password"
                    type="password"
                    required
                    value={form.password}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, password: e.target.value }));
                      setFormErrors((p) => ({ ...p, password: '' }));
                    }}
                    error={formErrors.password}
                  />
                </>
              )}
              <FormInput
                label="Phone"
                name="phone"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              />
              <FormSelect
                label="Role"
                name="role"
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                options={[
                  { value: 'user', label: 'Customer (User)' },
                  { value: 'admin', label: 'Administrator (Admin)' },
                ]}
              />
              <label className="flex items-center gap-2 cursor-pointer text-sm">
                <input
                  type="checkbox"
                  className="toggle toggle-sm toggle-success"
                  checked={form.is_active}
                  onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
                />
                <span>Account Active</span>
              </label>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm px-5" disabled={busy}>
                  {busy && <span className="loading loading-spinner loading-xs" />}
                  {editing ? 'Save Changes' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete User"
        message={`Delete account ${deleteTarget?.email}? Users with existing shipments cannot be deleted — deactivate them instead to preserve history.`}
        confirmText="Delete User"
        loading={busy}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
