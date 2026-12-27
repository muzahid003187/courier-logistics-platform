import axios from 'axios';
import { API_BASE_URL, TOKEN_STORAGE_KEYS } from '../utils/constants';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 45000, // Accommodates Render free-tier cold starts
  headers: {
    'Content-Type': 'application/json',
  },
});

let logoutHandler = null;
let tokenUpdatedHandler = null;

export function registerAuthHandlers({ onLogout, onTokenUpdated }) {
  logoutHandler = onLogout;
  tokenUpdatedHandler = onTokenUpdated;
}

// Single-flight refresh promise to prevent concurrent 401 refresh races
let refreshPromise = null;

axiosClient.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem(TOKEN_STORAGE_KEYS.ACCESS);
    if (accessToken && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

const AUTH_ENDPOINTS_NO_REFRESH = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/forgot-password',
  '/auth/reset-password',
];

axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url || '';
    const skipRefresh = AUTH_ENDPOINTS_NO_REFRESH.some((path) =>
      requestUrl.includes(path)
    );

    if (status === 401 && !originalRequest._retry && !skipRefresh) {
      const refreshToken = localStorage.getItem(TOKEN_STORAGE_KEYS.REFRESH);
      if (!refreshToken) {
        if (logoutHandler) logoutHandler('Your session has expired. Please sign in.');
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      try {
        if (!refreshPromise) {
          refreshPromise = axios
            .post(
              `${API_BASE_URL}/auth/refresh`,
              { refresh_token: refreshToken },
              { timeout: 30000 }
            )
            .then((res) => {
              const { access_token, refresh_token, expires_at, user } = res.data;
              localStorage.setItem(TOKEN_STORAGE_KEYS.ACCESS, access_token);
              localStorage.setItem(TOKEN_STORAGE_KEYS.REFRESH, refresh_token);
              localStorage.setItem(TOKEN_STORAGE_KEYS.EXPIRES_AT, expires_at);
              if (user) {
                localStorage.setItem(TOKEN_STORAGE_KEYS.USER, JSON.stringify(user));
              }
              if (tokenUpdatedHandler) {
                tokenUpdatedHandler({ access_token, refresh_token, expires_at, user });
              }
              return access_token;
            })
            .finally(() => {
              refreshPromise = null;
            });
        }

        const newAccessToken = await refreshPromise;
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return axiosClient(originalRequest);
      } catch (refreshError) {
        if (logoutHandler) {
          logoutHandler('Session expired. Please sign in again.');
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosClient;
