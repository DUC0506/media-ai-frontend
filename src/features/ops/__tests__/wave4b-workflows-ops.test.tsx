import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { envConfig } from '@/config/env.config';
import { WorkflowsWorkspace } from '@/features/workflows/components/workflows-workspace';
import { useAuthStore } from '@/stores/auth.store';
import { useTenantStore } from '@/stores/tenant.store';
import { renderWithProviders } from '@/test/test-utils';
import { OpsReportsWorkspace } from '../components/ops-reports-workspace';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/workflows',
  useSearchParams: () => new URLSearchParams(),
}));

if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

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
  useAuthStore.getState().setAuth('jwt-wave4b', {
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
    ),
    http.get(
      `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/campaigns`,
      () =>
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
    http.get(
      `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/content-operations`,
      () => okEnvelope([])
    )
  );
}

describe('Wave 4B — Workflows, ChatOps, Ops Reports & Weekly Digest', () => {
  beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
  afterEach(() => {
    server.resetHandlers();
    vi.clearAllMocks();
    useAuthStore.getState().clearAuth();
    useTenantStore.getState().resetTenant();
  });
  afterAll(() => server.close());

  it('creates workflow definition, starts run with Idempotency-Key, and pauses/resumes/cancels', async () => {
    seedContext();
    const user = userEvent.setup();
    let capturedRunIdempotencyKey: string | null = null;
    const savedDefs: Array<Record<string, unknown>> = [];
    const savedRuns: Array<Record<string, unknown>> = [];
    let currentRunStatus = 'RUNNING';

    server.use(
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
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/workflows`,
        () => okEnvelope({ items: savedDefs, page: 0, size: 50, total: savedDefs.length })
      ),
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/workflow-runs`,
        () => okEnvelope({ items: savedRuns, page: 0, size: 30, total: savedRuns.length })
      ),
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/workflow-runs/wf-run-1`,
        () =>
          okEnvelope({
            run: {
              id: 'wf-run-1',
              workflowDefinitionId: 'wf-def-1',
              workflowDefinitionVersionId: 'wf-ver-1',
              status: currentRunStatus,
              definitionHash: 'hash-1',
              transitionCount: 1,
              cancelledWithPendingReconciliation: false,
              startedAt: '2026-12-01T00:00:00Z',
              completedAt: null,
            },
            definitionSnapshotJson: JSON.stringify({
              startStepKey: 'content_1',
              nodes: { content_1: { nodeType: 'GENERATE_CONTENT' } },
            }),
            contextJson: '{}',
            steps: [],
          })
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/workflows`,
        () => {
          const def = {
            id: 'wf-def-1',
            name: 'Weekly Content Pipeline',
            triggerType: 'MANUAL',
            activeVersionId: 'wf-ver-1',
            activeVersionNo: 1,
            definitionHash: 'hash-1',
            lockVersion: 0,
            active: true,
          };
          savedDefs.splice(0, savedDefs.length, def);
          return okEnvelope(def, 201);
        }
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/workflows/wf-def-1/runs`,
        ({ request }) => {
          capturedRunIdempotencyKey = request.headers.get('Idempotency-Key');
          currentRunStatus = 'RUNNING';
          const run = {
            id: 'wf-run-1',
            workflowDefinitionId: 'wf-def-1',
            workflowDefinitionVersionId: 'wf-ver-1',
            status: 'RUNNING',
            definitionHash: 'hash-1',
            transitionCount: 1,
            cancelledWithPendingReconciliation: false,
            startedAt: '2026-12-01T00:00:00Z',
            completedAt: null,
          };
          savedRuns.splice(0, savedRuns.length, run);
          return okEnvelope(run, 201);
        }
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/workflow-runs/wf-run-1/pause`,
        () => {
          currentRunStatus = 'PAUSED';
          if (savedRuns[0]) savedRuns[0].status = 'PAUSED';
          return okEnvelope({
            id: 'wf-run-1',
            workflowDefinitionId: 'wf-def-1',
            workflowDefinitionVersionId: 'wf-ver-1',
            status: 'PAUSED',
            definitionHash: 'hash-1',
            transitionCount: 2,
            cancelledWithPendingReconciliation: false,
            startedAt: '2026-12-01T00:00:00Z',
            completedAt: null,
          });
        }
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/workflow-runs/wf-run-1/resume`,
        () => {
          currentRunStatus = 'RUNNING';
          if (savedRuns[0]) savedRuns[0].status = 'RUNNING';
          return okEnvelope({
            id: 'wf-run-1',
            workflowDefinitionId: 'wf-def-1',
            workflowDefinitionVersionId: 'wf-ver-1',
            status: 'RUNNING',
            definitionHash: 'hash-1',
            transitionCount: 3,
            cancelledWithPendingReconciliation: false,
            startedAt: '2026-12-01T00:00:00Z',
            completedAt: null,
          });
        }
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/workflow-runs/wf-run-1/cancel`,
        () => {
          currentRunStatus = 'CANCELLED';
          if (savedRuns[0]) savedRuns[0].status = 'CANCELLED';
          return okEnvelope({
            id: 'wf-run-1',
            workflowDefinitionId: 'wf-def-1',
            workflowDefinitionVersionId: 'wf-ver-1',
            status: 'CANCELLED',
            definitionHash: 'hash-1',
            transitionCount: 4,
            cancelledWithPendingReconciliation: true,
            startedAt: '2026-12-01T00:00:00Z',
            completedAt: '2026-12-01T00:05:00Z',
          });
        }
      )
    );

    renderWithProviders(<WorkflowsWorkspace />);

    await waitFor(() =>
      expect(
        screen.getByPlaceholderText('Automation name (e.g. Weekly Monday Posts)')
      ).toBeInTheDocument()
    );

    await user.type(
      screen.getByPlaceholderText('Automation name (e.g. Weekly Monday Posts)'),
      'Weekly Content Pipeline'
    );
    await user.click(screen.getByRole('button', { name: 'Save Automation' }));
    await waitFor(() => expect(screen.getByText('Weekly Content Pipeline')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Run Now' }));
    await waitFor(() => expect(screen.getByText('Running')).toBeInTheDocument());
    expect(capturedRunIdempotencyKey).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Pause' }));
    await waitFor(() => expect(screen.getByText('Paused')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Resume' }));
    await waitFor(() => expect(screen.getByText('Running')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Stop Run' }));
    await waitFor(() => expect(screen.getByText('Cancelled')).toBeInTheDocument());
  });

  it('configures ChatOps channel and issues one-time link token', async () => {
    seedContext();
    const user = userEvent.setup();

    server.use(
      http.post(`${envConfig.apiBaseUrl}/organizations/org-1/chatops/channels`, () =>
        okEnvelope(
          {
            id: 'chat-ch-1',
            organizationId: 'org-1',
            workspaceId: 'ws-1',
            platform: 'ZALO_OA',
            externalChannelId: 'oa-channel-88',
            webhookEndpointId: 'wh-end-1',
            isActive: true,
          },
          201
        )
      ),
      http.post(`${envConfig.apiBaseUrl}/organizations/org-1/chatops/link-token`, () =>
        okEnvelope(
          {
            tokenId: 'tok-1',
            rawToken: 'LINK-ZALO-9942',
            expiresAt: '2026-12-07T00:00:00Z',
          },
          201
        )
      )
    );

    renderWithProviders(<WorkflowsWorkspace />);

    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Chat Notifications & Approvals' })
      ).toBeInTheDocument()
    );
    await user.click(screen.getByRole('button', { name: 'Chat Notifications & Approvals' }));

    await user.type(screen.getByPlaceholderText('Channel / Group ID...'), 'oa-channel-88');
    await user.click(screen.getByRole('button', { name: 'Save Channel' }));
    await waitFor(() => expect(screen.getByText('oa-channel-88')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Get Link Code' }));
    await waitFor(() => expect(screen.getByText('LINK-ZALO-9942')).toBeInTheDocument());
  });

  it('loads Weekly Plan Digest & Streak and approves digest', async () => {
    seedContext();
    const user = userEvent.setup();

    let digest = {
      id: 'dig-1',
      organizationId: 'org-1',
      workspaceId: 'ws-1',
      brandId: 'brand-1',
      weekStartDate: '2026-12-01',
      status: 'DRAFT',
      digestJson: { plannedPosts: 6, topChannel: 'TIKTOK' },
      submittedAt: '2026-12-01T08:00:00Z',
      approvedByUserId: null as string | null,
      approvedAt: null as string | null,
      cutoffPolicyConfirmed: false,
      createdAt: '2026-12-01T00:00:00Z',
      updatedAt: '2026-12-01T00:00:00Z',
    };

    let streak = {
      id: 'str-1',
      organizationId: 'org-1',
      workspaceId: 'ws-1',
      brandId: 'brand-1',
      currentStreak: 3,
      longestStreak: 5,
      lastApprovedWeekStart: '2026-11-24',
      cutoffPolicyConfirmed: false,
      createdAt: '2026-11-01T00:00:00Z',
      updatedAt: '2026-11-24T00:00:00Z',
    };

    server.use(
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/ops/weekly-digests/current`,
        () => okEnvelope(digest)
      ),
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/ops/weekly-digests/streak`,
        () => okEnvelope(streak)
      ),
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/ops/reports`,
        () =>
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
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/ops/weekly-digests/dig-1/approve`,
        () => {
          digest = {
            ...digest,
            status: 'APPROVED',
            approvedByUserId: 'usr-1',
            approvedAt: '2026-12-06T12:00:00Z',
          };
          streak = { ...streak, currentStreak: 4, longestStreak: 5 };
          return okEnvelope({ digest, streak });
        }
      )
    );

    renderWithProviders(<OpsReportsWorkspace />);

    await waitFor(() =>
      expect(screen.getByText('Plan for week starting 2026-12-01')).toBeInTheDocument()
    );
    expect(screen.getByText('Streak: 3 wks (Best: 5)')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Approve Weekly Plan' }));
    await waitFor(() => expect(screen.getByText('APPROVED')).toBeInTheDocument());
    await waitFor(() => expect(screen.getByText('Streak: 4 wks (Best: 5)')).toBeInTheDocument());
  });

  it('generates WEEKLY_OPS progress report and renders metrics', async () => {
    seedContext();
    const user = userEvent.setup();

    let reports: Array<Record<string, unknown>> = [];

    server.use(
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/ops/weekly-digests/current`,
        () =>
          okEnvelope({
            id: 'dig-1',
            organizationId: 'org-1',
            workspaceId: 'ws-1',
            brandId: 'brand-1',
            weekStartDate: '2026-12-01',
            status: 'APPROVED',
            digestJson: {},
            submittedAt: null,
            approvedByUserId: 'usr-1',
            approvedAt: '2026-12-01T00:00:00Z',
            cutoffPolicyConfirmed: false,
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          })
      ),
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/ops/weekly-digests/streak`,
        () =>
          okEnvelope({
            id: 'str-1',
            organizationId: 'org-1',
            workspaceId: 'ws-1',
            brandId: 'brand-1',
            currentStreak: 2,
            longestStreak: 2,
            lastApprovedWeekStart: null,
            cutoffPolicyConfirmed: false,
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          })
      ),
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/ops/reports`,
        () =>
          okEnvelope({
            content: reports,
            page: 0,
            size: 20,
            totalElements: reports.length,
            totalPages: 1,
            first: true,
            last: true,
          })
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/ops/reports`,
        () => {
          const created = {
            id: 'rep-1',
            organizationId: 'org-1',
            workspaceId: 'ws-1',
            brandId: 'brand-1',
            campaignId: null,
            reportType: 'WEEKLY_OPS',
            periodStart: '2026-11-29T00:00:00Z',
            periodEnd: '2026-12-06T00:00:00Z',
            summaryMarkdown: 'All 12 creatives approved on schedule.',
            metricsJson: { tasksCompleted: 18 },
            generatedBy: 'usr-1',
            createdAt: '2026-12-06T00:00:00Z',
            updatedAt: '2026-12-06T00:00:00Z',
          };
          reports = [created];
          return okEnvelope(created, 201);
        }
      )
    );

    renderWithProviders(<OpsReportsWorkspace />);

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Generate Report' })).toBeInTheDocument()
    );
    await user.click(screen.getByRole('button', { name: 'Generate Report' }));

    await waitFor(() =>
      expect(screen.getByText('All 12 creatives approved on schedule.')).toBeInTheDocument()
    );
    expect(screen.getByText('tasksCompleted: 18')).toBeInTheDocument();
  });
});
