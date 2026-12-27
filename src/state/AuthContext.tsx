import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { LoginRequest, RegisterRequest, UpdateProfileRequest, UserProfile } from '@twiggy/shared';
import { api, ApiClientError } from '../api/client.js';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  login: (input: LoginRequest) => Promise<UserProfile>;
  register: (input: RegisterRequest) => Promise<UserProfile>;
  logout: () => Promise<void>;
  updateProfile: (input: UpdateProfileRequest) => Promise<UserProfile>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const res = await api.me();
      setUser(res.user);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        setUser(null);
      } else {
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const login = useCallback(async (input: LoginRequest) => {
    const res = await api.login(input);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (input: RegisterRequest) => {
    const res = await api.register(input);
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    await api.logout();
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (input: UpdateProfileRequest) => {
    const res = await api.updateProfile(input);
    setUser(res.user);
    return res.user;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateProfile,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
