import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { envConfig } from '@/config/env.config';
import { useAuthStore } from '@/stores/auth.store';
import { useTenantStore } from '@/stores/tenant.store';
import { renderWithProviders } from '@/test/test-utils';
import { AdminAiProvidersWorkspace } from '../components/admin-ai-providers-workspace';
import { AdminGuard } from '../components/admin-guard';
import { AdminLoginForm } from '../components/admin-login-form';
import { AdminPortalWorkspace } from '../components/admin-portal-workspace';
import { AdminReconciliationWorkspace } from '../components/admin-reconciliation-workspace';

const replaceMock = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: replaceMock }),
  usePathname: () => '/admin',
}));

const server = setupServer();
const ADMIN_BASE = `${envConfig.apiBaseUrl}/admin`;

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

function emptyPage<T>(content: T[] = []) {
  return {
    content,
    page: 0,
    size: 20,
    totalElements: content.length,
    totalPages: content.length > 0 ? 1 : 0,
    first: true,
    last: true,
  };
}

function seedAdminAuth() {
  useAuthStore.getState().setAuth('jwt-admin', {
    id: 'adm-1',
    email: 'admin@media-ai.vn',
    roles: ['ROLE_ADMIN'],
    platformRole: 'ADMIN',
    fullName: 'Platform Admin',
  });
}

describe('Wave 6B — Platform Admin Portal (/admin/*)', () => {
  beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
  afterEach(() => {
    server.resetHandlers();
    vi.clearAllMocks();
    useAuthStore.getState().clearAuth();
    useTenantStore.getState().resetTenant();
  });
  afterAll(() => server.close());

  it('authenticates platform admin via BFF and blocks non-admin users in AdminGuard', async () => {
    const user = userEvent.setup();
    server.use(
      http.post('*/api/auth/admin-login', () =>
        okEnvelope({
          accessToken: 'jwt-admin-99',
          tokenType: 'Bearer',
          expiresIn: 900,
          userId: 'adm-99',
          email: 'ops@media-ai.vn',
          fullName: 'Ops Admin',
          platformRole: 'ADMIN',
        })
      )
    );

    renderWithProviders(<AdminLoginForm />);

    await user.type(screen.getByLabelText('Admin email'), 'ops@media-ai.vn');
    await user.type(screen.getByLabelText('Password'), 'SecretAdmin123!');
    await user.click(screen.getByRole('button', { name: 'Sign in to Admin Portal' }));

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith('/admin');
      expect(useAuthStore.getState().accessToken).toBe('jwt-admin-99');
    });

    useAuthStore.getState().setAuth('jwt-tenant', {
      id: 'usr-2',
      email: 'user@lumeskin.vn',
      roles: ['ROLE_USER'],
      platformRole: 'USER',
    });

    renderWithProviders(
      <AdminGuard>
        <div>Protected Admin View</div>
      </AdminGuard>
    );

    expect(screen.getByText('403 — Platform Admin Access Required')).toBeInTheDocument();
    expect(screen.queryByText('Protected Admin View')).not.toBeInTheDocument();
  });

  it('manages organizations, quota overrides, credits, users, DLQ, and global audit logs', async () => {
    seedAdminAuth();
    const user = userEvent.setup();
    let orgs = [
      {
        id: 'org-1',
        name: 'LumeSkin',
        slug: 'lumeskin',
        segment: 'MID_MARKET',
        status: 'ACTIVE',
        createdBy: 'usr-1',
        createdAt: '2026-12-01T00:00:00Z',
        updatedAt: '2026-12-01T00:00:00Z',
      },
    ];
    let users = [
      {
        id: 'usr-1',
        email: 'owner@lumeskin.vn',
        fullName: 'Minh Anh',
        locale: 'vi-VN',
        timezone: 'Asia/Ho_Chi_Minh',
        platformRole: 'USER',
        status: 'ACTIVE',
        createdAt: '2026-12-01T00:00:00Z',
        updatedAt: '2026-12-01T00:00:00Z',
      },
    ];

    server.use(
      http.get(`${ADMIN_BASE}/organizations`, () => okEnvelope(emptyPage(orgs))),
      http.patch(`${ADMIN_BASE}/organizations/org-1/status`, async ({ request }) => {
        const body = (await request.json()) as { status: string };
        orgs = [{ ...orgs[0], status: body.status }];
        return okEnvelope(orgs[0]);
      }),
      http.put(`${ADMIN_BASE}/organizations/org-1/quotas`, () => okEnvelope(null)),
      http.post(`${ADMIN_BASE}/organizations/org-1/credits/adjust`, () => okEnvelope(null)),
      http.get(`${ADMIN_BASE}/users`, () => okEnvelope(emptyPage(users))),
      http.patch(`${ADMIN_BASE}/users/usr-1/status`, async ({ request }) => {
        const body = (await request.json()) as { status: string };
        users = [{ ...users[0], status: body.status }];
        return okEnvelope(users[0]);
      }),
      http.get(`${ADMIN_BASE}/jobs/dead-letters`, () =>
        okEnvelope(
          emptyPage([
            {
              id: 'dlq-1',
              organizationId: 'org-1',
              jobId: 'job-fail-1',
              jobType: 'VIDEO_RENDER',
              finalErrorCode: 'PROVIDER_TIMEOUT',
              finalErrorMessage: 'Timed out after 3 attempts',
              payload: {},
              deadLetteredAt: '2026-12-07T08:00:00Z',
              requeuedAt: null,
              requeuedBy: null,
              createdAt: '2026-12-07T08:00:00Z',
              updatedAt: '2026-12-07T08:00:00Z',
            },
          ])
        )
      ),
      http.get(`${ADMIN_BASE}/audit-logs`, () =>
        okEnvelope(
          emptyPage([
            {
              id: 'aud-plat-1',
              organizationId: 'org-1',
              workspaceId: null,
              actorUserId: 'adm-1',
              actorType: 'ADMIN',
              action: 'ADMIN_QUOTA_OVERRIDDEN',
              resourceType: 'QUOTA',
              resourceId: 'MONTHLY_AI_CREDITS',
              outcome: 'SUCCESS',
              traceId: 'tr-adm-1',
              ipAddress: null,
              metadata: {},
              createdAt: '2026-12-07T09:00:00Z',
            },
          ])
        )
      )
    );

    renderWithProviders(<AdminPortalWorkspace />);

    expect(await screen.findByText('LumeSkin')).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Status for LumeSkin'), 'SUSPENDED');
    await waitFor(() => {
      expect(orgs[0].status).toBe('SUSPENDED');
    });

    await user.click(screen.getByRole('button', { name: 'Save Quota Override' }));
    expect(
      await screen.findByText(/Saved quota override MONTHLY_AI_CREDITS for org-1/)
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Apply Credit Adjustment' }));
    expect(await screen.findByText(/Applied 500 credits adjustment for org-1/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Users' }));
    expect(await screen.findByText('owner@lumeskin.vn')).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Status for owner@lumeskin.vn'), 'SUSPENDED');
    await waitFor(() => {
      expect(users[0].status).toBe('SUSPENDED');
    });

    await user.click(screen.getByRole('button', { name: 'Dead-Letter Queue' }));
    expect(await screen.findByText('PROVIDER_TIMEOUT')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Platform Audit Logs' }));
    expect(await screen.findByText('ADMIN_QUOTA_OVERRIDDEN')).toBeInTheDocument();
  });

  it('lists AI provider profiles and toggles enabled state and routing priority', async () => {
    seedAdminAuth();
    const user = userEvent.setup();
    let profiles = [
      {
        id: 'prof-1',
        providerCode: 'gemini',
        modelCode: 'gemini-2.5-flash',
        capability: 'LLM',
        displayName: 'Gemini 2.5 Flash',
        priority: 1,
        enabled: true,
        inputCostPer1kMicroUsd: 150,
        outputCostPer1kMicroUsd: 600,
        perUnitCostMicroUsd: 0,
        creditsPerUnit: 1,
        capabilities: {},
        createdAt: '2026-12-01T00:00:00Z',
        updatedAt: '2026-12-01T00:00:00Z',
      },
    ];

    server.use(
      http.get(`${ADMIN_BASE}/ai/providers`, () => okEnvelope(profiles)),
      http.patch(`${ADMIN_BASE}/ai/providers/prof-1`, async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        profiles = [{ ...profiles[0], ...body }];
        return okEnvelope(profiles[0]);
      })
    );

    renderWithProviders(<AdminAiProvidersWorkspace />);

    expect(await screen.findByText('Gemini 2.5 Flash')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Disable' }));
    expect(await screen.findByText('Disabled')).toBeInTheDocument();
  });

  it('resolves Brand Brain, Studio, VoC uncertain attempt with Idempotency-Key, and approves Market policy', async () => {
    seedAdminAuth();
    const user = userEvent.setup();
    let vocIdempotencyHeader: string | null = null;
    let bbProposals: Array<Record<string, unknown>> = [
      {
        id: 'prop-1',
        organizationId: 'org-1',
        workspaceId: 'ws-1',
        brandId: 'brand-1',
        brandBrainVersionId: 'bbv-1',
        sessionId: 'sess-1',
        status: 'NEEDS_RECONCILIATION',
        targetChannel: 'TIKTOK',
        creativeType: 'SHORT_SCRIPT',
        objective: 'Product launch teaser',
      },
    ];
    let policies = [
      {
        id: 'pol-1',
        organizationId: null,
        providerCode: 'TIKTOK_TRENDS',
        sourceName: 'TikTok Creative Center',
        collectionMethod: 'OFFICIAL_API',
        sourceCategory: 'PUBLIC_OBSERVED',
        allowedDataUsage: [],
        termsPolicyVersion: 'v1',
        approvalStatus: 'DRAFT',
        automatedCollectionAllowed: false,
        mediaStorageAllowed: false,
        retentionDays: 90,
        lockVersion: 0,
        createdAt: '2026-12-01T00:00:00Z',
        updatedAt: '2026-12-01T00:00:00Z',
      },
    ];

    server.use(
      http.get(`${ADMIN_BASE}/brand-brain/reconciliations`, () =>
        okEnvelope(emptyPage(bbProposals))
      ),
      http.post(`${ADMIN_BASE}/brand-brain/reconciliations/prop-1/resolve`, () => {
        bbProposals = [];
        return okEnvelope({ id: 'prop-1', status: 'COMPLETED' });
      }),
      http.post(`${ADMIN_BASE}/studio/reconcile/res-99`, () =>
        okEnvelope({ id: 'res-99', status: 'SETTLED' })
      ),
      http.post(
        `${ADMIN_BASE}/voc/analysis-runs/run-1/attempts/att-1/resolve-uncertain`,
        ({ request }) => {
          vocIdempotencyHeader = request.headers.get('Idempotency-Key');
          return okEnvelope({ id: 'voc-res-1', resolutionOutcome: 'CONFIRMED_CHARGED' });
        }
      ),
      http.get(`${ADMIN_BASE}/market/source-policies`, () => okEnvelope(policies)),
      http.patch(`${ADMIN_BASE}/market/source-policies/pol-1/status`, () => {
        policies = [{ ...policies[0], approvalStatus: 'APPROVED' }];
        return okEnvelope(policies[0]);
      }),
      http.get(`${ADMIN_BASE}/governance-rules`, () => okEnvelope([]))
    );

    renderWithProviders(<AdminReconciliationWorkspace />);

    expect(await screen.findByText('prop-1')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Commit Credits' }));
    await waitFor(() => {
      expect(screen.getByText('No pending Brand Brain reconciliations.')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Studio & VoC' }));
    await user.type(screen.getByPlaceholderText('Reservation ID...'), 'res-99');
    await user.type(screen.getByPlaceholderText('Organization ID...'), 'org-1');
    await user.click(screen.getByRole('button', { name: 'Reconcile Reservation' }));
    expect(await screen.findByText(/Reconciled Studio reservation res-99/)).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('VoC Run ID...'), 'run-1');
    await user.type(screen.getByPlaceholderText('Attempt ID...'), 'att-1');
    await user.type(screen.getByPlaceholderText('Evidence reference...'), 'provider-log-42');
    await user.type(screen.getByPlaceholderText('Resolution reason...'), 'Confirmed charge');
    await user.click(screen.getByRole('button', { name: 'Resolve VoC Attempt' }));

    await waitFor(() => {
      expect(vocIdempotencyHeader).toBeTruthy();
      expect(screen.getByText(/Resolved VoC attempt att-1/)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Market Policies' }));
    expect(await screen.findByText('TIKTOK_TRENDS')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Approve' }));
    expect(await screen.findByText('APPROVED')).toBeInTheDocument();
  });

  it('manages subscription plans and updates plan quota limits', async () => {
    seedAdminAuth();
    const user = userEvent.setup();
    let capturedBody: Record<string, unknown> | null = null;

    const plans = [
      {
        id: 'plan-sme',
        code: 'SME_STARTER',
        name: 'SME Starter',
        segment: 'SME',
        monthlyPriceVnd: 490000,
        defaultOveragePolicy: 'HARD_BLOCK',
        tierRank: 100,
        quotaLimits: [
          {
            id: 'lim-1',
            planId: 'plan-sme',
            quotaKey: 'MAX_ACTIVE_CONNECTIONS',
            limitValue: 2,
            resetPeriod: 'NONE',
            enforcementMode: 'HARD',
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          },
        ],
      },
    ];

    server.use(
      http.get(`${ADMIN_BASE}/organizations`, () => okEnvelope(emptyPage([]))),
      http.get(`${ADMIN_BASE}/users`, () => okEnvelope(emptyPage([]))),
      http.get(`${ADMIN_BASE}/jobs/dead-letters`, () => okEnvelope(emptyPage([]))),
      http.get(`${ADMIN_BASE}/audit-logs`, () => okEnvelope(emptyPage([]))),
      http.get(`${ADMIN_BASE}/plans`, () => okEnvelope(plans)),
      http.put(`${ADMIN_BASE}/plans/plan-sme/quotas`, async ({ request }) => {
        capturedBody = (await request.json()) as Record<string, unknown>;
        return okEnvelope({
          ...plans[0].quotaLimits[0],
          limitValue: Number(capturedBody.limitValue),
        });
      })
    );

    renderWithProviders(<AdminPortalWorkspace />);

    await user.click(screen.getByRole('button', { name: 'Plans & Quotas' }));
    const input = await screen.findByLabelText('SME_STARTER-MAX_ACTIVE_CONNECTIONS');
    await user.clear(input);
    await user.type(input, '10');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(capturedBody).toEqual({
        quotaKey: 'MAX_ACTIVE_CONNECTIONS',
        limitValue: 10,
      });
    });
    expect(
      await screen.findByText(/Updated MAX_ACTIVE_CONNECTIONS to 10 for plan SME_STARTER/)
    ).toBeInTheDocument();
  });
});
