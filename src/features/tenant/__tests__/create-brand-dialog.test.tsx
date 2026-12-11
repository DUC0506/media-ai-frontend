import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CreateBrandDialog } from '@/features/tenant/components/create-brand-dialog';
import { tenantService } from '@/features/tenant/services/tenant.service';
import { useAuthStore } from '@/stores/auth.store';
import { useTenantStore } from '@/stores/tenant.store';
import { renderWithProviders } from '@/test/test-utils';

vi.mock('@/features/tenant/services/tenant.service', () => ({
  tenantService: {
    listOrganizations: vi.fn(),
    createOrganization: vi.fn(),
    listWorkspaces: vi.fn(),
    createWorkspace: vi.fn(),
    listBrands: vi.fn(),
    createBrand: vi.fn(),
  },
}));

describe('CreateBrandDialog', () => {
  afterEach(() => {
    vi.clearAllMocks();
    useAuthStore.getState().clearAuth();
    useTenantStore.getState().resetTenant();
  });

  it('bootstraps org and workspace when orgId and workspaceId are null', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    useAuthStore.getState().setAuth('jwt-1', {
      id: 'usr-1',
      email: 'admin@gmail.com',
      fullName: 'Platform Admin',
      roles: ['ROLE_ADMIN'],
    });

    vi.mocked(tenantService.listOrganizations).mockResolvedValueOnce({
      content: [],
      page: 0,
      size: 20,
      totalElements: 0,
      totalPages: 0,
      first: true,
      last: true,
    });
    vi.mocked(tenantService.createOrganization).mockResolvedValueOnce({
      id: 'org-created',
      name: "Platform Admin's Organization",
      slug: 'org-123',
      segment: 'SME',
      status: 'ACTIVE',
      strictGovernanceFourEyes: false,
      createdBy: 'usr-1',
      createdAt: '2026-12-09T00:00:00Z',
      updatedAt: '2026-12-09T00:00:00Z',
    });
    vi.mocked(tenantService.listWorkspaces).mockResolvedValueOnce({
      content: [
        {
          id: 'ws-default',
          organizationId: 'org-created',
          name: 'Main Workspace',
          slug: 'main-workspace',
          defaultLocale: 'vi-VN',
          timezone: 'Asia/Ho_Chi_Minh',
          status: 'ACTIVE',
          createdBy: 'usr-1',
          createdAt: '2026-12-09T00:00:00Z',
          updatedAt: '2026-12-09T00:00:00Z',
        },
      ],
      page: 0,
      size: 20,
      totalElements: 1,
      totalPages: 1,
      first: true,
      last: true,
    });
    vi.mocked(tenantService.createBrand).mockResolvedValueOnce({
      id: 'brand-1',
      organizationId: 'org-created',
      workspaceId: 'ws-default',
      name: 'Ashleynguci',
      slug: 'ashleynguci',
      industry: 'Fashion',
      websiteUrl: null,
      primaryLanguage: 'vi',
      status: 'ACTIVE',
      createdBy: 'usr-1',
      createdAt: '2026-12-09T00:00:00Z',
      updatedAt: '2026-12-09T00:00:00Z',
    });

    renderWithProviders(
      <CreateBrandDialog open onOpenChange={onOpenChange} orgId={null} workspaceId={null} />,
      { locale: 'en' }
    );

    const submitBtn = screen.getByRole('button', { name: 'Create Brand' });
    expect(submitBtn).toBeEnabled();

    await user.type(screen.getByPlaceholderText('e.g. LumeSkin'), 'Ashleynguci');
    await user.type(screen.getByPlaceholderText('Beauty, F&B, Fashion...'), 'Fashion');
    await user.click(submitBtn);

    await waitFor(() => {
      expect(tenantService.createBrand).toHaveBeenCalledWith('org-created', 'ws-default', {
        name: 'Ashleynguci',
        industry: 'Fashion',
        websiteUrl: undefined,
        primaryLanguage: 'en',
      });
    });

    expect(tenantService.listOrganizations).toHaveBeenCalledWith(0, 20);
    expect(tenantService.createOrganization).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Platform Admin's Organization",
        slug: expect.stringMatching(/^org-[a-z0-9]+-[a-z0-9]+$/),
      })
    );
    expect(tenantService.listWorkspaces).toHaveBeenCalledWith('org-created', 0, 20);
    expect(tenantService.createWorkspace).not.toHaveBeenCalled();

    expect(useTenantStore.getState()).toMatchObject({
      activeOrgId: 'org-created',
      activeWorkspaceId: 'ws-default',
      activeBrandId: 'brand-1',
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('creates brand directly when orgId and workspaceId are provided', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    vi.mocked(tenantService.createBrand).mockResolvedValueOnce({
      id: 'brand-2',
      organizationId: 'org-1',
      workspaceId: 'ws-1',
      name: 'Ashleynguci',
      slug: 'ashleynguci',
      industry: 'Fashion',
      websiteUrl: null,
      primaryLanguage: 'en',
      status: 'ACTIVE',
      createdBy: 'usr-1',
      createdAt: '2026-12-09T00:00:00Z',
      updatedAt: '2026-12-09T00:00:00Z',
    });

    renderWithProviders(
      <CreateBrandDialog open onOpenChange={onOpenChange} orgId="org-1" workspaceId="ws-1" />,
      { locale: 'en' }
    );

    const submitBtn = screen.getByRole('button', { name: 'Create Brand' });
    expect(submitBtn).toBeEnabled();

    await user.type(screen.getByPlaceholderText('e.g. LumeSkin'), 'Ashleynguci');
    await user.click(submitBtn);

    await waitFor(() => {
      expect(tenantService.createBrand).toHaveBeenCalledWith('org-1', 'ws-1', {
        name: 'Ashleynguci',
        industry: undefined,
        websiteUrl: undefined,
        primaryLanguage: 'en',
      });
    });

    expect(tenantService.listOrganizations).not.toHaveBeenCalled();
    expect(tenantService.createOrganization).not.toHaveBeenCalled();
    expect(tenantService.listWorkspaces).not.toHaveBeenCalled();
    expect(tenantService.createWorkspace).not.toHaveBeenCalled();

    expect(useTenantStore.getState()).toMatchObject({
      activeOrgId: 'org-1',
      activeWorkspaceId: 'ws-1',
      activeBrandId: 'brand-2',
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
