import { create } from 'zustand';

export interface AuthUser {
  id: string;
  email: string;
  roles: string[];
  displayName?: string;
  fullName?: string;
  avatarUrl?: string;
  locale?: string;
  timezone?: string;
  platformRole?: string;
  emailVerified?: boolean;
  status?: string;
}

interface AuthState {
  accessToken: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  setAuth: (token: string, user: AuthUser) => void;
  setAccessTokenOnly: (token: string | null) => void;
  updateUser: (updates: Partial<AuthUser>) => void;
  clearAuth: () => void;
  setLoading: (loading: boolean) => void;
}

export const AUTH_SESSION_HINT_KEY = 'media_ai_has_session';

export const useAuthStore = create<AuthState>((set) => ({
  // Access tokens and user profiles live strictly in memory so SSR/CSR initial states
  // stay consistent and XSS cannot exfiltrate JWTs from localStorage.
  accessToken: null,
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setAuth: (accessToken, user) => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(AUTH_SESSION_HINT_KEY, '1');
      } catch {
        // Ignore storage write errors in restricted browsing modes
      }
    }
    set({
      accessToken,
      user,
      isAuthenticated: true,
      isLoading: false,
    });
  },

  setAccessTokenOnly: (accessToken) => set({ accessToken }),

  updateUser: (updates) =>
    set((state) => ({
      user: state.user ? { ...state.user, ...updates } : null,
    })),

  clearAuth: () => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(AUTH_SESSION_HINT_KEY);
      } catch {
        // Ignore storage cleanup errors
      }
    }
    set({
      accessToken: null,
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  },

  setLoading: (isLoading) => set({ isLoading }),
}));
