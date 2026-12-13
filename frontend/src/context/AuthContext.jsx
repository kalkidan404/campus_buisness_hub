import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, clearCsrfToken, setUnauthenticatedHandler } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const me = await api.get('/auth/me', { suppressAuthRedirect: true });
      setUser(me);
      return me;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
    setUnauthenticatedHandler(() => {
      setUser(null);
    });
  }, [refreshUser]);

  const login = async (credentials) => {
    const u = await api.post('/auth/login', credentials, { suppressAuthRedirect: true });
    clearCsrfToken();
    setUser(u);
    return u;
  };

  const register = async (payload) => {
    const u = await api.post('/auth/register', payload, { suppressAuthRedirect: true });
    clearCsrfToken();
    setUser(u);
    return u;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout', {});
    } finally {
      clearCsrfToken();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
