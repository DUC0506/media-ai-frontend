'use client';

import { useEffect, type ReactNode } from 'react';
import axios from 'axios';
import { apiClient } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { SanitizedAuthResult } from '@/lib/auth/bff-auth';
import { AUTH_SESSION_HINT_KEY, useAuthStore } from '@/stores/auth.store';
import { useTenantStore } from '@/stores/tenant.store';
import type { ResultMessage } from '@/types/api.types';

interface UserProfileResponse {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  locale: string;
  timezone: string;
  platformRole: string;
  status: string;
}

function extractRolesFromToken(token: string, fallbackPlatformRole?: string): string[] {
  try {
    const rawSegment = token.split('.')[1] || '';
    const base64 = rawSegment.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded)) as { roles?: unknown; role?: unknown };
    if (Array.isArray(payload.roles) && payload.roles.length > 0) {
      return payload.roles.filter((role): role is string => typeof role === 'string');
    }
    if (typeof payload.role === 'string' && payload.role) {
      return [`ROLE_${payload.role}`];
    }
  } catch {
    // Fallback to platformRole when JWT payload cannot be decoded
  }
  if (fallbackPlatformRole) {
    return [`ROLE_${fallbackPlatformRole}`];
  }
  return ['ROLE_USER'];
}

export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const setAuth = useAuthStore((state) => state.setAuth);
  const setAccessTokenOnly = useAuthStore((state) => state.setAccessTokenOnly);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const setLoading = useAuthStore((state) => state.setLoading);
  const seedDefaults = useTenantStore((state) => state.seedDefaults);
  const hydrateFromStorage = useTenantStore((state) => state.hydrateFromStorage);

  useEffect(() => {
    let mounted = true;
    hydrateFromStorage();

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
        const refreshRes = await axios.post<ResultMessage<SanitizedAuthResult>>(
          API_ENDPOINTS.BFF_AUTH.REFRESH,
          {},
          { withCredentials: true }
        );
        const authResult = refreshRes.data?.result;
        const accessToken = authResult?.accessToken;

        if (!mounted || !accessToken) {
          if (mounted) clearAuth();
          return;
        }

        setAccessTokenOnly(accessToken);
        seedDefaults(
          authResult.defaultOrganizationId ?? null,
          authResult.defaultWorkspaceId ?? null
        );

        const meRes = await apiClient.get<UserProfileResponse>(API_ENDPOINTS.USERS.ME);
        if (!mounted) return;

        const profile = meRes.data;
        const resolvedRoles = extractRolesFromToken(accessToken, profile.platformRole);

        setAuth(accessToken, {
          id: profile.id,
          email: profile.email,
          fullName: profile.fullName,
          displayName: profile.fullName,
          avatarUrl: profile.avatarUrl ?? undefined,
          locale: profile.locale,
          timezone: profile.timezone,
          platformRole: profile.platformRole,
          status: profile.status,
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
  }, [clearAuth, hydrateFromStorage, seedDefaults, setAccessTokenOnly, setAuth, setLoading]);

  return <>{children}</>;
}
