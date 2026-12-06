import { afterEach, describe, expect, it } from 'vitest';
import { TENANT_STORAGE_KEY, useTenantStore } from '../tenant.store';

describe('useTenantStore', () => {
  afterEach(() => {
    useTenantStore.getState().resetTenant();
  });

  it('persists org/workspace/brand selection and cascades resets cleanly', () => {
    const store = useTenantStore.getState();
    store.setActiveOrg('org-1');
    store.setActiveWorkspace('ws-1');
    store.setActiveBrand('brand-1');

    expect(useTenantStore.getState()).toMatchObject({
      activeOrgId: 'org-1',
      activeWorkspaceId: 'ws-1',
      activeBrandId: 'brand-1',
    });
    expect(window.localStorage.getItem(TENANT_STORAGE_KEY)).toContain('brand-1');

    // Switching workspace resets brand
    useTenantStore.getState().setActiveWorkspace('ws-2');
    expect(useTenantStore.getState()).toMatchObject({
      activeOrgId: 'org-1',
      activeWorkspaceId: 'ws-2',
      activeBrandId: null,
    });

    // Switching org resets both workspace and brand
    useTenantStore.getState().setActiveOrg('org-2');
    expect(useTenantStore.getState()).toMatchObject({
      activeOrgId: 'org-2',
      activeWorkspaceId: null,
      activeBrandId: null,
    });
  });

  it('seeds defaults only when slots are null', () => {
    useTenantStore.getState().setActiveOrg('existing-org');
    useTenantStore.getState().seedDefaults('default-org', 'default-ws');

    expect(useTenantStore.getState()).toMatchObject({
      activeOrgId: 'existing-org',
      activeWorkspaceId: 'default-ws',
    });
  });
});
