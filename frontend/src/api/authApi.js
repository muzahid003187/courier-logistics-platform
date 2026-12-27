import axiosClient from './axiosClient';

export const authApi = {
  register: (payload) => axiosClient.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => axiosClient.post('/auth/login', payload).then((r) => r.data),
  refresh: (refresh_token) =>
    axiosClient.post('/auth/refresh', { refresh_token }).then((r) => r.data),
  logout: (refresh_token) =>
    axiosClient.post('/auth/logout', { refresh_token }).then((r) => r.data),
  getMe: () => axiosClient.get('/auth/me').then((r) => r.data),
  updateMe: (payload) => axiosClient.patch('/auth/me', payload).then((r) => r.data),
  changePassword: (payload) =>
    axiosClient.post('/auth/change-password', payload).then((r) => r.data),
  forgotPassword: (email) =>
    axiosClient.post('/auth/forgot-password', { email }).then((r) => r.data),
  resetPassword: (payload) =>
    axiosClient.post('/auth/reset-password', payload).then((r) => r.data),
};
