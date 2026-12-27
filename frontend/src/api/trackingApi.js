import axiosClient from './axiosClient';

export const trackingApi = {
  track: (trackingId) =>
    axiosClient
      .get(`/tracking/${encodeURIComponent(trackingId.trim())}`)
      .then((r) => r.data),
};
