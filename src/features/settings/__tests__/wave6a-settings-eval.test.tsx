import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { envConfig } from '@/config/env.config';
import { EvalWorkspace } from '@/features/eval/components/eval-workspace';
import { AuditLogsWorkspace } from '@/features/settings/audit-logs/components/audit-logs-workspace';
import { BillingWorkspace } from '@/features/settings/billing/components/billing-workspace';
import { CostLedgerWorkspace } from '@/features/settings/cost-ledger/components/cost-ledger-workspace';
import { TeamWorkspace } from '@/features/settings/team/components/team-workspace';
import { useAuthStore } from '@/stores/auth.store';
import { useTenantStore } from '@/stores/tenant.store';
import { useUiStore } from '@/stores/ui.store';
import { renderWithProviders } from '@/test/test-utils';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/settings/team',
}));

const server = setupServer();
const ORG_BASE = `${envConfig.apiBaseUrl}/organizations/org-1`;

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

function seedContext() {
  useAuthStore.getState().setAuth('jwt-wave6a', {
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
      okEnvelope(
        emptyPage([
          {
            id: 'org-1',
            name: 'LumeSkin Org',
            slug: 'lumeskin',
            segment: 'MID_MARKET',
            status: 'ACTIVE',
            strictGovernanceFourEyes: false,
            createdBy: 'usr-1',
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          },
        ])
      )
    ),
    http.get(`${ORG_BASE}/workspaces`, () =>
      okEnvelope(
        emptyPage([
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
        ])
      )
    ),
    http.get(`${ORG_BASE}/workspaces/ws-1/brands`, () =>
      okEnvelope(
        emptyPage([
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
        ])
      )
    )
  );
}

describe('Wave 6A — Organization Settings (Team, Billing, Cost Ledger, Audit) & AI Eval', () => {
  beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
  afterEach(() => {
    server.resetHandlers();
    vi.clearAllMocks();
    useAuthStore.getState().clearAuth();
    useTenantStore.getState().resetTenant();
    useUiStore.getState().setAdvancedMode(false);
  });
  afterAll(() => server.close());

  it('manages Team RBAC members, updates roles, invites member with token, and revokes invitation', async () => {
    seedContext();
    const user = userEvent.setup();
    let members = [
      {
        id: 'mem-1',
        organizationId: 'org-1',
        workspaceId: null,
        userId: 'usr-creator-1',
        role: 'CONTENT_CREATOR',
        status: 'ACTIVE',
        createdAt: '2026-12-01T00:00:00Z',
        updatedAt: '2026-12-01T00:00:00Z',
      },
    ];
    let invitations: Array<Record<string, unknown>> = [];

    server.use(
      http.get(`${ORG_BASE}/members`, () => okEnvelope(emptyPage(members))),
      http.patch(`${ORG_BASE}/members/mem-1/role`, async ({ request }) => {
        const body = (await request.json()) as { role: string };
        members = [{ ...members[0], role: body.role }];
        return okEnvelope(members[0]);
      }),
      http.get(`${ORG_BASE}/invitations`, () => okEnvelope(emptyPage(invitations))),
      http.post(`${ORG_BASE}/invitations`, async ({ request }) => {
        const body = (await request.json()) as { email: string; role: string };
        const inv = {
          id: 'inv-1',
          organizationId: 'org-1',
          workspaceId: null,
          email: body.email,
          role: body.role,
          status: 'PENDING',
          invitedBy: 'usr-1',
          expiresAt: '2026-12-15T00:00:00Z',
          acceptedAt: null,
          createdAt: '2026-12-07T09:00:00Z',
        };
        invitations = [inv];
        return okEnvelope({ ...inv, invitationToken: 'tok-invite-999' }, 201);
      }),
      http.delete(`${ORG_BASE}/invitations/inv-1`, () => {
        invitations = [];
        return okEnvelope(null);
      })
    );

    renderWithProviders(<TeamWorkspace />);

    expect(await screen.findByText('usr-creator-1')).toBeInTheDocument();
    const roleSelect = screen.getByLabelText('Role for usr-creator-1');
    await user.selectOptions(roleSelect, 'MARKETING_MANAGER');
    await waitFor(() => {
      expect(members[0].role).toBe('MARKETING_MANAGER');
    });

    await user.type(screen.getByLabelText('Teammate email'), 'designer@lumeskin.vn');
    await user.selectOptions(screen.getByLabelText('Role'), 'DESIGNER');
    await user.click(screen.getByRole('button', { name: 'Send Invitation' }));

    expect(await screen.findByText(/tok-invite-999/)).toBeInTheDocument();
    expect(await screen.findByText('designer@lumeskin.vn')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Revoke' }));
    await waitFor(() => {
      expect(screen.getByText('No pending invitations.')).toBeInTheDocument();
    });
  });

  it('displays subscription plan catalog, quotas, entitlements, and switches plan', async () => {
    seedContext();
    const user = userEvent.setup();
    let activePlanCode = 'SME_GROWTH';
    let activePlanName = 'SME Growth';

    server.use(
      http.get(`${envConfig.apiBaseUrl}/plans`, () =>
        okEnvelope([
          {
            id: 'plan-1',
            code: 'SME_GROWTH',
            name: 'SME Growth',
            segment: 'SME',
            monthlyPriceVnd: 990000,
            defaultOveragePolicy: 'HARD_CAP',
            tierRank: 1,
            quotaLimits: [],
            entitlements: [],
          },
          {
            id: 'plan-2',
            code: 'MID_MARKET_PRO',
            name: 'Mid-Market Pro',
            segment: 'MID_MARKET',
            monthlyPriceVnd: 4900000,
            defaultOveragePolicy: 'SOFT_CAP_NOTIFY',
            tierRank: 2,
            quotaLimits: [],
            entitlements: [],
          },
        ])
      ),
      http.get(`${ORG_BASE}/subscription`, () =>
        okEnvelope({
          id: 'sub-1',
          organizationId: 'org-1',
          planCode: activePlanCode,
          planName: activePlanName,
          status: 'ACTIVE',
          overagePolicy: 'HARD_CAP',
          currentPeriodStart: '2026-12-01T00:00:00Z',
          currentPeriodEnd: '2027-01-01T00:00:00Z',
          scheduledPlanCode: null,
          scheduledChangeAt: null,
          quotas: {},
          entitlements: {
            VIDEO_STUDIO_ENABLED: {
              entitlementKey: 'VIDEO_STUDIO_ENABLED',
              enabled: true,
              config: {},
              overridden: false,
            },
          },
        })
      ),
      http.get(`${ORG_BASE}/usage/credits`, () =>
        okEnvelope({
          usage: {
            organizationId: 'org-1',
            periodKey: '2026-12',
            overagePolicy: 'HARD_CAP',
            metrics: {
              MONTHLY_AI_CREDITS: {
                quotaKey: 'MONTHLY_AI_CREDITS',
                limitValue: 5000,
                usedValue: 1200,
                reservedValue: 0,
                remainingValue: 3800,
                resetPeriod: 'MONTHLY',
                overridden: false,
              },
            },
          },
          transactions: emptyPage([
            {
              id: 'tx-1',
              organizationId: 'org-1',
              periodKey: '2026-12',
              transactionType: 'DEBIT',
              amount: -25,
              balanceAfter: 3800,
              reason: 'Content generation',
              createdAt: '2026-12-06T09:00:00Z',
            },
          ]),
        })
      ),
      http.post(`${ORG_BASE}/subscription/change-plan`, async ({ request }) => {
        const body = (await request.json()) as { targetPlanCode: string };
        activePlanCode = body.targetPlanCode;
        activePlanName = 'Mid-Market Pro';
        return okEnvelope({
          id: 'sub-1',
          organizationId: 'org-1',
          planCode: activePlanCode,
          planName: activePlanName,
          status: 'ACTIVE',
          overagePolicy: 'SOFT_CAP_NOTIFY',
          currentPeriodStart: '2026-12-01T00:00:00Z',
          currentPeriodEnd: '2027-01-01T00:00:00Z',
          scheduledPlanCode: null,
          scheduledChangeAt: null,
          quotas: {},
          entitlements: {},
        });
      })
    );

    renderWithProviders(<BillingWorkspace />);

    expect(await screen.findByText('1200 / 5000')).toBeInTheDocument();
    expect(screen.getByText('VIDEO_STUDIO_ENABLED')).toBeInTheDocument();
    expect(screen.getByText('Content generation')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Switch to This Plan' }));
    await waitFor(() => {
      expect(screen.getByText(/MID_MARKET_PRO ·/)).toBeInTheDocument();
    });
  });

  it('renders Cost per Approved Asset ledger summary, traces an asset, and filters audit logs', async () => {
    seedContext();
    const user = userEvent.setup();

    server.use(
      http.get(`${ORG_BASE}/cost-ledger/summary`, () =>
        okEnvelope({
          organizationId: 'org-1',
          workspaceId: 'ws-1',
          brandId: 'brand-1',
          totals: {
            totalCalls: 14,
            succeededCalls: 13,
            failedCalls: 1,
            totalInputTokens: 12000,
            totalOutputTokens: 4800,
            totalCostMicroUsd: 2500000,
            totalCreditsCharged: 125,
          },
          approvedAssetCount: 5,
          costPerApprovedAssetMicroUsd: 500000,
          creditsPerApprovedAsset: 25,
          byCapability: [
            {
              groupKey: 'IMAGE_GENERATION',
              callCount: 6,
              totalCostMicroUsd: 1800000,
              totalCreditsCharged: 90,
            },
          ],
          byProvider: [
            {
              groupKey: 'gemini',
              callCount: 14,
              totalCostMicroUsd: 2500000,
              totalCreditsCharged: 125,
            },
          ],
        })
      ),
      http.get(`${ORG_BASE}/cost-ledger`, () =>
        okEnvelope(
          emptyPage([
            {
              id: 'cost-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              assetId: 'asset-42',
              campaignId: 'camp-1',
              jobId: null,
              actorUserId: 'usr-1',
              capability: 'IMAGE_GENERATION',
              providerCode: 'gemini',
              modelCode: 'gemini-2.5-flash-image',
              promptVersion: 'v1',
              inputTokens: 400,
              outputTokens: 0,
              unitsConsumed: 1,
              costMicroUsd: 300000,
              creditsCharged: 15,
              latencyMs: 1420,
              status: 'SUCCEEDED',
              fallbackUsed: false,
              errorCode: null,
              traceId: 'tr-1',
              createdAt: '2026-12-06T09:00:00Z',
            },
          ])
        )
      ),
      http.get(`${ORG_BASE}/cost-ledger/assets/asset-42`, () =>
        okEnvelope({
          organizationId: 'org-1',
          assetId: 'asset-42',
          totals: {
            totalCalls: 2,
            succeededCalls: 2,
            failedCalls: 0,
            totalInputTokens: 800,
            totalOutputTokens: 0,
            totalCostMicroUsd: 600000,
            totalCreditsCharged: 30,
          },
          calls: emptyPage([]),
        })
      ),
      http.get(`${ORG_BASE}/audit-logs`, () =>
        okEnvelope(
          emptyPage([
            {
              id: 'aud-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              actorUserId: 'usr-1',
              actorType: 'USER',
              action: 'MEMBER_ROLE_UPDATED',
              resourceType: 'MEMBERSHIP',
              resourceId: 'mem-1',
              outcome: 'SUCCESS',
              traceId: 'trace-audit-1',
              ipAddress: null,
              metadata: {},
              createdAt: '2026-12-07T09:10:00Z',
            },
          ])
        )
      )
    );

    renderWithProviders(
      <>
        <CostLedgerWorkspace />
        <AuditLogsWorkspace />
      </>
    );

    expect(await screen.findByText('$0.5000')).toBeInTheDocument();
    expect(screen.getByText('gemini/gemini-2.5-flash-image')).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('Enter File ID...'), 'asset-42');
    await user.click(screen.getByRole('button', { name: 'Check Cost' }));
    expect(await screen.findByText('asset: asset-42')).toBeInTheDocument();

    expect(await screen.findByText('MEMBER_ROLE_UPDATED')).toBeInTheDocument();
  });

  it(
    'creates an AI Eval suite, adds a case, executes a run, and compares baseline vs candidate',
    async () => {
      seedContext();
      useUiStore.getState().setAdvancedMode(true);
      const user = userEvent.setup();
    let suites: Array<Record<string, unknown>> = [];
    let cases: Array<Record<string, unknown>> = [];
    let runs: Array<Record<string, unknown>> = [
      {
        id: 'run-base',
        organizationId: 'org-1',
        suiteId: 'suite-1',
        providerCode: 'gemini',
        modelCode: 'gemini-2.5-flash',
        promptVersion: 'v1',
        status: 'COMPLETED',
        totalCases: 1,
        passedCases: 1,
        avgScore: 0.9,
        productFactErrorRate: 0,
        spellingErrorRate: 0,
        brandRuleViolationRate: 0,
        totalCostMicroUsd: 1000,
        triggeredBy: 'usr-1',
        startedAt: '2026-12-06T08:00:00Z',
        completedAt: '2026-12-06T08:00:05Z',
        createdAt: '2026-12-06T08:00:05Z',
      },
    ];

    server.use(
      http.get(`${ORG_BASE}/eval/suites`, () => okEnvelope(suites)),
      http.post(`${ORG_BASE}/eval/suites`, async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        const suite = {
          id: 'suite-1',
          organizationId: 'org-1',
          code: body.code,
          name: body.name,
          useCaseType: body.useCaseType,
          capability: body.capability,
          description: null,
          rubric: {},
          active: true,
          createdBy: 'usr-1',
          createdAt: '2026-12-07T09:00:00Z',
          updatedAt: '2026-12-07T09:00:00Z',
        };
        suites = [suite];
        return okEnvelope(suite, 201);
      }),
      http.get(`${ORG_BASE}/eval/suites/suite-1`, () =>
        okEnvelope({
          suite: suites[0],
          cases,
        })
      ),
      http.post(`${ORG_BASE}/eval/suites/suite-1/cases`, async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        const item = {
          id: 'case-1',
          suiteId: 'suite-1',
          caseKey: body.caseKey,
          title: body.title,
          inputPrompt: body.inputPrompt,
          systemPrompt: null,
          expectedFacts: body.expectedFacts ?? [],
          prohibitedTerms: body.prohibitedTerms ?? [],
          vietnameseChecksEnabled: true,
          referenceOutput: null,
          metadata: {},
          createdAt: '2026-12-07T09:05:00Z',
          updatedAt: '2026-12-07T09:05:00Z',
        };
        cases = [item];
        return okEnvelope(item, 201);
      }),
      http.get(`${ORG_BASE}/eval/suites/suite-1/runs`, () => okEnvelope(emptyPage(runs))),
      http.post(`${ORG_BASE}/eval/suites/suite-1/runs`, () => {
        const newRun = {
          id: 'run-cand',
          organizationId: 'org-1',
          suiteId: 'suite-1',
          providerCode: 'gemini',
          modelCode: 'gemini-2.5-flash',
          promptVersion: 'v2',
          status: 'COMPLETED',
          totalCases: 1,
          passedCases: 1,
          avgScore: 0.95,
          productFactErrorRate: 0,
          spellingErrorRate: 0,
          brandRuleViolationRate: 0,
          totalCostMicroUsd: 900,
          triggeredBy: 'usr-1',
          startedAt: '2026-12-07T09:10:00Z',
          completedAt: '2026-12-07T09:10:04Z',
          createdAt: '2026-12-07T09:10:04Z',
        };
        runs = [newRun, ...runs];
        return okEnvelope({ run: newRun, results: [] }, 201);
      }),
      http.get(`${ORG_BASE}/eval/runs/compare`, () =>
        okEnvelope({
          suiteId: 'suite-1',
          baselineRun: runs[1],
          candidateRun: runs[0],
          avgScoreDelta: 0.05,
          passRateDelta: 0,
          productFactErrorRateDelta: 0,
          spellingErrorRateDelta: 0,
          brandRuleViolationRateDelta: 0,
          costDeltaMicroUsd: -100,
          regressedCaseIds: [],
          improvedCaseIds: ['case-1'],
          regressionDetected: false,
        })
      )
    );

    renderWithProviders(<EvalWorkspace />);

    await user.type(
      await screen.findByPlaceholderText('Checklist code (auto-generated if empty)...'),
      'vn-serum'
    );
    await user.type(
      screen.getByPlaceholderText('Checklist name (e.g. Serum Launch Copy)...'),
      'Vietnamese Serum Diacritics Suite'
    );
    await user.click(screen.getByRole('button', { name: 'Create Checklist' }));

    expect(
      await screen.findByRole('heading', { name: /Vietnamese Serum Diacritics Suite/ })
    ).toBeInTheDocument();

    await user.type(
      screen.getByPlaceholderText('Scenario key (auto-generated if empty)...'),
      'b5-hydration-01'
    );
    await user.type(
      screen.getByPlaceholderText('Scenario title (e.g. Serum benefits post)...'),
      'Hydration Serum TikTok Caption'
    );
    await user.type(
      screen.getByPlaceholderText('Enter a sample instruction for AI...'),
      'Viết caption ngắn giới thiệu serum B5 dưỡng ẩm dịu nhẹ.'
    );
    await user.click(screen.getByRole('button', { name: 'Add Scenario' }));
    expect(await screen.findByText('Hydration Serum TikTok Caption')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Run Check Now' }));
    expect(await screen.findByText(/1\/1 passed/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Compare Two Runs' }));
    expect(await screen.findByText('Quality Stable / Improved')).toBeInTheDocument();
    },
    15000
  );
});
