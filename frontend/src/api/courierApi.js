import axiosClient from './axiosClient';

export const courierApi = {
  list: (params) => axiosClient.get('/couriers', { params }).then((r) => r.data),
  listAvailable: () => axiosClient.get('/couriers/available').then((r) => r.data),
  get: (id) => axiosClient.get(`/couriers/${id}`).then((r) => r.data),
  create: (payload) => axiosClient.post('/couriers', payload).then((r) => r.data),
  update: (id, payload) =>
    axiosClient.patch(`/couriers/${id}`, payload).then((r) => r.data),
  remove: (id) => axiosClient.delete(`/couriers/${id}`),
};
