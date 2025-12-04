import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { getApiV1AuthMe, postApiV1AuthLogin, postApiV1AuthLogout } from '../generated/gussApi';
import { withAuth } from '../api/requestOptions';
import type { AuthUser, LoginResponse } from '../types';

export interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  initializing: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = 'guss-auth';

function persistAuth(payload: LoginResponse | null) {
  if (!payload) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

function readPersistedAuth(): LoginResponse | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as LoginResponse) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const initialAuth = readPersistedAuth();
  const [token, setToken] = useState<string | null>(() => initialAuth?.token ?? null);
  const [user, setUser] = useState<AuthUser | null>(() =>
    initialAuth
      ? {
          username: initialAuth.username,
          role: initialAuth.role,
        }
      : null,
  );
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      if (!token) {
        setInitializing(false);
        return;
      }
      try {
        const profile = await getApiV1AuthMe(withAuth(token));
        if (!cancelled) {
          setUser(profile);
        }
      } catch {
        if (!cancelled) {
          setToken(null);
          setUser(null);
          persistAuth(null);
        }
      } finally {
        if (!cancelled) {
          setInitializing(false);
        }
      }
    }
    bootstrap();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const login = useCallback(async (username: string, password: string) => {
    const data = await postApiV1AuthLogin({ username: username.trim(), password });
    setToken(data.token);
    setUser({
      username: data.username,
      role: data.role,
    });
    persistAuth(data);
  }, []);

  const logout = useCallback(async () => {
    try {
      await postApiV1AuthLogout(withAuth(token));
    } finally {
      setToken(null);
      setUser(null);
      persistAuth(null);
    }
  }, [token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      initializing,
      login,
      logout,
    }),
    [user, token, initializing, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

