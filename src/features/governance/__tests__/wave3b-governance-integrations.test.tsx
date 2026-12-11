import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { envConfig } from '@/config/env.config';
import { IntegrationsWorkspace } from '@/features/integrations/components/integrations-workspace';
import { integrationService } from '@/features/integrations/services/integration.service';
import { useAuthStore } from '@/stores/auth.store';
import { useTenantStore } from '@/stores/tenant.store';
import { useUiStore } from '@/stores/ui.store';
import { renderWithProviders } from '@/test/test-utils';
import { GovernanceWorkspace } from '../components/governance-workspace';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/governance',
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

function seedContext() {
  useAuthStore.getState().setAuth('jwt-wave3b', {
    id: 'usr-1',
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
            createdBy: 'usr-1',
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
            createdBy: 'usr-1',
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
            industry: 'Beauty',
            status: 'ACTIVE',
            createdBy: 'usr-1',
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

describe('Wave 3B — Governance, Integrations & Zalo OA', () => {
  beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
  afterEach(() => {
    server.resetHandlers();
    vi.clearAllMocks();
    useAuthStore.getState().clearAuth();
    useTenantStore.getState().resetTenant();
    useUiStore.getState().setAdvancedMode(false);
  });
  afterAll(() => server.close());

  it('lists governance rules, creates a brand rule, and approves draft version with expectedLockVersion', async () => {
    seedContext();
    const user = userEvent.setup();
    let capturedApproveLockVersion: number | undefined;

    let brandRules = [
      {
        rule: {
          id: 'rule-1',
          organizationId: 'org-1',
          brandId: 'brand-1',
          ruleKey: 'vn.cosmetics.no_cure',
          name: 'No Medical Cure Claims',
          category: 'LEGAL_COMPLIANCE',
          scope: 'BRAND',
          scopeTarget: null,
          legacyComplianceRuleId: null,
          createdBy: 'usr-1',
          createdAt: '2026-12-01T00:00:00Z',
          updatedAt: '2026-12-01T00:00:00Z',
        },
        versions: [
          {
            id: 'ver-1',
            organizationId: 'org-1',
            ruleId: 'rule-1',
            versionNo: 1,
            status: 'DRAFT',
            mandatory: true,
            lockedElement: false,
            provenance: 'USER_CONFIRMED',
            severity: 'BLOCK',
            priority: 100,
            definition: { prohibitedTerms: ['dứt điểm'] },
            legalReference: 'TT06',
            locale: 'vi',
            evidenceSourceRef: null,
            evidenceStatus: null,
            lockVersion: 4,
            createdBy: 'usr-1',
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          },
        ],
      },
    ];

    server.use(
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/governance-rules`,
        () => okEnvelope(brandRules)
      ),
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/governance-rules`, () => okEnvelope([])),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/governance-rules`,
        async ({ request }) => {
          const body = (await request.json()) as { ruleKey: string; name: string };
          const created = {
            rule: {
              ...brandRules[0].rule,
              id: 'rule-2',
              ruleKey: body.ruleKey,
              name: body.name,
            },
            versions: [
              {
                ...brandRules[0].versions[0],
                id: 'ver-2',
                ruleId: 'rule-2',
                lockVersion: 0,
              },
            ],
          };
          brandRules = [...brandRules, created];
          return okEnvelope(created, 201);
        }
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/governance-rules/versions/ver-1/approve`,
        async ({ request }) => {
          const body = (await request.json()) as { expectedLockVersion: number };
          capturedApproveLockVersion = body.expectedLockVersion;
          const activeVer = { ...brandRules[0].versions[0], status: 'ACTIVE', lockVersion: 5 };
          brandRules = [{ ...brandRules[0], versions: [activeVer] }];
          return okEnvelope(activeVer);
        }
      )
    );

    useUiStore.getState().setAdvancedMode(true);
    renderWithProviders(<GovernanceWorkspace />);

    await waitFor(() => expect(screen.getByText('No Medical Cure Claims')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Add New Rule' }));
    await user.type(
      screen.getByPlaceholderText('Technical rule key (auto-generated if empty)'),
      'vn.tone.warm'
    );
    await user.type(
      screen.getByPlaceholderText('Rule name (e.g. No medical cure claims)'),
      'Warm Vietnamese Tone'
    );
    await user.click(screen.getByRole('button', { name: 'Save Rule' }));
    await waitFor(() => expect(screen.getByText('Warm Vietnamese Tone')).toBeInTheDocument());

    const approveBtns = screen.getAllByRole('button', { name: 'Activate Now' });
    await user.click(approveBtns[0]);
    await waitFor(() => expect(capturedApproveLockVersion).toBe(4));
  });

  it('runs evaluate-preview and grants a rule exception', async () => {
    seedContext();
    useUiStore.getState().setAdvancedMode(true);
    const user = userEvent.setup();

    let exceptions: Array<Record<string, unknown>> = [];

    server.use(
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/governance-rules`,
        () => okEnvelope([])
      ),
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/governance-rules`, () => okEnvelope([])),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/governance-rules/evaluate-preview`,
        () =>
          okEnvelope({
            passed: false,
            hasBlockingViolations: true,
            hasMandatoryConflicts: false,
            evaluatedVersionIds: ['ver-1'],
            skippedNonTextRuleVersionIds: [],
            findings: [
              {
                ruleId: 'rule-1',
                ruleVersionId: 'ver-1',
                ruleKey: 'vn.cosmetics.no_cure',
                category: 'LEGAL_COMPLIANCE',
                severity: 'BLOCK',
                mandatory: true,
                status: 'VIOLATION',
                exempted: false,
                exceptionId: null,
                message: 'Contains prohibited medical claim',
                matchedTerms: ['trị dứt điểm'],
                missingDisclaimers: [],
                conflictingRuleVersionIds: [],
                evidenceRevokedReviewRequired: false,
              },
            ],
          })
      ),
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/governance-rules/exceptions`,
        () => okEnvelope(exceptions)
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/governance-rules/exceptions`,
        async ({ request }) => {
          const body = (await request.json()) as { targetId: string; reason: string };
          const created = {
            id: 'exc-1',
            organizationId: 'org-1',
            brandId: 'brand-1',
            ruleId: 'rule-1',
            ruleVersionId: 'ver-1',
            targetType: 'CREATIVE_REVISION',
            targetId: body.targetId,
            reason: body.reason,
            authorizedBy: 'usr-1',
            authorizedAt: '2026-12-01T00:00:00Z',
            expiresAt: null,
            revokedBy: null,
            revokedAt: null,
            lockVersion: 0,
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          };
          exceptions = [created];
          return okEnvelope(created, 201);
        }
      )
    );

    renderWithProviders(<GovernanceWorkspace />);

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Test Your Copy' })).toBeInTheDocument()
    );
    await user.click(screen.getByRole('button', { name: 'Test Your Copy' }));
    await user.type(
      screen.getByPlaceholderText('Paste your post or ad copy here...'),
      'Serum trị dứt điểm nám'
    );
    await user.click(screen.getByRole('button', { name: 'Check Copy Now' }));
    await waitFor(() =>
      expect(screen.getByText('Contains prohibited medical claim')).toBeInTheDocument()
    );
    expect(screen.getByText(/Words to fix/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Exceptions (Advanced)' }));
    await user.type(screen.getByPlaceholderText('Rule Version ID...'), 'ver-1');
    await user.type(screen.getByPlaceholderText('Target ID...'), 'rev-1');
    await user.type(
      screen.getByPlaceholderText('Reason for granting exception...'),
      'Approved legal waiver'
    );
    await user.click(screen.getByRole('button', { name: 'Grant Exception' }));
    await waitFor(() => expect(screen.getByText('Approved legal waiver')).toBeInTheDocument());
  });

  it('tests connection, triggers sync job, and uploads file import in Integration Hub', async () => {
    seedContext();
    const user = userEvent.setup();

    let imports: Array<Record<string, unknown>> = [];

    server.use(
      http.get(`${envConfig.apiBaseUrl}/connectors`, () =>
        okEnvelope([
          {
            id: 'con-def-1',
            code: 'META_ADS',
            displayName: 'Meta Ads',
            category: 'ADS',
            authType: 'OAUTH2_PKCE',
            capabilities: ['PERFORMANCE_SYNC'],
            fallbackMode: 'CSV_IMPORT',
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
              id: 'conn-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              connectorCode: 'META_ADS',
              displayName: 'LumeSkin Meta BM',
              status: 'ACTIVE',
              scopes: ['ads_read'],
              config: null,
              externalAccountId: 'act_123',
              hasCredentials: true,
              lastTestedAt: null,
              lastError: null,
              revokedAt: null,
              createdBy: 'usr-1',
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
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/integrations/connections/conn-1/test`,
        () =>
          okEnvelope({
            connectionId: 'conn-1',
            healthy: true,
            status: 'ACTIVE',
            message: 'Meta Graph API reachable',
            testedAt: '2026-12-01T00:00:00Z',
          })
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/integrations/connections/conn-1/sync-jobs`,
        () =>
          okEnvelope(
            {
              id: 'sync-1',
              organizationId: 'org-1',
              connectionId: 'conn-1',
              syncMode: 'INCREMENTAL',
              cursorToken: null,
              status: 'SUCCEEDED',
              recordsProcessed: 42,
              recordsFailed: 0,
              errorMessage: null,
              startedAt: '2026-12-01T00:00:00Z',
              completedAt: '2026-12-01T00:00:02Z',
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:02Z',
            },
            201
          )
      ),
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/integrations/connections/conn-1/sync-jobs`,
        () =>
          okEnvelope({
            content: [
              {
                id: 'sync-1',
                organizationId: 'org-1',
                connectionId: 'conn-1',
                syncMode: 'INCREMENTAL',
                cursorToken: null,
                status: 'SUCCEEDED',
                recordsProcessed: 42,
                recordsFailed: 0,
                errorMessage: null,
                startedAt: '2026-12-01T00:00:00Z',
                completedAt: '2026-12-01T00:00:02Z',
                createdAt: '2026-12-01T00:00:00Z',
                updatedAt: '2026-12-01T00:00:02Z',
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
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/integrations/imports`, () =>
        okEnvelope({
          content: imports,
          page: 0,
          size: 20,
          totalElements: imports.length,
          totalPages: 1,
          first: true,
          last: true,
        })
      ),
      http.post(`${envConfig.apiBaseUrl}/organizations/org-1/integrations/imports`, () => {
        const created = {
          id: 'imp-1',
          organizationId: 'org-1',
          workspaceId: 'ws-1',
          brandId: 'brand-1',
          connectionId: null,
          importType: 'PERFORMANCE_CSV',
          originalFilename: 'ads-metrics.csv',
          storageBucket: 'media-ai-private',
          storageKey: 'imports/imp-1.csv',
          contentType: 'text/csv',
          sizeBytes: 2048,
          sha256Checksum: null,
          status: 'PROCESSED',
          summary: {},
          createdBy: 'usr-1',
          createdAt: '2026-12-01T00:00:00Z',
          updatedAt: '2026-12-01T00:00:00Z',
        };
        imports = [created];
        return okEnvelope(created, 201);
      })
    );

    renderWithProviders(<IntegrationsWorkspace />);

    await waitFor(() => expect(screen.getByText('LumeSkin Meta BM')).toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Check' }));
    await waitFor(() => expect(screen.getByText('Meta Graph API reachable')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Sync' }));
    await waitFor(() => expect(screen.getByText(/42 ok/)).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Import Spreadsheets (CSV)' }));
    const uploadSpy = vi.spyOn(integrationService, 'uploadFileImport').mockImplementation(async () => {
      const created = {
        id: 'imp-1',
        organizationId: 'org-1',
        workspaceId: 'ws-1',
        brandId: 'brand-1',
        connectionId: null,
        importType: 'PERFORMANCE_CSV',
        originalFilename: 'ads-metrics.csv',
        storageBucket: 'media-ai-private',
        storageKey: 'imports/imp-1.csv',
        contentType: 'text/csv',
        sizeBytes: 2048,
        sha256Checksum: null,
        status: 'PROCESSED',
        summary: {},
        createdBy: 'usr-1',
        createdAt: '2026-12-01T00:00:00Z',
        updatedAt: '2026-12-01T00:00:00Z',
      };
      imports = [created];
      return created;
    });
    const fileInput = screen.getByLabelText('Choose file');
    const file = new File(['date,spend\n2026-12-01,100'], 'ads-metrics.csv', { type: 'text/csv' });
    fireEvent.change(fileInput, { target: { files: [file] } });
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Upload & Check' })).toBeEnabled()
    );
    fireEvent.submit(fileInput.closest('form')!);
    await waitFor(() => expect(uploadSpy).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.getByText('ads-metrics.csv')).toBeInTheDocument(), {
      timeout: 3000,
    });
  });

  it('saves Zalo OA config, links Zalo user identity, and dispatches approval card', async () => {
    seedContext();
    useUiStore.getState().setAdvancedMode(true);
    const user = userEvent.setup();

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
      http.put(`${envConfig.apiBaseUrl}/organizations/org-1/integrations/zalo-oa`, () =>
        okEnvelope({
          id: 'zoa-1',
          organizationId: 'org-1',
          oaId: 'oa-999',
          appId: 'app-888',
          tokenExpiresAt: null,
          active: true,
          updatedAt: '2026-12-01T00:00:00Z',
        })
      ),
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/integrations/zalo-oa/identities`, () =>
        okEnvelope(identities)
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/integrations/zalo-oa/identities/link`,
        async ({ request }) => {
          const body = (await request.json()) as { zaloUserId: string };
          const linked = {
            id: 'zid-1',
            organizationId: 'org-1',
            userId: 'usr-1',
            oaId: 'oa-999',
            zaloUserId: body.zaloUserId,
            active: true,
            linkedAt: '2026-12-01T00:00:00Z',
            revokedAt: null,
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          };
          identities = [linked];
          return okEnvelope(linked);
        }
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/integrations/zalo-oa/workspaces/ws-1/brands/brand-1/notifications/dispatch`,
        () =>
          okEnvelope({
            notificationId: 'znoti-123',
            asyncJobId: 'job-zalo-123',
            approveCallbackToken: 'tok-app',
            rejectCallbackToken: 'tok-rej',
          })
      )
    );

    renderWithProviders(<IntegrationsWorkspace />);

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Zalo OA Approvals' })).toBeInTheDocument()
    );
    await user.click(screen.getByRole('button', { name: 'Zalo OA Approvals' }));

    await user.type(screen.getByPlaceholderText('Zalo OA ID *'), 'oa-999');
    await user.type(screen.getByPlaceholderText('Zalo App ID *'), 'app-888');
    await user.click(screen.getByRole('button', { name: 'Save Zalo OA Setup' }));
    await waitFor(() => expect(screen.getByText('Zalo OA settings saved (oa-999).')).toBeInTheDocument());

    await user.type(screen.getByPlaceholderText('Zalo User ID *'), 'zalo-usr-77');
    await user.click(screen.getByRole('button', { name: 'Link Zalo' }));
    await waitFor(() => expect(screen.getByText('zalo-usr-77')).toBeInTheDocument());

    await user.type(screen.getByPlaceholderText('Approval Step ID *'), 'step-1');
    await user.type(screen.getByPlaceholderText('Target User ID *'), 'usr-1');
    await user.click(screen.getByRole('button', { name: 'Send Zalo Card' }));
    await waitFor(() => expect(screen.getByText(/znoti-123/)).toBeInTheDocument());
  });
});
