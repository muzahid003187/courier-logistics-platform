import { useEffect, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { COURIER_STATUSES, VEHICLE_TYPES } from '../../utils/constants';
import { validateCourierForm } from '../../utils/validators';
import { FormInput, FormSelect } from './FormField';

const EMPTY = {
  name: '',
  email: '',
  phone: '',
  vehicle_type: 'bike',
  vehicle_number: '',
  zone: '',
  status: 'available',
};

export default function CourierFormModal({
  open,
  courier,
  submitting = false,
  onSubmit,
  onClose,
}) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      setValues(courier ? { ...EMPTY, ...courier } : EMPTY);
      setErrors({});
    }
  }, [open, courier]);

  if (!open) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validateCourierForm(values);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    onSubmit({
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      phone: values.phone.trim(),
      vehicle_type: values.vehicle_type,
      vehicle_number: values.vehicle_number.trim(),
      zone: values.zone.trim(),
      status: values.status,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-base-100 rounded-2xl border border-base-300 shadow-2xl w-full max-w-lg p-6 relative max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="btn btn-ghost btn-sm btn-circle absolute top-3 right-3"
          aria-label="Close"
        >
          <FiX className="w-4 h-4" />
        </button>

        <h3 className="font-bold text-lg mb-4">
          {courier ? 'Edit Courier' : 'Add New Courier'}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <FormInput
            label="Full Name"
            name="name"
            required
            value={values.name}
            onChange={handleChange}
            error={errors.name}
            placeholder="e.g., Kamrul Hasan"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Email"
              name="email"
              type="email"
              required
              value={values.email}
              onChange={handleChange}
              error={errors.email}
              placeholder="courier@swiftroute.dev"
            />
            <FormInput
              label="Phone"
              name="phone"
              required
              value={values.phone}
              onChange={handleChange}
              error={errors.phone}
              placeholder="+8801900000000"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormSelect
              label="Vehicle Type"
              name="vehicle_type"
              required
              value={values.vehicle_type}
              onChange={handleChange}
              options={VEHICLE_TYPES}
            />
            <FormInput
              label="Vehicle Number"
              name="vehicle_number"
              required
              value={values.vehicle_number}
              onChange={handleChange}
              error={errors.vehicle_number}
              placeholder="DHK-M-1122"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Service Zone"
              name="zone"
              required
              value={values.zone}
              onChange={handleChange}
              error={errors.zone}
              placeholder="Dhaka North"
            />
            <FormSelect
              label="Status"
              name="status"
              required
              value={values.status}
              onChange={handleChange}
              options={COURIER_STATUSES.map((s) => ({ value: s.value, label: s.label }))}
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm px-5" disabled={submitting}>
              {submitting && <span className="loading loading-spinner loading-xs" />}
              {courier ? 'Save Changes' : 'Add Courier'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
