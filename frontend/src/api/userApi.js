import axiosClient from './axiosClient';

export const userApi = {
  list: (params) => axiosClient.get('/users', { params }).then((r) => r.data),
  get: (id) => axiosClient.get(`/users/${id}`).then((r) => r.data),
  create: (payload) => axiosClient.post('/users', payload).then((r) => r.data),
  update: (id, payload) =>
    axiosClient.patch(`/users/${id}`, payload).then((r) => r.data),
  remove: (id) => axiosClient.delete(`/users/${id}`),
};
