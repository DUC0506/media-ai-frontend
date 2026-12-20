import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { envConfig } from '@/config/env.config';
import { renderWithProviders } from '@/test/test-utils';
import { ResearchTabView } from '../components/research-tab-view';

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: 'bypass' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const scope = { orgId: 'org-1', workspaceId: 'ws-1', brandId: 'brand-1' };
const campaignId = 'camp-1';
const base = `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/campaigns/camp-1`;

function wrap(result: unknown) {
  return HttpResponse.json({
    success: true,
    code: 200,
    errorCode: null,
    message: 'OK',
    traceId: null,
    timestamp: new Date().toISOString(),
    result,
  });
}

describe('ResearchTabView', () => {
  it('renders available & MVP2-deferred sources, partial status, and creates context snapshot', async () => {
    const user = userEvent.setup();
    const onReady = vi.fn();

    server.use(
      http.get(`${base}/research`, () =>
        wrap({
          session: {
            id: 'sess-1',
            organizationId: 'org-1',
            workspaceId: 'ws-1',
            brandId: 'brand-1',
            campaignId: 'camp-1',
            mode: 'EXPLORE',
            status: 'PARTIALLY_COMPLETED',
            activePlanVersion: 1,
            sourceStatus: {},
            collectionJobId: 'job-1',
            synthesisJobId: null,
            createdAt: '2026-12-11T00:00:00Z',
            updatedAt: '2026-12-11T00:00:00Z',
          },
          activePlan: null,
          availableSources: [
            {
              sourceCode: 'PHASE6_CUSTOMER_VOICE',
              category: 'CUSTOMER_VOICE',
              displayName: 'Customer Voice (Phase 6)',
              accessMode: 'INTERNAL_FIRST_PARTY',
              available: true,
              permitted: true,
              unavailableReason: null,
              freshnessPolicyNote: null,
              usageRestrictionNote: null,
            },
            {
              sourceCode: 'GOOGLE_TRENDS',
              category: 'MARKET_INTELLIGENCE',
              displayName: 'Google Trends',
              accessMode: 'PUBLIC_WEB_REFERENCE',
              available: false,
              permitted: false,
              unavailableReason: 'Deferred to MVP 2',
              freshnessPolicyNote: null,
              usageRestrictionNote: null,
            },
          ],
          evidenceCount: 1,
          insightCount: 1,
          selections: [
            {
              id: 'sel-1',
              researchSessionId: 'sess-1',
              itemType: 'EVIDENCE',
              itemId: 'ev-1',
              selectionStatus: 'PINNED',
              selectionReason: null,
              selectedBy: 'usr-1',
              selectedAt: '2026-12-11T00:00:00Z',
            },
          ],
        })
      ),
      http.get(`${base}/research/evidence`, () =>
        wrap({
          content: [
            {
              id: 'ev-1',
              researchSessionId: 'sess-1',
              sourceCategory: 'CUSTOMER_VOICE',
              providerCode: 'PHASE6_VOC',
              accessMode: 'INTERNAL_FIRST_PARTY',
              sourceReference: 'voc_insights:1',
              sourceUrl: null,
              sourceTitle: 'Meaningful couple gifts',
              evidenceType: 'CUSTOMER_INSIGHT',
              contentSummary: 'Customers ask for personalized Valentine gifts.',
              rawMetadata: {},
              observedAt: '2026-12-10T00:00:00Z',
              collectedAt: '2026-12-11T00:00:00Z',
              validUntil: null,
              market: 'VN',
              language: 'vi',
              reliabilityStatus: 'VERIFIED_INTERNAL',
              confidenceScore: 0.88,
              untrustedData: true,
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
      http.get(`${base}/research/insights`, () =>
        wrap({
          content: [
            {
              id: 'ins-1',
              researchSessionId: 'sess-1',
              insightType: 'CUSTOMER_NEED',
              origin: 'OBSERVED_FACT',
              title: 'Gift personalization demand',
              description: 'Strong demand for custom couple T-shirts.',
              businessRelevance: 'High',
              creativeRelevance: 'Hook',
              confidenceLevel: 0.85,
              evidenceIds: ['ev-1'],
              generatedBy: 'PHASE6_VOC',
              createdAt: '2026-12-11T00:00:00Z',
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
      http.post(`${base}/creative-context/preview`, () =>
        wrap({
          nextContextVersion: 1,
          campaignBriefId: 'brief-1',
          campaignBriefVersion: 1,
          brandBrainVersionId: 'bb-1',
          activeGovernanceRuleCount: 2,
          memoryItemIds: [],
          selectedEvidence: [],
          selectedInsights: [],
          excludedItemIds: [],
          warnings: [],
          contextPayload: {},
          contextHash: 'abc',
        })
      ),
      http.post(`${base}/creative-context`, () =>
        wrap({
          id: 'ctx-1',
          campaignId: 'camp-1',
          researchSessionId: 'sess-1',
          contextVersion: 1,
          campaignBriefId: 'brief-1',
          campaignBriefVersion: 1,
          brandBrainVersionId: 'bb-1',
          activeGovernanceRuleCount: 2,
          selectedEvidenceIds: ['ev-1'],
          selectedInsightIds: [],
          excludedItemIds: [],
          warnings: [],
          contextHash: 'abc',
          createdAt: '2026-12-11T00:00:00Z',
        })
      )
    );

    renderWithProviders(
      <ResearchTabView
        scope={scope}
        campaignId={campaignId}
        currentBrief={{
          id: 'brief-1',
          organizationId: 'org-1',
          workspaceId: 'ws-1',
          brandId: 'brand-1',
          campaignId: 'camp-1',
          objective: 'Valentine couple gifts',
          focusProductIds: [],
          audience: {},
          channels: ['TIKTOK'],
          keyMessages: [],
          constraints: {},
          budgetNotes: null,
          timelineStart: null,
          timelineEnd: null,
          versionNo: 1,
          createdBy: 'usr-1',
          createdAt: '2026-12-11T00:00:00Z',
        }}
        locale="en"
        onContextReadyForStrategy={onReady}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Meaningful couple gifts')).toBeInTheDocument();
    });

    expect(screen.getByText(/Google Trends \(MVP 2 Deferred\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Some sources were skipped or failed/i)).toBeInTheDocument();
    expect(screen.getByText('Gift personalization demand')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Review Creative Context & Continue/i }));

    await waitFor(() => {
      expect(screen.getByText(/2 Mandatory Governance Rules/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Build Snapshot & Continue to Strategy/i }));

    await waitFor(() => {
      expect(onReady).toHaveBeenCalledWith('ctx-1', 1);
    });
  });

  it('renders FAILED banner, sourceStatus badges, Exclude control, and HTTPS validation', async () => {
    const user = userEvent.setup();
    let capturedSelectionBody: unknown = null;
    server.use(
      http.get(`${base}/research`, () =>
        wrap({
          session: {
            id: 'sess-fail',
            organizationId: 'org-1',
            workspaceId: 'ws-1',
            brandId: 'brand-1',
            campaignId: 'camp-1',
            mode: 'EXPLORE',
            status: 'FAILED',
            activePlanVersion: 1,
            sourceStatus: {
              CUSTOMER_VOICE: { status: 'FAILED', reason: 'DB timeout' },
            },
            collectionJobId: 'job-fail',
            synthesisJobId: null,
            createdBy: 'usr-1',
            createdAt: '2026-12-11T00:00:00Z',
            updatedAt: '2026-12-11T00:00:00Z',
          },
          activePlan: null,
          availableSources: [],
          evidenceCount: 1,
          insightCount: 0,
          selections: [],
        })
      ),
      http.get(`${base}/research/evidence`, () =>
        wrap({
          content: [
            {
              id: 'ev-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              campaignId: 'camp-1',
              researchSessionId: 'sess-fail',
              sourceCategory: 'CUSTOMER_VOICE',
              providerCode: 'PHASE6_VOC',
              accessMode: 'INTERNAL_FIRST_PARTY',
              sourceReference: 'voc:1',
              sourceUrl: null,
              sourceTitle: 'Meaningful couple gifts',
              evidenceType: 'CUSTOMER_INSIGHT',
              contentSummary: 'Couples value personalized engraving.',
              rawMetadata: {},
              observedAt: '2026-12-10T00:00:00Z',
              collectedAt: '2026-12-11T00:00:00Z',
              publishedAt: null,
              validUntil: null,
              market: 'VN',
              language: 'vi',
              reliabilityStatus: 'VERIFIED_INTERNAL',
              confidenceScore: 0.9,
              usagePermission: 'INTERNAL_ANALYSIS_ONLY',
              untrustedData: true,
            },
          ],
          page: 0,
          size: 50,
          totalElements: 1,
          totalPages: 1,
        })
      ),
      http.get(`${base}/research/insights`, () =>
        wrap({ content: [], page: 0, size: 50, totalElements: 0, totalPages: 0 })
      ),
      http.put(`${base}/research/selection`, async ({ request }) => {
        capturedSelectionBody = await request.json();
        return wrap([]);
      })
    );

    renderWithProviders(
      <ResearchTabView
        scope={scope}
        campaignId={campaignId}
        currentBrief={{
          id: 'brief-1',
          organizationId: 'org-1',
          workspaceId: 'ws-1',
          brandId: 'brand-1',
          campaignId: 'camp-1',
          objective: 'Valentine couple gifts',
          focusProductIds: [],
          audience: {},
          channels: ['TIKTOK'],
          keyMessages: [],
          constraints: {},
          budgetNotes: null,
          timelineStart: null,
          timelineEnd: null,
          versionNo: 1,
          createdBy: 'usr-1',
          createdAt: '2026-12-11T00:00:00Z',
        }}
        locale="en"
        onContextReadyForStrategy={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Research collection failed across all permitted sources/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/CUSTOMER_VOICE: FAILED/i)).toBeInTheDocument();

    // Explicit Exclude action
    await user.click(screen.getByRole('button', { name: /^Exclude$/i }));
    await waitFor(() => {
      expect(capturedSelectionBody).toEqual({
        items: [{ itemType: 'EVIDENCE', itemId: 'ev-1', selectionStatus: 'EXCLUDED' }],
      });
    });

    // Manual reference HTTPS validation rejects http://
    await user.click(screen.getByRole('button', { name: /Add Manual Reference/i }));
    await user.type(screen.getByPlaceholderText(/Valentine unboxing reel reference/i), 'Competitor reel');
    const textareas = document.querySelectorAll('textarea');
    await user.type(textareas[textareas.length - 1], 'Summary note');
    await user.type(screen.getByPlaceholderText('https://...'), 'http://insecure.example.com');
    await user.click(screen.getByRole('button', { name: /^Save Reference$/i }));

    await waitFor(() => {
      expect(screen.getByText(/Source URL must use HTTPS/i)).toBeInTheDocument();
    });
  });

  it('plans Chinese queries, discovers Douyin/RedNote candidates, and opens cost-gated deep research dialog', async () => {
    const user = userEvent.setup();
    const miBase = `${base}/research/market-intel`;
    let candidatesState: Array<Record<string, unknown>> = [];

    server.use(
      http.get(`${base}/research`, () =>
        wrap({
          session: null,
          activePlan: null,
          availableSources: [],
          evidenceCount: 0,
          insightCount: 0,
          selections: [],
        })
      ),
      http.get(`${base}/research/evidence`, () => wrap({ content: [], page: 0, size: 50, totalElements: 0, totalPages: 0 })),
      http.get(`${base}/research/insights`, () => wrap({ content: [], page: 0, size: 50, totalElements: 0, totalPages: 0 })),
      http.get(`${base}/creative-context`, () => wrap([])),
      http.get(`${miBase}/budget`, () =>
        wrap({
          periodKey: '2026-12',
          currency: 'USD',
          globalCapMicroUsd: 10000000,
          globalReservedMicroUsd: 0,
          globalSpentMicroUsd: 10000,
          globalAvailableMicroUsd: 9990000,
          globalAlertThresholdReached: false,
          orgCapMicroUsd: 10000000,
          orgAvailableMicroUsd: 9990000,
        })
      ),
      http.get(`${miBase}/candidates`, () => wrap(candidatesState)),
      http.get(`${miBase}/playbooks`, () => wrap([])),
      http.post(`${miBase}/query-plan`, () =>
        wrap([
          {
            id: 'q-1',
            platform: 'DOUYIN',
            originalVietnameseObjective: 'Skincare da dầu',
            chineseQuery: '油皮 护肤 营销 测评',
            vietnameseExplanation: 'Tìm video xu hướng trên Douyin',
            aiGenerated: false,
            userApproved: false,
            status: 'PLANNED',
          },
        ])
      ),
      http.put(`${miBase}/query-plan/approve`, () => wrap([])),
      http.post(`${miBase}/discover`, () => {
        candidatesState = [
          {
            id: 'cand-1',
            platform: 'DOUYIN',
            providerCode: 'FAKE_PROVIDER',
            externalContentId: 'dy_1',
            canonicalUrl: 'https://www.douyin.com/video/1',
            title: '油皮护肤3步法',
            contentExcerpt: '3s oil-control hook',
            authorHandle: '@lab',
            metrics: { likeCount: 1200 },
            relevanceScore: 0.85,
            relevanceExplanation: 'Khớp từ khóa',
            status: 'DISCOVERED',
            evidenceId: null,
          },
        ];
        return wrap({
          researchSessionId: 'sess-1',
          newCandidates: candidatesState,
          platformStatuses: { DOUYIN: { status: 'SUCCEEDED' } },
          totalDiscovered: 1,
          newlySaved: 1,
        });
      }),
      http.put(`${miBase}/candidates/cand-1/status`, () => {
        candidatesState = [{ ...candidatesState[0], status: 'SELECTED' }];
        return wrap(candidatesState[0]);
      }),
      http.post(`${miBase}/deep-research/estimate`, () =>
        wrap({
          researchSessionId: 'sess-1',
          providerCode: 'FAKE_PROVIDER',
          estimateVersion: 1,
          selectionHash: 'hash-1',
          candidateIds: ['cand-1'],
          plannedEndpoints: ['douyin.detail'],
          cachedItemCount: 0,
          billableCallCount: 1,
          estimatedProviderMicroUsd: 1000,
          estimatedAiMicroUsd: 0,
          globalAvailableMicroUsd: 9990000,
          orgAvailableMicroUsd: 9990000,
          withinBudget: true,
        })
      )
    );

    renderWithProviders(
      <ResearchTabView
        scope={scope}
        campaignId={campaignId}
        currentBrief={undefined}
        locale="en"
        onContextReadyForStrategy={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/Market Intelligence \(Douyin & RedNote\)/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /1\. Plan Chinese Queries/i }));
    await waitFor(() => {
      expect(screen.getByText(/2\. Approve & Discover Candidates/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /2\. Approve & Discover Candidates/i }));
    await waitFor(() => {
      expect(screen.getByText('油皮护肤3步法')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /^Select$/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /3\. Estimate Deep Research \(1\)/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /3\. Estimate Deep Research \(1\)/i }));
    await waitFor(() => {
      expect(screen.getByText(/Confirm Deep Research Cost/i)).toBeInTheDocument();
    });
  });
});
