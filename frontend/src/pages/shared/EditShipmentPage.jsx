import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { shipmentApi } from '../../api/shipmentApi';
import Breadcrumb from '../../components/common/Breadcrumb';
import ErrorState from '../../components/common/ErrorState';
import ShipmentForm from '../../components/forms/ShipmentForm';
import { getApiErrorMessage, getApiFieldErrors } from '../../utils/errorHandler';

export default function EditShipmentPage({ isAdmin = false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const basePath = isAdmin ? '/admin/shipments' : '/shipments';

  const [shipment, setShipment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  const fetchShipment = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await shipmentApi.get(id);
      setShipment(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load shipment for editing.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShipment();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setServerErrors({});
    try {
      const updated = await shipmentApi.update(id, payload);
      toast.success(`Shipment ${updated.tracking_id} updated.`);
      navigate(`${basePath}/${updated.id}`);
    } catch (err) {
      setServerErrors(getApiFieldErrors(err));
      toast.error(getApiErrorMessage(err, 'Failed to update shipment.'));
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
          { label: shipment?.tracking_id || `#${id}`, to: `${basePath}/${id}` },
          { label: 'Edit' },
        ]}
      />

      {loading ? (
        <div className="page-card p-8 space-y-4">
          <div className="skeleton h-6 w-48" />
          <div className="skeleton h-40 w-full" />
        </div>
      ) : error ? (
        <div className="page-card">
          <ErrorState message={error} onRetry={fetchShipment} />
        </div>
      ) : !isAdmin && shipment?.status !== 'pending' ? (
        <div className="alert alert-warning rounded-2xl">
          <span>Only pending shipments can be edited by customers.</span>
        </div>
      ) : (
        <>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Edit Shipment <span className="text-primary font-mono text-xl sm:text-2xl">{shipment.tracking_id}</span>
            </h1>
            <p className="text-sm text-base-content/60 mt-0.5">
              Update parcel details below. Shipping cost recalculates automatically if weight, category, or cities change.
            </p>
          </div>
          <ShipmentForm
            initialValues={shipment}
            isEdit
            isAdmin={isAdmin}
            submitting={submitting}
            serverErrors={serverErrors}
            onSubmit={handleSubmit}
            onCancel={() => navigate(`${basePath}/${id}`)}
          />
        </>
      )}
    </div>
  );
}
