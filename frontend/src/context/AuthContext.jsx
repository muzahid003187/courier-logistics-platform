import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import toast from 'react-hot-toast';
import { authApi } from '../api/authApi';
import { registerAuthHandlers } from '../api/axiosClient';
import { TOKEN_STORAGE_KEYS } from '../utils/constants';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem(TOKEN_STORAGE_KEYS.USER);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEYS.ACCESS);
    localStorage.removeItem(TOKEN_STORAGE_KEYS.REFRESH);
    localStorage.removeItem(TOKEN_STORAGE_KEYS.USER);
    localStorage.removeItem(TOKEN_STORAGE_KEYS.EXPIRES_AT);
    setUser(null);
  }, []);

  const persistSession = useCallback((tokenData) => {
    localStorage.setItem(TOKEN_STORAGE_KEYS.ACCESS, tokenData.access_token);
    localStorage.setItem(TOKEN_STORAGE_KEYS.REFRESH, tokenData.refresh_token);
    localStorage.setItem(TOKEN_STORAGE_KEYS.EXPIRES_AT, tokenData.expires_at);
    localStorage.setItem(TOKEN_STORAGE_KEYS.USER, JSON.stringify(tokenData.user));
    setUser(tokenData.user);
  }, []);

  const handleForcedLogout = useCallback(
    (message) => {
      clearSession();
      if (message) {
        toast.error(message, { id: 'session-expired' });
      }
    },
    [clearSession]
  );

  // Wire Axios interceptors to AuthContext
  useEffect(() => {
    registerAuthHandlers({
      onLogout: handleForcedLogout,
      onTokenUpdated: (data) => {
        if (data.user) setUser(data.user);
      },
    });
  }, [handleForcedLogout]);

  // Verify existing session on mount (triggers refresh if access token expired)
  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const accessToken = localStorage.getItem(TOKEN_STORAGE_KEYS.ACCESS);
      const refreshToken = localStorage.getItem(TOKEN_STORAGE_KEYS.REFRESH);

      if (!accessToken && !refreshToken) {
        if (active) setLoading(false);
        return;
      }

      try {
        const me = await authApi.getMe();
        if (active) {
          setUser(me);
          localStorage.setItem(TOKEN_STORAGE_KEYS.USER, JSON.stringify(me));
        }
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setLoading(false);
      }
    }

    bootstrap();
    return () => {
      active = false;
    };
  }, [clearSession]);

  const login = useCallback(
    async (credentials) => {
      const data = await authApi.login(credentials);
      persistSession(data);
      return data.user;
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload) => {
      const data = await authApi.register(payload);
      persistSession(data);
      return data.user;
    },
    [persistSession]
  );

  const logout = useCallback(
    async (showToast = true) => {
      const refreshToken = localStorage.getItem(TOKEN_STORAGE_KEYS.REFRESH);
      try {
        if (refreshToken) {
          await authApi.logout(refreshToken);
        }
      } catch {
        // Ignore network failure during logout — clear client state anyway
      } finally {
        clearSession();
        if (showToast) toast.success('You have been logged out.');
      }
    },
    [clearSession]
  );

  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem(TOKEN_STORAGE_KEYS.USER, JSON.stringify(updatedUser));
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
      updateUser,
      clearSession,
    }),
    [user, loading, login, register, logout, updateUser, clearSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
