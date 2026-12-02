'use client';

import { useEffect, type ReactNode } from 'react';
import { apiClient } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import { AUTH_SESSION_HINT_KEY, useAuthStore, type AuthUser } from '@/stores/auth.store';

function extractRolesFromToken(token: string): string[] {
  try {
    const rawSegment = token.split('.')[1] || '';
    const base64 = rawSegment.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded)) as { roles?: unknown };
    if (Array.isArray(payload.roles) && payload.roles.length > 0) {
      return payload.roles.filter((role): role is string => typeof role === 'string');
    }
  } catch {
    // Fallback to default role when JWT payload cannot be decoded
  }
  return ['ROLE_USER'];
}

export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const setAuth = useAuthStore((state) => state.setAuth);
  const setAccessTokenOnly = useAuthStore((state) => state.setAccessTokenOnly);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const setLoading = useAuthStore((state) => state.setLoading);

  useEffect(() => {
    let mounted = true;

    async function initializeSession() {
      const hasSessionHint =
        typeof window !== 'undefined' &&
        window.localStorage.getItem(AUTH_SESSION_HINT_KEY) === '1';

      if (!hasSessionHint) {
        if (mounted) {
          clearAuth();
        }
        return;
      }

      setLoading(true);
      try {
        const refreshRes = await apiClient.post<{ accessToken?: string }>(
          API_ENDPOINTS.AUTH.REFRESH,
          {}
        );
        const accessToken = refreshRes.data?.accessToken;

        if (!mounted || !accessToken) {
          if (mounted) clearAuth();
          return;
        }

        setAccessTokenOnly(accessToken);

        const meRes = await apiClient.get<AuthUser>(API_ENDPOINTS.AUTH.ME);
        if (!mounted) return;

        const profile = meRes.data;
        const resolvedRoles =
          Array.isArray(profile.roles) && profile.roles.length > 0
            ? profile.roles
            : extractRolesFromToken(accessToken);

        setAuth(accessToken, {
          ...profile,
          roles: resolvedRoles,
        });
      } catch {
        if (mounted) {
          clearAuth();
        }
      }
    }

    void initializeSession();

    return () => {
      mounted = false;
    };
  }, [clearAuth, setAccessTokenOnly, setAuth, setLoading]);

  return <>{children}</>;
}
