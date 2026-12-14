import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { envConfig } from '@/config/env.config';
import { useAuthStore } from '@/stores/auth.store';
import { useStudioItemsStore } from '@/stores/studio-items.store';
import { useTenantStore } from '@/stores/tenant.store';
import { useUiStore } from '@/stores/ui.store';
import { renderWithProviders } from '@/test/test-utils';
import { ApprovalsWorkspace } from '../components/approvals-workspace';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/approvals',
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
  useAuthStore.getState().setAuth('jwt-wave3a', {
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
      status: 'DRAFT',
      currentRevisionNo: 2,
      approvedRevisionNo: null,
      idempotencyKey: null,
      lockVersion: 0,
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
      `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/approval-workflows`,
      () =>
        okEnvelope([
          {
            id: 'wf-1',
            organizationId: 'org-1',
            brandId: 'brand-1',
            name: 'SME Fast Review',
            targetSegment: 'SME',
            active: true,
            stages: [
              {
                stepOrder: 1,
                stageName: 'Brand Lead',
                requiredRole: 'MARKETING_MANAGER',
                mandatory: true,
              },
            ],
            createdBy: 'usr-1',
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          },
        ])
    ),
    http.get(
      `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/creative-items/ci-1/approval-history`,
      () =>
        okEnvelope({
          creativeItemId: 'ci-1',
          approvalInstances: [
            {
              instance: {
                id: 'inst-1',
                organizationId: 'org-1',
                workspaceId: 'ws-1',
                brandId: 'brand-1',
                creativeItemId: 'ci-1',
                revisionNo: 1,
                workflowTemplateId: 'wf-1',
                status: 'IN_PROGRESS',
                currentStepOrder: 1,
                lockVersion: 0,
                submittedBy: 'usr-1',
                submittedAt: '2026-12-01T00:00:00Z',
                completedAt: null,
                createdAt: '2026-12-01T00:00:00Z',
                updatedAt: '2026-12-01T00:00:00Z',
              },
              steps: [
                {
                  id: 'step-1',
                  organizationId: 'org-1',
                  approvalInstanceId: 'inst-1',
                  stepOrder: 1,
                  stageName: 'Brand Lead',
                  requiredRole: 'MARKETING_MANAGER',
                  mandatory: true,
                  status: 'PENDING',
                  decidedBy: null,
                  decidedAt: null,
                  comment: null,
                  lockVersion: 3,
                  createdAt: '2026-12-01T00:00:00Z',
                  updatedAt: '2026-12-01T00:00:00Z',
                },
              ],
            },
          ],
          revisionRequests: [],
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
              name: 'Tet Campaign',
              status: 'ACTIVE',
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
            {
              id: 'camp-2',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              name: 'Summer Launch',
              status: 'ACTIVE',
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
          ],
          page: 0,
          size: 20,
          totalElements: 2,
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

describe('Wave 3A — Approval Inbox, QC, Diff, Rights & Feedback', () => {
  beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
  afterEach(() => {
    server.resetHandlers();
    vi.clearAllMocks();
    useAuthStore.getState().clearAuth();
    useTenantStore.getState().resetTenant();
    useStudioItemsStore.getState().clearCampaign('camp-1');
    useUiStore.getState().setAdvancedMode(false);
  });
  afterAll(() => server.close());

  it('approves a pending step with expectedLockVersion and marks READY_TO_PUBLISH', async () => {
    seedContext();
    const user = userEvent.setup();
    let capturedLockVersion: number | null | undefined;

    server.use(
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/approvals/step-1/approve`,
        async ({ request }) => {
          const body = (await request.json()) as { expectedLockVersion?: number | null };
          capturedLockVersion = body.expectedLockVersion;
          return okEnvelope({
            instance: {
              id: 'inst-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              creativeItemId: 'ci-1',
              revisionNo: 1,
              workflowTemplateId: 'wf-1',
              status: 'APPROVED',
              currentStepOrder: 1,
              lockVersion: 1,
              submittedBy: 'usr-1',
              submittedAt: '2026-12-01T00:00:00Z',
              completedAt: '2026-12-01T01:00:00Z',
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T01:00:00Z',
            },
            steps: [],
          });
        }
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/creative-items/ci-1/mark-ready-to-publish`,
        () =>
          okEnvelope({
            id: 'ci-1',
            organizationId: 'org-1',
            workspaceId: 'ws-1',
            brandId: 'brand-1',
            campaignId: 'camp-1',
            conceptId: null,
            channel: 'FACEBOOK',
            formatType: 'SOCIAL_POST',
            aspectRatio: '1:1',
            status: 'READY_TO_PUBLISH',
            currentRevisionNo: 1,
            readyToPublishRevisionNo: 1,
            costMicroUsd: 0,
            lockVersion: 1,
            createdBy: 'usr-1',
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T01:00:00Z',
          })
      )
    );

    renderWithProviders(<ApprovalsWorkspace />);

    await waitFor(() => expect(screen.getByText('SME Fast Review')).toBeInTheDocument());
    await waitFor(() => expect(screen.getByText('Brand Lead')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Approve' }));
    await waitFor(() => expect(capturedLockVersion).toBe(3));

    await waitFor(() =>
      expect(screen.getByText('Status updated: Ready to Publish')).toBeInTheDocument()
    );
  });

  it('runs deterministic Creative QC and displays findings', async () => {
    seedContext();
    const user = userEvent.setup();

    server.use(
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/channel-specs`, () =>
        okEnvelope([
          {
            id: 'cs-1',
            organizationId: 'org-1',
            channel: 'FACEBOOK',
            formatType: 'SOCIAL_POST',
            versionNo: 1,
            active: true,
            specJson: { maxCopyLength: 2000 },
            createdBy: 'usr-1',
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          },
        ])
      ),
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/creative-items/ci-1/revisions/2/qc-runs`,
        () => okEnvelope([])
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/creative-items/ci-1/revisions/2/qc-runs`,
        () =>
          okEnvelope(
            {
              run: {
                id: 'qc-1',
                organizationId: 'org-1',
                workspaceId: 'ws-1',
                brandId: 'brand-1',
                creativeItemId: 'ci-1',
                revisionNo: 1,
                executionMode: 'DETERMINISTIC_ONLY',
                status: 'PASSED',
                billingMode: 'FREE_DETERMINISTIC',
                accountingStatus: 'NONE',
                reservedCredits: 0,
                idempotencyKey: 'idem-qc-1',
                evaluatedRuleVersionIds: [],
                channelSpecId: 'cs-1',
                summaryJson: {},
                providerCallCount: 0,
                lockVersion: 0,
                createdBy: 'usr-1',
                createdAt: '2026-12-01T00:00:00Z',
                updatedAt: '2026-12-01T00:00:00Z',
                completedAt: '2026-12-01T00:00:01Z',
              },
              findings: [
                {
                  id: 'fnd-1',
                  organizationId: 'org-1',
                  qcRunId: 'qc-1',
                  checkType: 'VIETNAMESE_COPY',
                  severity: 'INFO',
                  outcome: 'PASS',
                  ruleId: null,
                  ruleVersionId: null,
                  message: 'Vietnamese diacritics NFC check passed',
                  evidenceJson: {},
                  confidence: 1,
                  createdAt: '2026-12-01T00:00:01Z',
                },
              ],
            },
            201
          )
      ),
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/qc-runs/qc-1`,
        () =>
          okEnvelope({
            run: {
              id: 'qc-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              creativeItemId: 'ci-1',
              revisionNo: 1,
              executionMode: 'DETERMINISTIC_ONLY',
              status: 'PASSED',
              billingMode: 'FREE_DETERMINISTIC',
              accountingStatus: 'NONE',
              reservedCredits: 0,
              idempotencyKey: 'idem-qc-1',
              evaluatedRuleVersionIds: [],
              channelSpecId: 'cs-1',
              summaryJson: {},
              providerCallCount: 0,
              lockVersion: 0,
              createdBy: 'usr-1',
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
              completedAt: '2026-12-01T00:00:01Z',
            },
            findings: [
              {
                id: 'fnd-1',
                organizationId: 'org-1',
                qcRunId: 'qc-1',
                checkType: 'VIETNAMESE_COPY',
                severity: 'INFO',
                outcome: 'PASS',
                ruleId: null,
                ruleVersionId: null,
                message: 'Vietnamese diacritics NFC check passed',
                evidenceJson: {},
                confidence: 1,
                createdAt: '2026-12-01T00:00:01Z',
              },
            ],
          })
      )
    );

    renderWithProviders(<ApprovalsWorkspace />);
    await waitFor(() => expect(screen.getByText('SME Fast Review')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Quality Check' }));
    await user.click(screen.getByRole('button', { name: 'Run Quality Check' }));

    await waitFor(() =>
      expect(screen.getByText('Vietnamese diacritics NFC check passed')).toBeInTheDocument()
    );
  });

  it('records Structured Feedback Event on AI Feedback tab', async () => {
    seedContext();
    const user = userEvent.setup();

    let feedbackList = [
      {
        id: 'fb-0',
        organizationId: 'org-1',
        workspaceId: 'ws-1',
        brandId: 'brand-1',
        assetId: null,
        assetVersionNo: null,
        campaignId: null,
        taskId: null,
        creativeItemId: null,
        creativeRevisionNo: null,
        eventType: 'COMMENT',
        actorUserId: 'usr-1',
        reasonTags: ['clarity'],
        reasonText: 'Initial review',
        context: null,
        occurredAt: '2026-12-01T00:00:00Z',
        createdAt: '2026-12-01T00:00:00Z',
      },
    ];

    server.use(
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/feedback-events`, () =>
        okEnvelope({
          content: feedbackList,
          page: 0,
          size: 20,
          totalElements: feedbackList.length,
          totalPages: 1,
          first: true,
          last: true,
        })
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/feedback-events`,
        async ({ request }) => {
          const body = (await request.json()) as { reasonText?: string };
          const created = {
            ...feedbackList[0],
            id: 'fb-1',
            eventType: 'REVISION_REQUEST',
            reasonText: body.reasonText ?? 'Keep tone warm',
          };
          feedbackList = [created, ...feedbackList];
          return okEnvelope(created, 201);
        }
      )
    );

    renderWithProviders(<ApprovalsWorkspace />);
    await waitFor(() => expect(screen.getByText('SME Fast Review')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'AI Feedback' }));
    await user.type(
      screen.getByPlaceholderText('Explain what worked or what AI should avoid...'),
      'Keep tone warm and natural'
    );
    await user.click(screen.getByRole('button', { name: 'Save Feedback' }));
    await waitFor(() => expect(screen.getByText('Keep tone warm and natural')).toBeInTheDocument());
  });

  it('displays humanized workflow labels and deletes a workflow template after confirmation', async () => {
    seedContext();
    const user = userEvent.setup();
    let templates = [
      {
        id: 'wf-1',
        organizationId: 'org-1',
        brandId: 'brand-1',
        name: 'SME Fast Review',
        targetSegment: 'SME',
        active: true,
        stages: [
          {
            stepOrder: 1,
            stageName: 'Brand Lead',
            requiredRole: 'MARKETING_MANAGER',
            mandatory: true,
          },
        ],
        createdBy: 'usr-1',
        createdAt: '2026-12-01T00:00:00Z',
        updatedAt: '2026-12-01T00:00:00Z',
      },
    ];
    let deletedCalled = false;

    server.use(
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/approval-workflows`,
        () => okEnvelope(templates)
      ),
      http.delete(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/approval-workflows/wf-1`,
        () => {
          deletedCalled = true;
          templates = [];
          return okEnvelope(null);
        }
      )
    );

    renderWithProviders(<ApprovalsWorkspace />);
    await waitFor(() => expect(screen.getByText('SME Fast Review')).toBeInTheDocument());
    expect(screen.getByText('Small Shop (SME)')).toBeInTheDocument();
    expect(screen.getByText('#1 Brand Lead · Marketing Manager')).toBeInTheDocument();
    expect(screen.queryByText(/MARKETING_MANAGER/)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await user.click(screen.getByRole('button', { name: 'Confirm delete' }));

    await waitFor(() => expect(deletedCalled).toBe(true));
    await waitFor(() => expect(screen.queryByText('SME Fast Review')).not.toBeInTheDocument());
  });

  it('never shows Compare Versions, Media Rights, or Confirm Ready to Publish even when advancedMode is true and submits currentRevisionNo', async () => {
    useUiStore.getState().setAdvancedMode(true);
    seedContext();
    const user = userEvent.setup();
    let submittedRevisionNo: number | undefined;

    server.use(
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/creative-items/ci-1/submit-for-approval`,
        async ({ request }) => {
          const body = (await request.json()) as { revisionNo?: number };
          submittedRevisionNo = body.revisionNo;
          return okEnvelope({ instance: { id: 'inst-2', status: 'IN_PROGRESS', revisionNo: 2 }, steps: [] }, 201);
        }
      )
    );

    renderWithProviders(<ApprovalsWorkspace />);
    await waitFor(() => expect(screen.getByText('SME Fast Review')).toBeInTheDocument());

    expect(screen.getByRole('button', { name: 'Review Queue' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Quality Check' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'AI Feedback' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Compare Versions' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Media Rights' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Confirm Ready to Publish' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Submit for Review' }));
    await waitFor(() => expect(submittedRevisionNo).toBe(2));
  });

  it('filters posts by campaign and status bucket', async () => {
    seedContext();
    const user = userEvent.setup();

    useStudioItemsStore.getState().upsertItems('camp-2', [
      {
        id: 'ci-2',
        organizationId: 'org-1',
        workspaceId: 'ws-1',
        brandId: 'brand-1',
        campaignId: 'camp-2',
        conceptId: null,
        templateId: null,
        batchRunId: null,
        parentItemId: null,
        parentRevisionNo: null,
        variationType: null,
        studioType: 'CONTENT',
        channel: 'TIKTOK',
        formatType: 'SOCIAL_POST',
        aspectRatio: '9:16',
        status: 'IN_REVIEW',
        currentRevisionNo: 1,
        approvedRevisionNo: null,
        idempotencyKey: null,
        lockVersion: 0,
        createdBy: 'usr-1',
        createdAt: '2026-12-01T00:00:00Z',
        updatedAt: '2026-12-01T00:00:00Z',
      },
    ]);

    server.use(
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/creative-items/ci-2/approval-history`,
        () => okEnvelope({ creativeItemId: 'ci-2', approvalInstances: [], revisionRequests: [] })
      ),
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/creative-items/ci-2/revisions`,
        () => okEnvelope([])
      )
    );

    renderWithProviders(<ApprovalsWorkspace />);
    await waitFor(() => expect(screen.getByText('SME Fast Review')).toBeInTheDocument());

    const campaignSelect = screen.getByRole('combobox', { name: 'Filter by campaign' });
    await user.selectOptions(campaignSelect, 'camp-2');

    const postSelect = screen.getByRole('combobox', { name: 'Choose from Studio' });
    expect(postSelect).toHaveValue('ci-2');
    expect(screen.getByRole('button', { name: 'In Review (1)' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Not Submitted (0)' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Not Submitted (0)' }));
    expect(screen.getByText('No posts match the current filter.')).toBeInTheDocument();

    useStudioItemsStore.getState().clearCampaign('camp-2');
  });
});
