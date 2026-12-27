import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { courierApi } from '../../api/courierApi';
import { shipmentApi } from '../../api/shipmentApi';
import Breadcrumb from '../../components/common/Breadcrumb';
import ShipmentForm from '../../components/forms/ShipmentForm';
import { getApiErrorMessage, getApiFieldErrors } from '../../utils/errorHandler';

export default function CreateShipmentPage({ isAdmin = false }) {
  const navigate = useNavigate();
  const [couriers, setCouriers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  const basePath = isAdmin ? '/admin/shipments' : '/shipments';

  useEffect(() => {
    if (isAdmin) {
      courierApi.listAvailable().then(setCouriers).catch(() => {});
    }
  }, [isAdmin]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setServerErrors({});
    try {
      const created = await shipmentApi.create(payload);
      toast.success(`Shipment created! Tracking ID: ${created.tracking_id}`);
      navigate(`${basePath}/${created.id}`);
    } catch (err) {
      setServerErrors(getApiFieldErrors(err));
      toast.error(getApiErrorMessage(err, 'Failed to create shipment.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 max-w-5xl">
      <Breadcrumb
        items={[
          { label: isAdmin ? 'Admin' : 'Dashboard', to: isAdmin ? '/admin' : '/dashboard' },
          { label: 'Shipments', to: basePath },
          { label: 'Create Shipment' },
        ]}
      />
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Create New Shipment</h1>
        <p className="text-sm text-base-content/60 mt-0.5">
          Complete the pickup and delivery details. A unique tracking ID will be generated automatically.
        </p>
      </div>
      <ShipmentForm
        isAdmin={isAdmin}
        couriers={couriers}
        submitting={submitting}
        serverErrors={serverErrors}
        onSubmit={handleSubmit}
        onCancel={() => navigate(basePath)}
      />
    </div>
  );
}
