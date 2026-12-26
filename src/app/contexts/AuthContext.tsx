import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { authApi } from '../../api/client';

export type User = {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'instructor' | 'admin';
  username?: string | null;
  avatar?: string | null;
  bio?: string | null;
  notifications_enabled?: number;
};

const MAIN_SITE = import.meta.env.VITE_MAIN_SITE_URL || 'https://aziral.com';

type AuthContextType = {
  user: User | null;
  token: null; // cookie-based, no token exposed in client
  loading: boolean;
  sessionUnavailable: boolean;
  logout: () => void;
  updateUser: (u: User) => void;
  refetch: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionUnavailable, setSessionUnavailable] = useState(false);
  const pending = useRef<Promise<void> | null>(null);
  const generation = useRef(0);

  const invalidateCheck = useCallback(() => {
    generation.current++;
    pending.current = null;
  }, []);

  const fetchMe = useCallback(() => {
    if (pending.current) return pending.current;
    const check = generation.current;
    const run = async () => {
      try {
        const data = await Promise.resolve().then(authApi.me);
        if (check !== generation.current) return;
        if (!Number.isSafeInteger(data.id) || data.id <= 0) throw new Error('Invalid session response');
        setUser(data as User);
        setSessionUnavailable(false);
      } catch (error) {
        if (check !== generation.current) return;
        const status = error instanceof Error && 'status' in error ? error.status : undefined;
        const signedOut = status === 401 || (status === 403 && error instanceof Error && error.message === 'Аккаунт заблокирован');
        if (signedOut) setUser(null);
        setSessionUnavailable(!signedOut);
      } finally {
        if (check === generation.current) {
          pending.current = null;
          setLoading(false);
        }
      }
    };
    pending.current = run();
    return pending.current;
  }, []);

  useEffect(() => {
    void fetchMe();
    return invalidateCheck;
  }, [fetchMe, invalidateCheck]);

  useEffect(() => {
    if (!sessionUnavailable) return;
    const retry = () => {
      if (document.visibilityState === 'visible') void fetchMe();
    };
    const firstRetry = window.setTimeout(retry, 1200);
    const timer = window.setInterval(retry, 10000);
    window.addEventListener('focus', retry);
    window.addEventListener('online', retry);
    return () => {
      window.clearTimeout(firstRetry);
      window.clearInterval(timer);
      window.removeEventListener('focus', retry);
      window.removeEventListener('online', retry);
    };
  }, [fetchMe, sessionUnavailable]);

  const clearSession = useCallback(() => {
    invalidateCheck();
    setUser(null);
    setLoading(false);
    setSessionUnavailable(false);
  }, [invalidateCheck]);

  useEffect(() => {
    const handler = clearSession;
    window.addEventListener('azr:banned', handler);
    return () => window.removeEventListener('azr:banned', handler);
  }, [clearSession]);

  const logout = useCallback(() => {
    clearSession();
    authApi.logout().catch(() => {});
    window.location.href = MAIN_SITE;
  }, [clearSession]);

  const updateUser = useCallback((u: User) => setUser(u), []);

  return (
    <AuthContext.Provider value={{ user, token: null, loading, sessionUnavailable, logout, updateUser, refetch: fetchMe }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components -- The hook shares the provider's private context.
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
