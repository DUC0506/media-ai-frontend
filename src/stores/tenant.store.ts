'use client';

import { create } from 'zustand';

export const TENANT_STORAGE_KEY = 'media_ai_tenant_ctx';

interface PersistedTenantContext {
  activeOrgId: string | null;
  activeWorkspaceId: string | null;
  activeBrandId: string | null;
}

interface TenantState extends PersistedTenantContext {
  hydrated: boolean;
  hydrateFromStorage: () => void;
  setActiveOrg: (orgId: string | null) => void;
  setActiveWorkspace: (workspaceId: string | null) => void;
  setActiveBrand: (brandId: string | null) => void;
  seedDefaults: (orgId: string | null, workspaceId: string | null) => void;
  resetTenant: () => void;
}

function persistTenantContext(ctx: PersistedTenantContext): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TENANT_STORAGE_KEY, JSON.stringify(ctx));
  } catch {
    // Ignore storage write errors
  }
}

export const useTenantStore = create<TenantState>((set, get) => ({
  activeOrgId: null,
  activeWorkspaceId: null,
  activeBrandId: null,
  hydrated: false,

  hydrateFromStorage: () => {
    if (get().hydrated || typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(TENANT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedTenantContext>;
        set({
          activeOrgId: typeof parsed.activeOrgId === 'string' ? parsed.activeOrgId : null,
          activeWorkspaceId:
            typeof parsed.activeWorkspaceId === 'string' ? parsed.activeWorkspaceId : null,
          activeBrandId: typeof parsed.activeBrandId === 'string' ? parsed.activeBrandId : null,
          hydrated: true,
        });
        return;
      }
    } catch {
      // Ignore malformed storage
    }
    set({ hydrated: true });
  },

  setActiveOrg: (orgId) => {
    const prev = get().activeOrgId;
    if (prev === orgId) return;
    const next: PersistedTenantContext = {
      activeOrgId: orgId,
      activeWorkspaceId: null,
      activeBrandId: null,
    };
    persistTenantContext(next);
    set(next);
  },

  setActiveWorkspace: (workspaceId) => {
    const prev = get().activeWorkspaceId;
    if (prev === workspaceId) return;
    const next: PersistedTenantContext = {
      activeOrgId: get().activeOrgId,
      activeWorkspaceId: workspaceId,
      activeBrandId: null,
    };
    persistTenantContext(next);
    set(next);
  },

  setActiveBrand: (brandId) => {
    const next: PersistedTenantContext = {
      activeOrgId: get().activeOrgId,
      activeWorkspaceId: get().activeWorkspaceId,
      activeBrandId: brandId,
    };
    persistTenantContext(next);
    set(next);
  },

  seedDefaults: (orgId, workspaceId) => {
    const state = get();
    const next: PersistedTenantContext = {
      activeOrgId: state.activeOrgId ?? orgId,
      activeWorkspaceId: state.activeWorkspaceId ?? workspaceId,
      activeBrandId: state.activeBrandId,
    };
    persistTenantContext(next);
    set(next);
  },

  resetTenant: () => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(TENANT_STORAGE_KEY);
      } catch {
        // Ignore storage cleanup errors
      }
    }
    set({
      activeOrgId: null,
      activeWorkspaceId: null,
      activeBrandId: null,
      hydrated: true,
    });
  },
}));
