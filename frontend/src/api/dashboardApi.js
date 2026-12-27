import axiosClient from './axiosClient';

export const dashboardApi = {
  getAdmin: () => axiosClient.get('/dashboard/admin').then((r) => r.data),
  getUser: () => axiosClient.get('/dashboard/user').then((r) => r.data),
};
