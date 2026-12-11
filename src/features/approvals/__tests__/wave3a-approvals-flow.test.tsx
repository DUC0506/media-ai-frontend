import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { envConfig } from '@/config/env.config';
import { useAuthStore } from '@/stores/auth.store';
import { useStudioItemsStore } from '@/stores/studio-items.store';
import { useTenantStore } from '@/stores/tenant.store';
import { renderWithProviders } from '@/test/test-utils';
import type { AssetRightsClearance } from '../types/approval.types';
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

    await user.click(screen.getByRole('button', { name: 'Confirm Ready to Publish' }));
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
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/creative-items/ci-1/revisions/1/qc-runs`,
        () => okEnvelope([])
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/creative-items/ci-1/revisions/1/qc-runs`,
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

  it('compares revisions side-by-side and submits request-changes', async () => {
    seedContext();
    const user = userEvent.setup();

    server.use(
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/creative-items/ci-1/revisions/compare`,
        () =>
          okEnvelope({
            creativeItemId: 'ci-1',
            fromRevisionNo: 1,
            toRevisionNo: 2,
            toParentRevisionNo: 1,
            toChangeSummary: 'Updated headline for Tet',
            textPayloadChanges: {
              headline: { before: 'Old Headline', after: 'New Tet Headline' },
            },
            assetChanged: false,
            fromAssetId: null,
            toAssetId: null,
            fromAssetVersionNo: null,
            toAssetVersionNo: null,
            overlayChanged: false,
            fromOverlaySpec: null,
            toOverlaySpec: null,
          })
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/creative-items/ci-1/revisions/1/request-changes`,
        () =>
          okEnvelope(
            {
              id: 'req-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              creativeItemId: 'ci-1',
              revisionNo: 1,
              status: 'OPEN',
              reason: 'Soften CTA tone',
              requestedChangesJson: {},
              requestedBy: 'usr-1',
              addressedByRevisionNo: null,
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
            201
          )
      )
    );

    renderWithProviders(<ApprovalsWorkspace />);
    await waitFor(() => expect(screen.getByText('SME Fast Review')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Compare Versions' }));
    await user.click(screen.getByRole('button', { name: 'Compare' }));
    await waitFor(() => expect(screen.getByText('New Tet Headline')).toBeInTheDocument());

    await user.type(
      screen.getByPlaceholderText('Describe what needs to be adjusted...'),
      'Soften CTA tone'
    );
    await user.click(screen.getByRole('button', { name: 'Send Edit Request' }));
    await waitFor(() =>
      expect(screen.getByText('Edit request saved.')).toBeInTheDocument()
    );
  });

  it('records Asset Rights Clearance and Structured Feedback Event', async () => {
    seedContext();
    const user = userEvent.setup();

    let clearances: AssetRightsClearance[] = [
      {
        id: 'clr-0',
        organizationId: 'org-1',
        assetId: 'ast-1',
        assetVersionNo: 1,
        intendedUsage: 'PAID_ADS',
        decisionSeq: 1,
        current: true,
        status: 'PENDING',
        permittedChannels: [],
        validFrom: null,
        validUntil: null,
        evidenceNotes: null,
        decidedBy: 'usr-1',
        decidedAt: '2026-12-01T00:00:00Z',
        supersededAt: null,
        lockVersion: 0,
        createdAt: '2026-12-01T00:00:00Z',
        updatedAt: '2026-12-01T00:00:00Z',
      },
    ];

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
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/assets`, () =>
        okEnvelope({
          content: [
            {
              id: 'ast-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              folderId: null,
              title: 'Hero Serum Photo',
              assetType: 'IMAGE',
              status: 'ACTIVE',
              sourceType: 'UPLOADED',
              provenance: null,
              rights: null,
              tags: [],
              metadata: null,
              currentVersionNo: 1,
              createdBy: 'usr-1',
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
          ],
          page: 0,
          size: 50,
          totalElements: 1,
          totalPages: 1,
          first: true,
          last: true,
        })
      ),
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/assets/ast-1/versions/1/rights-clearances`,
        () => okEnvelope(clearances)
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/assets/ast-1/versions/1/rights-clearances`,
        () => {
          const cleared = {
            ...clearances[0],
            id: 'clr-1',
            decisionSeq: 2,
            status: 'CLEARED',
            permittedChannels: ['FACEBOOK', 'TIKTOK'],
            evidenceNotes: 'Model release #VN-2026',
          };
          clearances = [cleared];
          return okEnvelope(cleared, 201);
        }
      ),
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

    await user.click(screen.getByRole('button', { name: 'Media Rights' }));
    await waitFor(() => expect(screen.getByText('Hero Serum Photo (v1)')).toBeInTheDocument());
    await user.type(
      screen.getByPlaceholderText('License notes / contract reference...'),
      'Model release #VN-2026'
    );
    await user.click(screen.getByRole('button', { name: 'Save Rights Record' }));
    await waitFor(() => expect(screen.getByText('Model release #VN-2026')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'AI Feedback' }));
    await user.type(
      screen.getByPlaceholderText('Explain what worked or what AI should avoid...'),
      'Keep tone warm and natural'
    );
    await user.click(screen.getByRole('button', { name: 'Save Feedback' }));
    await waitFor(() => expect(screen.getByText('Keep tone warm and natural')).toBeInTheDocument());
  });
});
