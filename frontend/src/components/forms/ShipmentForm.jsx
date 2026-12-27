import { useEffect, useState } from 'react';
import { FiDollarSign, FiPackage, FiSave, FiUser } from 'react-icons/fi';
import { shipmentApi } from '../../api/shipmentApi';
import { COMMON_CITIES, SHIPMENT_CATEGORIES } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { validateShipmentForm } from '../../utils/validators';
import { FormInput, FormSelect, FormTextarea } from './FormField';

const DEFAULT_VALUES = {
  title: '',
  description: '',
  category: 'parcel',
  sender_name: '',
  sender_phone: '',
  sender_address: '',
  receiver_name: '',
  receiver_phone: '',
  receiver_address: '',
  origin_city: 'Dhaka',
  destination_city: 'Chattogram',
  weight_kg: '1.0',
  estimated_delivery: '',
  notes: '',
  courier_id: '',
  shipping_cost_override: '',
};

export default function ShipmentForm({
  initialValues,
  isEdit = false,
  isAdmin = false,
  couriers = [],
  submitting = false,
  serverErrors = {},
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState({
    ...DEFAULT_VALUES,
    ...(initialValues || {}),
  });
  const [errors, setErrors] = useState({});
  const [estimate, setEstimate] = useState(null);

  useEffect(() => {
    if (initialValues) {
      setValues({
        ...DEFAULT_VALUES,
        ...initialValues,
        courier_id: initialValues.courier_id ?? '',
        estimated_delivery: initialValues.estimated_delivery ?? '',
        shipping_cost_override: '',
      });
    }
  }, [initialValues]);

  useEffect(() => {
    if (serverErrors && Object.keys(serverErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...serverErrors }));
    }
  }, [serverErrors]);

  // Fetch live server-side shipping cost estimate
  useEffect(() => {
    const w = Number(values.weight_kg);
    if (!values.category || !values.origin_city || !values.destination_city || !(w > 0 && w <= 1000)) {
      setEstimate(null);
      return;
    }
    const timer = setTimeout(() => {
      shipmentApi
        .estimateCost({
          category: values.category,
          weight_kg: w,
          origin_city: values.origin_city,
          destination_city: values.destination_city,
        })
        .then((res) => setEstimate(res))
        .catch(() => setEstimate(null));
    }, 350);
    return () => clearTimeout(timer);
  }, [values.category, values.weight_kg, values.origin_city, values.destination_city]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateShipmentForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      title: values.title.trim(),
      description: values.description.trim() || null,
      category: values.category,
      sender_name: values.sender_name.trim(),
      sender_phone: values.sender_phone.trim(),
      sender_address: values.sender_address.trim(),
      receiver_name: values.receiver_name.trim(),
      receiver_phone: values.receiver_phone.trim(),
      receiver_address: values.receiver_address.trim(),
      origin_city: values.origin_city.trim(),
      destination_city: values.destination_city.trim(),
      weight_kg: Number(values.weight_kg),
      estimated_delivery: values.estimated_delivery || null,
      notes: values.notes.trim() || null,
    };

    if (isAdmin) {
      if (!isEdit && values.courier_id) {
        payload.courier_id = Number(values.courier_id);
      }
      if (values.shipping_cost_override !== '' && values.shipping_cost_override !== null) {
        payload.shipping_cost_override = Number(values.shipping_cost_override);
      }
    }

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-6" noValidate>
      <datalist id="swiftroute-cities">
        {COMMON_CITIES.map((city) => (
          <option key={city} value={city} />
        ))}
      </datalist>

      {/* Shipment Details */}
      <div className="page-card p-5 sm:p-6">
        <h2 className="font-bold text-base flex items-center gap-2 mb-4">
          <FiPackage className="text-primary" /> Shipment Details
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <FormInput
              label="Shipment Title"
              name="title"
              required
              value={values.title}
              onChange={handleChange}
              error={errors.title}
              placeholder="e.g., Dell Laptop Box, Legal Documents Packet"
            />
          </div>
          <FormSelect
            label="Package Category"
            name="category"
            required
            value={values.category}
            onChange={handleChange}
            options={SHIPMENT_CATEGORIES}
            error={errors.category}
          />
          <FormInput
            label="Weight (kg)"
            name="weight_kg"
            type="number"
            step="0.1"
            min="0.1"
            max="1000"
            required
            value={values.weight_kg}
            onChange={handleChange}
            error={errors.weight_kg}
            placeholder="2.5"
          />
          <FormInput
            label="Origin City"
            name="origin_city"
            required
            list="swiftroute-cities"
            value={values.origin_city}
            onChange={handleChange}
            error={errors.origin_city}
            placeholder="Dhaka"
          />
          <FormInput
            label="Destination City"
            name="destination_city"
            required
            list="swiftroute-cities"
            value={values.destination_city}
            onChange={handleChange}
            error={errors.destination_city}
            placeholder="Chattogram"
          />
          <div className="md:col-span-2">
            <FormTextarea
              label="Description"
              name="description"
              value={values.description}
              onChange={handleChange}
              error={errors.description}
              placeholder="Optional package contents or handling instructions..."
              rows={2}
            />
          </div>
        </div>
      </div>

      {/* Sender & Receiver */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="page-card p-5 sm:p-6">
          <h2 className="font-bold text-base flex items-center gap-2 mb-4">
            <FiUser className="text-info" /> Sender Information
          </h2>
          <div className="space-y-4">
            <FormInput
              label="Sender Name"
              name="sender_name"
              required
              value={values.sender_name}
              onChange={handleChange}
              error={errors.sender_name}
              placeholder="Full name"
            />
            <FormInput
              label="Sender Phone"
              name="sender_phone"
              required
              value={values.sender_phone}
              onChange={handleChange}
              error={errors.sender_phone}
              placeholder="+8801700000000"
            />
            <FormTextarea
              label="Pickup Address"
              name="sender_address"
              required
              value={values.sender_address}
              onChange={handleChange}
              error={errors.sender_address}
              placeholder="House, road, sector, landmark..."
              rows={2}
            />
          </div>
        </div>

        <div className="page-card p-5 sm:p-6">
          <h2 className="font-bold text-base flex items-center gap-2 mb-4">
            <FiUser className="text-success" /> Receiver Information
          </h2>
          <div className="space-y-4">
            <FormInput
              label="Receiver Name"
              name="receiver_name"
              required
              value={values.receiver_name}
              onChange={handleChange}
              error={errors.receiver_name}
              placeholder="Full name"
            />
            <FormInput
              label="Receiver Phone"
              name="receiver_phone"
              required
              value={values.receiver_phone}
              onChange={handleChange}
              error={errors.receiver_phone}
              placeholder="+8801800000000"
            />
            <FormTextarea
              label="Delivery Address"
              name="receiver_address"
              required
              value={values.receiver_address}
              onChange={handleChange}
              error={errors.receiver_address}
              placeholder="Apartment, street, area, postal code..."
              rows={2}
            />
          </div>
        </div>
      </div>

      {/* Pricing Summary & Admin Options */}
      <div className="page-card p-5 sm:p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <div className="space-y-4">
            <FormInput
              label="Preferred Delivery Date (Optional)"
              name="estimated_delivery"
              type="date"
              value={values.estimated_delivery}
              onChange={handleChange}
              error={errors.estimated_delivery}
            />
            <FormTextarea
              label="Notes"
              name="notes"
              value={values.notes}
              onChange={handleChange}
              placeholder="Call before delivery, fragile seal, etc."
              rows={2}
            />

            {isAdmin && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-base-300">
                {!isEdit && (
                  <FormSelect
                    label="Assign Courier (Optional)"
                    name="courier_id"
                    value={values.courier_id}
                    onChange={handleChange}
                    placeholder="Unassigned"
                    options={couriers.map((c) => ({
                      value: c.id,
                      label: `${c.name} (${c.zone})`,
                    }))}
                  />
                )}
                <FormInput
                  label="Cost Override (Admin)"
                  name="shipping_cost_override"
                  type="number"
                  min="0"
                  step="0.01"
                  value={values.shipping_cost_override}
                  onChange={handleChange}
                  placeholder="Auto-calculated"
                />
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-primary/5 border border-primary/20 p-5">
            <h3 className="font-bold text-sm uppercase tracking-wider text-primary flex items-center gap-1.5">
              <FiDollarSign /> Server-Verified Estimate
            </h3>
            <p className="text-3xl font-extrabold mt-2 text-base-content">
              {estimate ? formatCurrency(estimate.estimated_cost) : '—'}
            </p>
            <p className="text-xs text-base-content/65 mt-1">
              Estimated delivery:{' '}
              <strong>
                {estimate ? formatDate(estimate.estimated_delivery) : 'Enter weight & cities'}
              </strong>
            </p>
            <p className="text-xs text-base-content/55 mt-3 leading-relaxed">
              Final shipping cost is calculated securely on the server based on
              package category, weight, and intercity distance.
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3">
        {onCancel && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary gap-2 px-6" disabled={submitting}>
          {submitting ? (
            <span className="loading loading-spinner loading-sm" />
          ) : (
            <FiSave className="w-4 h-4" />
          )}
          {isEdit ? 'Save Changes' : 'Create Shipment'}
        </button>
      </div>
    </form>
  );
}
