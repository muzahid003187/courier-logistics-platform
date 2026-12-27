import axiosClient from './axiosClient';

export const shipmentApi = {
  list: (params) => axiosClient.get('/shipments', { params }).then((r) => r.data),
  get: (id) => axiosClient.get(`/shipments/${id}`).then((r) => r.data),
  create: (payload) => axiosClient.post('/shipments', payload).then((r) => r.data),
  update: (id, payload) =>
    axiosClient.patch(`/shipments/${id}`, payload).then((r) => r.data),
  remove: (id) => axiosClient.delete(`/shipments/${id}`),
  updateStatus: (id, payload) =>
    axiosClient.patch(`/shipments/${id}/status`, payload).then((r) => r.data),
  assignCourier: (id, courier_id) =>
    axiosClient
      .patch(`/shipments/${id}/assign-courier`, { courier_id })
      .then((r) => r.data),
  cancel: (id, reason) =>
    axiosClient.post(`/shipments/${id}/cancel`, { reason }).then((r) => r.data),
  estimateCost: (params) =>
    axiosClient.get('/shipments/estimate-cost', { params }).then((r) => r.data),
  addEvent: (shipmentId, payload) =>
    axiosClient.post(`/shipments/${shipmentId}/events`, payload).then((r) => r.data),
  updateEvent: (shipmentId, eventId, payload) =>
    axiosClient
      .patch(`/shipments/${shipmentId}/events/${eventId}`, payload)
      .then((r) => r.data),
  deleteEvent: (shipmentId, eventId) =>
    axiosClient.delete(`/shipments/${shipmentId}/events/${eventId}`),
};
