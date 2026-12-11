import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { envConfig } from '@/config/env.config';
import { useAuthStore } from '@/stores/auth.store';
import { useTenantStore } from '@/stores/tenant.store';
import { useUiStore } from '@/stores/ui.store';
import { renderWithProviders } from '@/test/test-utils';
import { IntegrationsWorkspace } from '../components/integrations-workspace';
import { OAuthCallbackView } from '../components/oauth-callback-view';
import { integrationService } from '../services/integration.service';

const replaceMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: replaceMock }),
  usePathname: () => '/channels',
}));

const server = setupServer();

function okEnvelope<T>(result: T, code = 200) {
  return HttpResponse.json(
    {
      success: true,
      code,
      errorCode: null,
      message: 'OK',
      traceId: null,
      timestamp: new Date().toISOString(),
      result,
    },
    { status: code }
  );
}

function seedTenantContext() {
  useAuthStore.getState().setAuth('jwt-channels', {
    id: 'usr-owner-1',
    email: 'owner@lumeskin.vn',
    roles: ['ROLE_USER'],
    fullName: 'Minh Anh',
  });
  useTenantStore.getState().setActiveOrg('org-1');
  useTenantStore.getState().setActiveWorkspace('ws-1');
  useTenantStore.getState().setActiveBrand('brand-1');

  server.use(
    http.get(`${envConfig.apiBaseUrl}/organizations`, () =>
      okEnvelope({
        content: [
          {
            id: 'org-1',
            name: 'LumeSkin Org',
            slug: 'lumeskin',
            segment: 'SME',
            status: 'ACTIVE',
            strictGovernanceFourEyes: false,
            createdBy: 'usr-owner-1',
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          },
        ],
        page: 0,
        size: 20,
        totalElements: 1,
        totalPages: 1,
        first: true,
        last: true,
      })
    ),
    http.get(`${envConfig.apiBaseUrl}/organizations/org-1/workspaces`, () =>
      okEnvelope({
        content: [
          {
            id: 'ws-1',
            organizationId: 'org-1',
            name: 'Default Workspace',
            slug: 'default',
            status: 'ACTIVE',
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          },
        ],
        page: 0,
        size: 20,
        totalElements: 1,
        totalPages: 1,
        first: true,
        last: true,
      })
    ),
    http.get(`${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands`, () =>
      okEnvelope({
        content: [
          {
            id: 'brand-1',
            organizationId: 'org-1',
            workspaceId: 'ws-1',
            name: 'LumeSkin',
            slug: 'lumeskin',
            primaryLanguage: 'vi',
            status: 'ACTIVE',
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          },
        ],
        page: 0,
        size: 20,
        totalElements: 1,
        totalPages: 1,
        first: true,
        last: true,
      })
    )
  );
}

describe('Channels & Zalo OA Guided Workspace (/channels)', () => {
  beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
  afterEach(() => {
    server.resetHandlers();
    vi.restoreAllMocks();
    replaceMock.mockReset();
    window.history.replaceState({}, '', '/');
    useAuthStore.getState().clearAuth();
    useTenantStore.getState().resetTenant();
    useUiStore.getState().setAdvancedMode(false);
  });
  afterAll(() => server.close());

  it('renders standalone channels marketplace without settings nav and completes 3-step API_KEY wizard', async () => {
    seedTenantContext();
    const user = userEvent.setup();

    let connections: Array<Record<string, unknown>> = [];
    let storedSecretsPayload: Record<string, unknown> | null = null;

    server.use(
      http.get(`${envConfig.apiBaseUrl}/connectors`, () =>
        okEnvelope([
          {
            id: 'cat-1',
            code: 'META_ADS',
            displayName: 'Meta Ads',
            category: 'SOCIAL',
            authType: 'OAUTH2',
            capabilities: ['SYNC'],
            fallbackMode: null,
            active: true,
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          },
          {
            id: 'cat-2',
            code: 'VOC_PRODUCT_REVIEWS',
            displayName: 'Shopee & Product Reviews',
            category: 'COMMERCE',
            authType: 'API_KEY',
            capabilities: ['VOC_SYNC'],
            fallbackMode: 'FILE_IMPORT',
            active: true,
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          },
        ])
      ),
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/integrations/connections`, () =>
        okEnvelope({
          content: connections,
          page: 0,
          size: 20,
          totalElements: connections.length,
          totalPages: connections.length > 0 ? 1 : 0,
          first: true,
          last: true,
        })
      ),
      http.post(`${envConfig.apiBaseUrl}/organizations/org-1/integrations/connections`, async ({ request }) => {
        const body = (await request.json()) as {
          connectorCode: string;
          displayName: string;
        };
        const created = {
          id: 'conn-new-1',
          organizationId: 'org-1',
          workspaceId: 'ws-1',
          brandId: 'brand-1',
          connectorCode: body.connectorCode,
          displayName: body.displayName,
          status: 'PENDING_AUTH',
          scopes: [],
          config: null,
          externalAccountId: null,
          hasCredentials: false,
          lastTestedAt: null,
          lastError: null,
          revokedAt: null,
          createdBy: 'usr-owner-1',
          createdAt: '2026-12-01T00:00:00Z',
          updatedAt: '2026-12-01T00:00:00Z',
        };
        connections = [created];
        return okEnvelope(created, 201);
      }),
      http.put(
        `${envConfig.apiBaseUrl}/organizations/org-1/integrations/connections/conn-new-1/credentials`,
        async ({ request }) => {
          storedSecretsPayload = (await request.json()) as Record<string, unknown>;
          const updated = {
            ...connections[0],
            status: 'ACTIVE',
            hasCredentials: true,
          };
          connections = [updated];
          return okEnvelope(updated);
        }
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/integrations/connections/conn-new-1/test`,
        () =>
          okEnvelope({
            connectionId: 'conn-new-1',
            healthy: true,
            status: 'ACTIVE',
            message: 'Reviews API reachable',
            testedAt: '2026-12-01T00:05:00Z',
          })
      )
    );

    renderWithProviders(<IntegrationsWorkspace />);

    // Verify OrgSettingsNav is absent on /channels
    await waitFor(() => expect(screen.getByText('Shopee & Product Reviews')).toBeInTheDocument());
    expect(screen.queryByRole('navigation', { name: 'Settings navigation' })).not.toBeInTheDocument();

    // Filter by Commerce category
    await user.click(screen.getByRole('button', { name: 'Website & Commerce' }));
    expect(screen.getByText('Shopee & Product Reviews')).toBeInTheDocument();
    expect(screen.queryByText('Meta Ads')).not.toBeInTheDocument();

    // Launch 3-step setup wizard
    await user.click(screen.getByRole('button', { name: 'Connect' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument();

    // Step 1: Name channel (suggested name prefilled) -> Continue
    const nameInput = screen.getByLabelText('Channel display name *');
    expect(nameInput).toHaveValue('LumeSkin - Shopee & Product Reviews');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    // Step 2: Enter API Key -> Save Key & Continue
    await waitFor(() => expect(screen.getByText('Step 2 of 3')).toBeInTheDocument());
    await user.type(screen.getByLabelText('API Key / Access Token *'), 'secret-api-key-999');
    await user.click(screen.getByRole('button', { name: 'Save Key & Continue' }));

    await waitFor(() =>
      expect(storedSecretsPayload).toEqual({
        secrets: { apiKey: 'secret-api-key-999' },
      })
    );

    // Step 3: Verify connection & finish
    await waitFor(() => expect(screen.getByText('Step 3 of 3')).toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Test connection now' }));
    await waitFor(() => expect(screen.getByText('Connection works!')).toBeInTheDocument());
    expect(screen.getByText('Reviews API reachable')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Done' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByText('LumeSkin - Shopee & Product Reviews')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('guides non-tech user through Zalo OA setup and self-linking without raw UUIDs', async () => {
    seedTenantContext();
    const user = userEvent.setup();

    let linkedBody: Record<string, unknown> | null = null;
    let identities: Array<Record<string, unknown>> = [];

    server.use(
      http.get(`${envConfig.apiBaseUrl}/connectors`, () => okEnvelope([])),
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/integrations/connections`, () =>
        okEnvelope({
          content: [],
          page: 0,
          size: 20,
          totalElements: 0,
          totalPages: 0,
          first: true,
          last: true,
        })
      ),
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/integrations/zalo-oa/identities`, () =>
        okEnvelope(identities)
      ),
      http.put(`${envConfig.apiBaseUrl}/organizations/org-1/integrations/zalo-oa`, () =>
        okEnvelope({
          id: 'zoa-1',
          organizationId: 'org-1',
          oaId: 'oa-12345',
          appId: 'app-67890',
          tokenExpiresAt: null,
          active: true,
          updatedAt: '2026-12-01T00:00:00Z',
        })
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/integrations/zalo-oa/identities/link`,
        async ({ request }) => {
          linkedBody = (await request.json()) as Record<string, unknown>;
          const created = {
            id: 'zid-self-1',
            organizationId: 'org-1',
            userId: 'usr-owner-1',
            oaId: 'oa-12345',
            zaloUserId: String(linkedBody.zaloUserId),
            active: true,
            linkedAt: '2026-12-01T00:00:00Z',
            revokedAt: null,
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          };
          identities = [created];
          return okEnvelope(created);
        }
      )
    );

    renderWithProviders(<IntegrationsWorkspace />);

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Zalo OA Approvals' })).toBeInTheDocument()
    );
    await user.click(screen.getByRole('button', { name: 'Zalo OA Approvals' }));

    // Guided preview + Webhook URL displayed
    expect(screen.getByText('Get 1-tap approval cards inside Zalo')).toBeInTheDocument();
    expect(
      screen.getByText(`${envConfig.apiBaseUrl}/webhooks/inbound/zalo/org-1`)
    ).toBeInTheDocument();

    // Save OA config
    await user.type(screen.getByPlaceholderText('Zalo OA ID *'), 'oa-12345');
    await user.type(screen.getByPlaceholderText('Zalo App ID *'), 'app-67890');
    await user.click(screen.getByRole('button', { name: 'Save Zalo OA Setup' }));
    await waitFor(() =>
      expect(screen.getByText('Zalo OA settings saved (oa-12345).')).toBeInTheDocument()
    );

    // Self-link mode sends undefined userId and renders friendly "You" badge
    await user.type(screen.getByPlaceholderText('Zalo User ID *'), 'zalo-owner-888');
    await user.click(screen.getByRole('button', { name: 'Link Zalo' }));

    await waitFor(() => expect(linkedBody).toEqual({ zaloUserId: 'zalo-owner-888' }));
    await waitFor(() => expect(screen.getByText('zalo-owner-888')).toBeInTheDocument());
    expect(screen.getByText('You')).toBeInTheDocument();
  });

  it('selects visual CSV import card and uploads product catalog spreadsheet', async () => {
    seedTenantContext();
    const user = userEvent.setup();

    let imports: Array<Record<string, unknown>> = [];

    server.use(
      http.get(`${envConfig.apiBaseUrl}/connectors`, () => okEnvelope([])),
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/integrations/connections`, () =>
        okEnvelope({
          content: [],
          page: 0,
          size: 20,
          totalElements: 0,
          totalPages: 0,
          first: true,
          last: true,
        })
      ),
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/integrations/imports`, () =>
        okEnvelope({
          content: imports,
          page: 0,
          size: 20,
          totalElements: imports.length,
          totalPages: imports.length > 0 ? 1 : 0,
          first: true,
          last: true,
        })
      )
    );

    const uploadSpy = vi.spyOn(integrationService, 'uploadFileImport').mockImplementation(async (_orgId, params) => {
      const rec = {
        id: 'imp-catalog-1',
        organizationId: 'org-1',
        workspaceId: 'ws-1',
        brandId: 'brand-1',
        connectionId: null,
        importType: params.importType,
        originalFilename: params.file.name,
        storageBucket: 'media-ai-private',
        storageKey: 'imports/imp-catalog-1.csv',
        contentType: 'text/csv',
        sizeBytes: 4096,
        sha256Checksum: null,
        status: 'PROCESSED',
        summary: {},
        createdBy: 'usr-owner-1',
        createdAt: '2026-12-01T00:00:00Z',
        updatedAt: '2026-12-01T00:00:00Z',
      };
      imports = [rec];
      return rec;
    });

    renderWithProviders(<IntegrationsWorkspace />);

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Import Spreadsheets (CSV)' })).toBeInTheDocument()
    );
    await user.click(screen.getByRole('button', { name: 'Import Spreadsheets (CSV)' }));

    // Select visual "Product Catalog" card
    await user.click(screen.getByRole('button', { name: /Product Catalog/i }));

    const fileInput = screen.getByLabelText('Choose file');
    const file = new File(['sku,name,price\nSKU1,Serum,390000'], 'products.csv', {
      type: 'text/csv',
    });
    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => expect(screen.getByText('products.csv')).toBeInTheDocument());
    fireEvent.submit(fileInput.closest('form')!);

    await waitFor(() => expect(uploadSpy).toHaveBeenCalledTimes(1));
    expect(uploadSpy.mock.calls[0]?.[1].importType).toBe('PRODUCT_CATALOG');
    await waitFor(() => expect(screen.getByText('Processed')).toBeInTheDocument());
  });

  it('opens TargetPickerDialog for social publishing connector and saves selected Page', async () => {
    seedTenantContext();
    const user = userEvent.setup();

    let selectedBody: Record<string, unknown> | null = null;
    let connExternalId: string | null = null;
    let connDisplayName = 'My Facebook Connection';

    server.use(
      http.get(`${envConfig.apiBaseUrl}/connectors`, () =>
        okEnvelope([
          {
            id: 'cat-fb',
            code: 'META_FACEBOOK_PAGE',
            displayName: 'Facebook Page',
            category: 'SOCIAL',
            authType: 'OAUTH2',
            capabilities: ['PUBLISH_TEXT', 'PUBLISH_IMAGE'],
            fallbackMode: null,
            active: true,
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          },
        ])
      ),
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/integrations/connections`, () =>
        okEnvelope({
          content: [
            {
              id: 'conn-fb-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              connectorCode: 'META_FACEBOOK_PAGE',
              displayName: connDisplayName,
              externalAccountId: connExternalId,
              status: 'ACTIVE',
              authType: 'OAUTH2',
              scopes: ['pages_manage_posts'],
              hasCredentials: true,
              tokenExpiresAt: '2027-01-01T00:00:00Z',
              lastSyncedAt: null,
              lastError: null,
              revokedAt: null,
              createdBy: 'usr-owner-1',
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
          ],
          page: 0,
          size: 20,
          totalElements: 1,
          totalPages: 1,
          first: true,
          last: true,
        })
      ),
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/integrations/connections/conn-fb-1/targets`,
        () =>
          okEnvelope([
            {
              targetId: 'page-101',
              name: 'LumeSkin Official Fanpage',
              category: 'Beauty & Personal Care',
              avatarUrl: null,
              metadata: null,
            },
            {
              targetId: 'page-202',
              name: 'LumeSkin Outlet',
              category: 'Shopping',
              avatarUrl: null,
              metadata: null,
            },
          ])
      ),
      http.put(
        `${envConfig.apiBaseUrl}/organizations/org-1/integrations/connections/conn-fb-1/target`,
        async ({ request }) => {
          selectedBody = (await request.json()) as Record<string, unknown>;
          connExternalId = String(selectedBody.targetId);
          connDisplayName = String(selectedBody.displayName ?? connDisplayName);
          return okEnvelope({
            id: 'conn-fb-1',
            organizationId: 'org-1',
            workspaceId: 'ws-1',
            brandId: 'brand-1',
            connectorCode: 'META_FACEBOOK_PAGE',
            displayName: connDisplayName,
            externalAccountId: connExternalId,
            status: 'ACTIVE',
            authType: 'OAUTH2',
            scopes: ['pages_manage_posts'],
            hasCredentials: true,
            tokenExpiresAt: '2027-01-01T00:00:00Z',
            lastSyncedAt: null,
            lastError: null,
            revokedAt: null,
            createdBy: 'usr-owner-1',
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          });
        }
      )
    );

    renderWithProviders(<IntegrationsWorkspace />);

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Select Page / Channel' })).toBeInTheDocument()
    );
    await user.click(screen.getByRole('button', { name: 'Select Page / Channel' }));

    await waitFor(() =>
      expect(screen.getByText('LumeSkin Official Fanpage')).toBeInTheDocument()
    );
    await user.click(screen.getByRole('button', { name: /LumeSkin Official Fanpage/i }));

    await waitFor(() =>
      expect(selectedBody).toEqual({
        targetId: 'page-101',
        displayName: 'LumeSkin Official Fanpage',
      })
    );
    await waitFor(() =>
      expect(screen.getByText('LumeSkin Official Fanpage')).toBeInTheDocument()
    );
  });

  it('exchanges OAuth code and state in OAuthCallbackView and redirects to target picker', async () => {
    seedTenantContext();
    window.history.replaceState({}, '', '/channels/oauth/callback?code=code-123&state=state-xyz');

    let callbackPayload: Record<string, unknown> | null = null;

    server.use(
      http.post(`${envConfig.apiBaseUrl}/organizations/org-1/integrations/oauth/callback`, async ({ request }) => {
        callbackPayload = (await request.json()) as Record<string, unknown>;
        return okEnvelope({
          id: 'conn-fb-1',
          organizationId: 'org-1',
          workspaceId: 'ws-1',
          brandId: 'brand-1',
          connectorCode: 'META_FACEBOOK_PAGE',
          displayName: 'Facebook Page',
          externalAccountId: null,
          status: 'ACTIVE',
          authType: 'OAUTH2',
          scopes: ['pages_manage_posts'],
          hasCredentials: true,
          tokenExpiresAt: '2027-01-01T00:00:00Z',
          lastSyncedAt: null,
          lastError: null,
          revokedAt: null,
          createdBy: 'usr-owner-1',
          createdAt: '2026-12-01T00:00:00Z',
          updatedAt: '2026-12-01T00:00:00Z',
        });
      })
    );

    renderWithProviders(<OAuthCallbackView />);

    await waitFor(() =>
      expect(callbackPayload).toEqual({
        state: 'state-xyz',
        authorizationCode: 'code-123',
      })
    );
    await waitFor(() =>
      expect(replaceMock).toHaveBeenCalledWith('/channels?selectTarget=conn-fb-1')
    );
  });
});
