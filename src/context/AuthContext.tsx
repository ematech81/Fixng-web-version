'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import api from '@/lib/api';
import { saveSession, clearSession, getStoredUser, getToken } from '@/lib/auth';
import { disablePushForThisDevice } from '@/lib/webPush';

interface User {
  id: string;
  _id: string;
  name: string;
  phone: string;
  email?: string;
  role: 'customer' | 'artisan' | 'admin';
  artisanCode?: string;
  isActive: boolean;
}

interface ArtisanProfile {
  badgeLevel?: string;
  isPro?: boolean;
  verificationStatus?: string;
  /** ID verification: none | pending | approved | rejected (missing on old profiles = none) */
  idStatus?: 'none' | 'pending' | 'approved' | 'rejected';
  idRejectionReason?: string | null;
  onboardingComplete?: boolean;
  skills?: string[];
  location?: { state?: string; city?: string; lga?: string; address?: string };
  profilePhoto?: string;
  bio?: string;
  artisanCode?: string;
}

interface AuthState {
  user: User | null;
  artisanProfile: ArtisanProfile | null;
  token: string | null;
  loading: boolean;
}

interface AuthContextType extends AuthState {
  login: (token: string, user: User) => void;
  logout: () => void | Promise<void>;
  refreshMe: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    artisanProfile: null,
    token: null,
    loading: true,
  });

  useEffect(() => {
    const token = getToken();
    const user  = getStoredUser<User>();
    if (token && user) {
      setState((s) => ({ ...s, token, user, loading: false }));
      // Refresh from server in background — only clear session on 401 (token expired/invalid).
      // Any other error (network timeout, 5xx, Railway restart) keeps the cached user alive.
      api.get('/api/auth/me').then((res) => {
        setState((s) => ({
          ...s,
          user:           res.data.user,
          artisanProfile: res.data.artisanProfile || null,
          loading:        false,
        }));
      }).catch((err) => {
        if (err?.response?.status === 401) {
          clearSession();
          setState({ user: null, artisanProfile: null, token: null, loading: false });
        } else {
          // Server temporarily unavailable — keep the cached session
          setState((s) => ({ ...s, loading: false }));
        }
      });
    } else {
      setState((s) => ({ ...s, loading: false }));
    }
  }, []);

  const login = (token: string, user: User) => {
    saveSession(token, user as unknown as Record<string, unknown>);
    setState((s) => ({ ...s, token, user }));
    // Load the artisan profile (ID status, Pro, badge) right away — the login response only carries the user
    refreshMe();
  };

  const logout = async () => {
    // Stop this device receiving the user's push alerts. Needs the token, so do it
    // before clearing the session — but never let it delay logout by more than 1.5 s.
    await Promise.race([disablePushForThisDevice(), new Promise((r) => setTimeout(r, 1500))]);
    clearSession();
    setState({ user: null, artisanProfile: null, token: null, loading: false });
    window.location.href = '/';
  };

  const refreshMe = async () => {
    try {
      const res = await api.get('/api/auth/me');
      setState((s) => ({
        ...s,
        user:           res.data.user,
        artisanProfile: res.data.artisanProfile || null,
      }));
    } catch { /* handled by interceptor */ }
  };

  // Pick up changes made elsewhere (e.g. an admin approving the ID) when the user comes back to this tab/app
  useEffect(() => {
    let last = 0;
    const onVisible = () => {
      if (document.visibilityState !== 'visible' || !getToken()) return;
      if (Date.now() - last < 15_000) return;   // at most once every 15 s
      last = Date.now();
      refreshMe();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    return () => { document.removeEventListener('visibilitychange', onVisible); window.removeEventListener('focus', onVisible); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, logout, refreshMe }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
