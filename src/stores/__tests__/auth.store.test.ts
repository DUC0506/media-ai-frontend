import { afterEach, describe, expect, it } from 'vitest';
import { AUTH_SESSION_HINT_KEY, useAuthStore } from '../auth.store';

describe('useAuthStore', () => {
  afterEach(() => {
    useAuthStore.getState().clearAuth();
  });

  it('stores JWT strictly in memory and sets only a session hint in localStorage', () => {
    useAuthStore.getState().setAuth('jwt-secret-in-memory', {
      id: 'usr-1',
      email: 'studio@media-ai.local',
      roles: ['ROLE_USER'],
      displayName: 'Studio Creator',
    });

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.accessToken).toBe('jwt-secret-in-memory');
    expect(state.user?.email).toBe('studio@media-ai.local');
    expect(window.localStorage.getItem(AUTH_SESSION_HINT_KEY)).toBe('1');

    // Ensure no raw token string is ever written to localStorage
    const serializedStorage = JSON.stringify(window.localStorage);
    expect(serializedStorage).not.toContain('jwt-secret-in-memory');
  });

  it('clears memory state and session hint on clearAuth', () => {
    useAuthStore.getState().setAuth('token-abc', {
      id: 'usr-2',
      email: 'admin@media-ai.local',
      roles: ['ROLE_ADMIN'],
    });

    useAuthStore.getState().clearAuth();

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.accessToken).toBeNull();
    expect(state.user).toBeNull();
    expect(state.isLoading).toBe(false);
    expect(window.localStorage.getItem(AUTH_SESSION_HINT_KEY)).toBeNull();
  });
});
