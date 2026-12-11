import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { envConfig } from '@/config/env.config';
import { CalendarWorkspace } from '@/features/publishing/components/calendar-workspace';
import type { PublishScheduleView } from '@/features/publishing/types/publishing.types';
import { useAuthStore } from '@/stores/auth.store';
import { useStudioItemsStore } from '@/stores/studio-items.store';
import { useTenantStore } from '@/stores/tenant.store';
import { renderWithProviders } from '@/test/test-utils';
import { TasksWorkspace } from '../components/tasks-workspace';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/tasks',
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
  useAuthStore.getState().setAuth('jwt-wave4a', {
    id: 'usr-1',
    email: 'owner@lumeskin.vn',
    roles: ['ROLE_USER'],
    fullName: 'Minh Anh',
  });
  useTenantStore.getState().setActiveOrg('org-1');
  useTenantStore.getState().setActiveWorkspace('ws-1');
  useTenantStore.getState().setActiveBrand('brand-1');
  useStudioItemsStore.getState().upsertItems('camp-1', [
    {
      id: 'ci-1',
      organizationId: 'org-1',
      workspaceId: 'ws-1',
      brandId: 'brand-1',
      campaignId: 'camp-1',
      conceptId: null,
      templateId: null,
      batchRunId: null,
      parentItemId: null,
      parentRevisionNo: null,
      variationType: null,
      studioType: 'CONTENT',
      channel: 'FACEBOOK',
      formatType: 'SOCIAL_POST',
      aspectRatio: '1:1',
      status: 'READY_TO_PUBLISH',
      currentRevisionNo: 1,
      approvedRevisionNo: 1,
      idempotencyKey: null,
      lockVersion: 1,
      createdBy: 'usr-1',
      createdAt: '2026-12-01T00:00:00Z',
      updatedAt: '2026-12-01T00:00:00Z',
    },
  ]);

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
          content: [
            {
              id: 'camp-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              name: 'Tet Serum Launch',
              status: 'ACTIVE',
              campaignCreditCap: 500,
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
      `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/creative-items`,
      () =>
        okEnvelope({
          content: [],
          page: 0,
          size: 50,
          totalElements: 0,
          totalPages: 0,
          first: true,
          last: true,
        })
    )
  );
}

describe('Wave 4A — AI PM Tasks & Publishing Calendar', () => {
  beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
  afterEach(() => {
    server.resetHandlers();
    vi.clearAllMocks();
    useAuthStore.getState().clearAuth();
    useTenantStore.getState().resetTenant();
    useStudioItemsStore.getState().clearCampaign('camp-1');
  });
  afterAll(() => server.close());

  it('decomposes brief into DAG tasks and displays campaign progress report', async () => {
    seedContext();
    const user = userEvent.setup();

    let tasks: Array<Record<string, unknown>> = [];

    server.use(
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/tasks`,
        () =>
          okEnvelope({
            content: tasks,
            page: 0,
            size: 50,
            totalElements: tasks.length,
            totalPages: 1,
            first: true,
            last: true,
          })
      ),
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/campaigns/camp-1/progress-report`,
        () =>
          okEnvelope({
            campaignId: 'camp-1',
            totalTasks: 2,
            todoCount: 1,
            blockedCount: 0,
            inProgressCount: 0,
            waitingApprovalCount: 0,
            doneCount: 1,
            failedCount: 0,
            cancelledCount: 0,
          })
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/pm/decompose-brief`,
        () => {
          const generated = [
            {
              id: 'task-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              campaignId: 'camp-1',
              workflowRunId: null,
              decompositionId: 'dec-1',
              title: 'Write Tet Serum Facebook Copy',
              description: null,
              taskType: 'COPYWRITING',
              status: 'TODO',
              priority: 1,
              assigneeType: 'AI_AGENT',
              assigneeId: null,
              dueAt: null,
              retryCount: 0,
              maxRetries: 2,
              blockedReason: null,
              lockVersion: 0,
              createdBy: 'usr-1',
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
          ];
          tasks = generated;
          return okEnvelope(
            {
              decompositionId: 'dec-1',
              campaignId: 'camp-1',
              status: 'COMPLETED',
              warnings: [],
              createdTasks: generated,
            },
            201
          );
        }
      )
    );

    renderWithProviders(<TasksWorkspace />);

    await waitFor(() => expect(screen.getByText('1/2 Done')).toBeInTheDocument());
    await user.type(
      screen.getByPlaceholderText(
        'e.g. Need 4 Facebook posts, 4 product photos, and 1 short 15s video for weekend promo...'
      ),
      'Launch Tet Serum campaign across Facebook and TikTok'
    );
    await user.click(screen.getByRole('button', { name: 'Split Into Tasks' }));

    await waitFor(() =>
      expect(screen.getByText('AI created 1 tasks from your request.')).toBeInTheDocument()
    );
    await waitFor(() =>
      expect(screen.getByText('Write Tet Serum Facebook Copy')).toBeInTheDocument()
    );
  });

  it('transitions task status with expectedLockVersion, retries failed task, and adds comment', async () => {
    seedContext();
    const user = userEvent.setup();
    let capturedLockVersion: number | undefined;

    let tasks = [
      {
        id: 'task-fail-1',
        organizationId: 'org-1',
        workspaceId: 'ws-1',
        brandId: 'brand-1',
        campaignId: 'camp-1',
        workflowRunId: null,
        decompositionId: null,
        title: 'Generate Hero Packshot',
        description: '4:5 hero image',
        taskType: 'IMAGE_GEN',
        status: 'FAILED',
        priority: 1,
        assigneeType: 'AI_AGENT',
        assigneeId: null,
        dueAt: null,
        retryCount: 1,
        maxRetries: 3,
        blockedReason: null,
        lockVersion: 5,
        createdBy: 'usr-1',
        createdAt: '2026-12-01T00:00:00Z',
        updatedAt: '2026-12-01T00:00:00Z',
      },
    ];

    server.use(
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/tasks`,
        () =>
          okEnvelope({
            content: tasks,
            page: 0,
            size: 50,
            totalElements: tasks.length,
            totalPages: 1,
            first: true,
            last: true,
          })
      ),
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/campaigns/camp-1/progress-report`,
        () =>
          okEnvelope({
            campaignId: 'camp-1',
            totalTasks: 1,
            todoCount: 0,
            blockedCount: 0,
            inProgressCount: 0,
            waitingApprovalCount: 0,
            doneCount: 0,
            failedCount: 1,
            cancelledCount: 0,
          })
      ),
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/assets`, () =>
        okEnvelope({
          content: [],
          page: 0,
          size: 50,
          totalElements: 0,
          totalPages: 0,
          first: true,
          last: true,
        })
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/tasks/task-fail-1/retry`,
        () => {
          tasks = [{ ...tasks[0], status: 'TODO', lockVersion: 6 }];
          return okEnvelope(tasks[0]);
        }
      ),
      http.patch(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/tasks/task-fail-1/status`,
        async ({ request }) => {
          const body = (await request.json()) as { expectedLockVersion: number };
          capturedLockVersion = body.expectedLockVersion;
          tasks = [{ ...tasks[0], status: 'DONE', lockVersion: 7 }];
          return okEnvelope(tasks[0]);
        }
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/tasks/task-fail-1/comments`,
        async ({ request }) => {
          const body = (await request.json()) as { body: string };
          return okEnvelope(
            {
              id: 'cmt-1',
              organizationId: 'org-1',
              taskId: 'task-fail-1',
              authorUserId: 'usr-1',
              body: body.body,
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
            201
          );
        }
      )
    );

    renderWithProviders(<TasksWorkspace />);

    await waitFor(() => expect(screen.getByText('Generate Hero Packshot')).toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => expect(screen.getAllByText('To Do').length).toBeGreaterThan(1));

    await user.click(screen.getByRole('button', { name: 'Details' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Update' })).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Update' }));
    await waitFor(() => expect(capturedLockVersion).toBe(6));

    await user.type(
      screen.getByPlaceholderText('Write a note or update for this task...'),
      'Asset looks sharp'
    );
    await user.click(screen.getByRole('button', { name: 'Send' }));
    await waitFor(() => expect(screen.getByText('Asset looks sharp')).toBeInTheDocument());
  });

  it('schedules publish with Idempotency-Key and renders entry on Publishing Calendar', async () => {
    seedContext();
    const user = userEvent.setup();
    let capturedIdempotencyKey: string | null = null;
    let schedules: PublishScheduleView[] = [];

    server.use(
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/integrations/connections`, () =>
        okEnvelope({
          content: [
            {
              id: 'conn-fb-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              connectorCode: 'META_ADS',
              displayName: 'LumeSkin FB Page',
              status: 'ACTIVE',
              scopes: [],
              config: null,
              externalAccountId: 'page-1',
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
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/calendar`,
        () => okEnvelope(schedules)
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/publish-schedules`,
        ({ request }) => {
          capturedIdempotencyKey = request.headers.get('Idempotency-Key');
          const created: PublishScheduleView = {
            id: 'sched-1',
            creativeItemId: 'ci-1',
            revisionNo: 1,
            channel: 'FACEBOOK',
            status: 'SCHEDULED',
            checkpointStage: 'QUEUED',
            payloadSha256: 'abc123',
            scheduledAt: '2026-12-10T10:00:00Z',
            externalPostId: null,
            externalPostUrl: null,
            lastErrorCode: null,
          };
          schedules = [created];
          return okEnvelope(created, 201);
        }
      )
    );

    renderWithProviders(<CalendarWorkspace />);

    await waitFor(() => expect(screen.getByText('LumeSkin FB Page')).toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Schedule Post' }));

    await waitFor(() => expect(screen.getByText('Scheduled')).toBeInTheDocument());
    expect(capturedIdempotencyKey).toBeTruthy();
  });

  it('reconciles and cancels schedules on Publishing Calendar', async () => {
    seedContext();
    const user = userEvent.setup();

    let schedules: PublishScheduleView[] = [
      {
        id: 'sched-1',
        creativeItemId: 'ci-1',
        revisionNo: 1,
        channel: 'FACEBOOK',
        status: 'RECONCILIATION_REQUIRED',
        checkpointStage: 'DISPATCHED',
        payloadSha256: 'abc',
        scheduledAt: '2026-12-10T10:00:00Z',
        externalPostId: null,
        externalPostUrl: null,
        lastErrorCode: null,
      },
      {
        id: 'sched-2',
        creativeItemId: 'ci-2',
        revisionNo: 1,
        channel: 'TIKTOK',
        status: 'SCHEDULED',
        checkpointStage: 'QUEUED',
        payloadSha256: 'def',
        scheduledAt: '2026-12-11T10:00:00Z',
        externalPostId: null,
        externalPostUrl: null,
        lastErrorCode: null,
      },
    ];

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
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/calendar`,
        () => okEnvelope(schedules)
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/publish-schedules/sched-1/reconcile`,
        () => {
          schedules = schedules.map((s) =>
            s.id === 'sched-1' ? { ...s, status: 'PUBLISHED', checkpointStage: 'CONFIRMED' } : s
          );
          return okEnvelope(schedules[0]);
        }
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/publish-schedules/sched-2/cancel`,
        () => {
          schedules = schedules.map((s) =>
            s.id === 'sched-2' ? { ...s, status: 'CANCELLED' } : s
          );
          return okEnvelope(schedules[1]);
        }
      )
    );

    renderWithProviders(<CalendarWorkspace />);

    await waitFor(() => expect(screen.getByText('Needs Confirmation')).toBeInTheDocument());

    const reconcileBtns = screen.getAllByRole('button', { name: 'Mark as Posted' });
    await user.click(reconcileBtns[0]);
    await waitFor(() => expect(screen.getByText('Published')).toBeInTheDocument());

    const cancelBtns = screen.getAllByRole('button', { name: 'Cancel Schedule' });
    await user.click(cancelBtns[0]);
    await waitFor(() => expect(screen.getByText('Cancelled')).toBeInTheDocument());
  });

  it('displays View Live Post link on PUBLISHED schedule and submits YouTube options', async () => {
    seedContext();
    const user = userEvent.setup();

    const captured = { body: null as Record<string, unknown> | null };

    const schedules: PublishScheduleView[] = [
      {
        id: 'sched-live-1',
        creativeItemId: 'ci-1',
        revisionNo: 1,
        channel: 'FACEBOOK',
        status: 'PUBLISHED',
        checkpointStage: 'CONFIRMED',
        payloadSha256: 'abc',
        scheduledAt: '2026-12-10T10:00:00Z',
        externalPostId: 'page-101_999',
        externalPostUrl: 'https://www.facebook.com/page-101_999',
        lastErrorCode: null,
      },
    ];

    server.use(
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/integrations/connections`, () =>
        okEnvelope({
          content: [
            {
              id: 'conn-yt-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              connectorCode: 'YOUTUBE_DATA',
              displayName: 'LumeSkin Studio TV',
              externalAccountId: 'UC12345',
              status: 'ACTIVE',
              authType: 'OAUTH2',
              scopes: ['https://www.googleapis.com/auth/youtube.upload'],
              hasCredentials: true,
              tokenExpiresAt: '2027-01-01T00:00:00Z',
              lastSyncedAt: null,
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
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/calendar`,
        () => okEnvelope(schedules)
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/publish-schedules`,
        async ({ request }) => {
          captured.body = (await request.json()) as Record<string, unknown>;
          return okEnvelope(schedules[0], 201);
        }
      )
    );

    renderWithProviders(<CalendarWorkspace />);

    const liveLink = await screen.findByRole('link', { name: /View Live Post/i });
    expect(liveLink).toHaveAttribute('href', 'https://www.facebook.com/page-101_999');

    await user.selectOptions(screen.getByLabelText('Channel'), 'YOUTUBE');
    await user.type(screen.getByLabelText('YouTube Video Title'), 'Serum Morning Routine');
    await user.selectOptions(screen.getByLabelText('YouTube Visibility'), 'unlisted');
    await user.click(screen.getByRole('button', { name: 'Schedule Post' }));

    await waitFor(() => expect(captured.body).not.toBeNull());
    expect(captured.body?.channel).toBe('YOUTUBE');
    expect(JSON.parse(String(captured.body?.adaptedPayloadJson))).toEqual({
      title: 'Serum Morning Routine',
      privacyStatus: 'unlisted',
    });
  });

  it('submits TikTok privacy and interaction options in adaptedPayloadJson', async () => {
    seedContext();
    const user = userEvent.setup();

    const captured = { body: null as Record<string, unknown> | null };

    server.use(
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/integrations/connections`, () =>
        okEnvelope({
          content: [
            {
              id: 'conn-tt-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              connectorCode: 'TIKTOK_CONTENT',
              displayName: 'LumeSkin TikTok',
              externalAccountId: 'open-123',
              status: 'ACTIVE',
              authType: 'OAUTH2',
              scopes: ['video.publish'],
              hasCredentials: true,
              tokenExpiresAt: '2027-01-01T00:00:00Z',
              lastSyncedAt: null,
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
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/calendar`,
        () => okEnvelope([])
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/publish-schedules`,
        async ({ request }) => {
          captured.body = (await request.json()) as Record<string, unknown>;
          return okEnvelope(
            {
              id: 'sched-tt-1',
              creativeItemId: 'ci-1',
              revisionNo: 1,
              channel: 'TIKTOK',
              status: 'SCHEDULED',
              checkpointStage: 'QUEUED',
              payloadSha256: 'abc',
              scheduledAt: '2026-12-10T10:00:00Z',
              externalPostId: null,
              externalPostUrl: null,
              lastErrorCode: null,
            },
            201
          );
        }
      )
    );

    renderWithProviders(<CalendarWorkspace />);

    await waitFor(() => expect(screen.getByLabelText('Channel')).toBeInTheDocument());
    await user.selectOptions(screen.getByLabelText('Channel'), 'TIKTOK');
    await user.selectOptions(screen.getByLabelText('TikTok Privacy'), 'PUBLIC_TO_EVERYONE');
    await user.click(screen.getByLabelText('Disable Duet'));
    await user.click(screen.getByRole('button', { name: 'Schedule Post' }));

    await waitFor(() => expect(captured.body).not.toBeNull());
    expect(captured.body?.channel).toBe('TIKTOK');
    expect(JSON.parse(String(captured.body?.adaptedPayloadJson))).toEqual({
      privacyLevel: 'PUBLIC_TO_EVERYONE',
      disableComment: false,
      disableDuet: true,
      disableStitch: false,
    });
  });
});
