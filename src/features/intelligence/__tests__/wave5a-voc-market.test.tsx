import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { envConfig } from '@/config/env.config';
import { useAuthStore } from '@/stores/auth.store';
import { useTenantStore } from '@/stores/tenant.store';
import { renderWithProviders } from '@/test/test-utils';
import { MarketWorkspace } from '../market/components/market-workspace';
import { VocWorkspace } from '../voc/components/voc-workspace';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/intelligence/voc',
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
  useAuthStore.getState().setAuth('jwt-wave5a', {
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
            segment: 'MID_MARKET',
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

describe('Wave 5A — VoC & Market Intelligence', () => {
  beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
  afterEach(() => {
    server.resetHandlers();
    vi.clearAllMocks();
    useAuthStore.getState().clearAuth();
    useTenantStore.getState().resetTenant();
  });
  afterAll(() => server.close());

  it('ingests VoC feedback batch, runs analysis, and renders topic cluster', async () => {
    seedContext();
    const user = userEvent.setup();
    let batches: Array<Record<string, unknown>> = [];
    let clusters: Array<Record<string, unknown>> = [];

    server.use(
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/voc/batches`,
        () =>
          okEnvelope({
            content: batches,
            page: 0,
            size: 20,
            totalElements: batches.length,
            totalPages: 1,
            first: true,
            last: true,
          })
      ),
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/voc/clusters`,
        () =>
          okEnvelope({
            content: clusters,
            page: 0,
            size: 20,
            totalElements: clusters.length,
            totalPages: 1,
            first: true,
            last: true,
          })
      ),
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/voc/insights`,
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
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/voc/opportunities`,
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
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/voc/feedback`,
        () => {
          const created = {
            id: 'bat-1',
            organizationId: 'org-1',
            workspaceId: 'ws-1',
            brandId: 'brand-1',
            sourceType: 'PRODUCT_REVIEW',
            status: 'COMPLETED',
            totalRows: 1,
            ingestedRows: 1,
            deduplicatedRows: 0,
            quarantinedRows: 0,
            failedRows: 0,
          };
          batches = [created];
          return okEnvelope(created, 201);
        }
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/voc/analysis-runs`,
        () => {
          clusters = [
            {
              id: 'cl-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              analysisRunId: 'run-1',
              clusterKey: 'gentle-texture',
              clusterLabel: 'Fast Absorption & Gentle Texture',
              clusterType: 'PRAISE',
              itemCount: 14,
              avgSentimentScore: 0.86,
              cohesionScore: 0.91,
              sentimentDistributionJson: { positive: 14 },
              representativeQuotesJson: ['Thấm nhanh không nhờn rít trên da dầu'],
              createdAt: '2026-12-01T00:00:00Z',
              updatedAt: '2026-12-01T00:00:00Z',
            },
          ];
          return okEnvelope({ id: 'run-1', status: 'COMPLETED' }, 201);
        }
      )
    );

    renderWithProviders(<VocWorkspace />);

    await waitFor(() =>
      expect(screen.getByPlaceholderText('Enter customer review or feedback text...')).toBeInTheDocument()
    );
    await user.type(
      screen.getByPlaceholderText('Enter customer review or feedback text...'),
      'Thấm nhanh không nhờn rít trên da dầu'
    );
    await user.click(screen.getByRole('button', { name: 'Ingest Feedback' }));
    await waitFor(() => expect(screen.getByText('1/1 rows')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Run Topic Analysis' }));
    await user.click(screen.getByRole('button', { name: 'Topic Clusters' }));
    await waitFor(() =>
      expect(screen.getByText('Fast Absorption & Gentle Texture')).toBeInTheDocument()
    );
  });

  it('generates VoC opportunities from insight and converts opportunity to brief', async () => {
    seedContext();
    const user = userEvent.setup();

    let opps: Array<Record<string, unknown>> = [];

    server.use(
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/voc/batches`,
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
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/voc/clusters`,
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
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/voc/insights`,
        () =>
          okEnvelope({
            content: [
              {
                id: 'ins-1',
                organizationId: 'org-1',
                workspaceId: 'ws-1',
                brandId: 'brand-1',
                analysisRunId: 'run-1',
                insightType: 'PAIN_POINT',
                title: 'Sensitive skin users fear alcohol fragrance',
                summary: 'Users explicitly look for alcohol-free reassuring claims.',
                relatedResponseCount: 22,
                activeEvidenceCount: 18,
                uniqueRespondentCount: 20,
                prevalenceRate: 0.4,
                redactedExamplesJson: ['Không cồn dùng rất êm'],
                modelConfidence: 0.92,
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
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/voc/opportunities`,
        () =>
          okEnvelope({
            content: opps,
            page: 0,
            size: 20,
            totalElements: opps.length,
            totalPages: 1,
            first: true,
            last: true,
          })
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/voc/insights/ins-1/opportunities`,
        () => {
          opps = [
            {
              id: 'vopp-1',
              organizationId: 'org-1',
              workspaceId: 'ws-1',
              brandId: 'brand-1',
              insightId: 'ins-1',
              opportunityType: 'EDUCATIONAL_ANGLE',
              title: 'Zero-Alcohol Gentle Routine Campaign',
              angleSummary: 'Highlight soothing safety for sensitive skin.',
              recommendedChannelsJson: ['TIKTOK', 'FACEBOOK'],
              hookIdeasJson: ['Da nhạy cảm sợ cồn?'],
              keyMessagesJson: ['Không cồn khô'],
              priorityScore: 9.4,
              brandBrainVersionId: 'bb-1',
              evidenceStale: false,
              status: 'SUGGESTED',
              convertedCampaignId: null,
              convertedBriefId: null,
            },
          ];
          return okEnvelope(opps, 201);
        }
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/voc/opportunities/vopp-1/convert-to-brief`,
        () => {
          opps = [{ ...opps[0], status: 'CONVERTED', convertedCampaignId: 'camp-voc-7' }];
          return okEnvelope(
            {
              opportunity: opps[0],
              campaignId: 'camp-voc-7',
              briefId: 'brief-7',
              deduplicated: false,
            },
            201
          );
        }
      )
    );

    renderWithProviders(<VocWorkspace />);

    await waitFor(() => expect(screen.getByRole('button', { name: 'Insights' })).toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Insights' }));
    await waitFor(() =>
      expect(screen.getByText('Sensitive skin users fear alcohol fragrance')).toBeInTheDocument()
    );
    await user.click(screen.getByRole('button', { name: 'Generate Opportunities' }));

    await user.click(screen.getByRole('button', { name: 'Content Opportunities' }));
    await waitFor(() =>
      expect(screen.getByText('Zero-Alcohol Gentle Routine Campaign')).toBeInTheDocument()
    );
    await user.click(screen.getByRole('button', { name: 'Convert to Brief' }));

    await waitFor(() =>
      expect(screen.getByText('Converted to brief for campaign camp-voc-7.')).toBeInTheDocument()
    );
  });

  it('creates market watchlist, renders trends, and monitors a competitor', async () => {
    seedContext();
    const user = userEvent.setup();

    let watchlists: Array<Record<string, unknown>> = [];
    let competitors: Array<Record<string, unknown>> = [];

    server.use(
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/market/watchlists`,
        () =>
          okEnvelope({
            content: watchlists,
            page: 0,
            size: 20,
            totalElements: watchlists.length,
            totalPages: 1,
            first: true,
            last: true,
          })
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/market/watchlists`,
        async ({ request }) => {
          const body = (await request.json()) as { name: string; industry: string; keywords: string[] };
          const created = {
            id: 'wl-1',
            organizationId: 'org-1',
            workspaceId: 'ws-1',
            brandId: 'brand-1',
            name: body.name,
            industry: body.industry,
            region: 'VN',
            languageCode: 'vi',
            channels: [],
            keywords: body.keywords,
            hashtags: [],
            topics: [],
            status: 'ACTIVE',
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          };
          watchlists = [created];
          return okEnvelope(created, 201);
        }
      ),
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/market/trends`,
        () =>
          okEnvelope({
            content: [
              {
                id: 'tr-1',
                organizationId: 'org-1',
                workspaceId: 'ws-1',
                brandId: 'brand-1',
                watchlistId: 'wl-1',
                title: 'Barrier Repair Serum Surge',
                topicType: 'INGREDIENT',
                industry: 'BEAUTY',
                channel: 'TIKTOK',
                sourceType: 'LOCAL_STUB',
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
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/market/competitors`,
        () =>
          okEnvelope({
            content: competitors,
            page: 0,
            size: 20,
            totalElements: competitors.length,
            totalPages: 1,
            first: true,
            last: true,
          })
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/market/competitors`,
        async ({ request }) => {
          const body = (await request.json()) as { name: string; industry: string };
          const created = {
            id: 'cmp-1',
            organizationId: 'org-1',
            workspaceId: 'ws-1',
            brandId: 'brand-1',
            name: body.name,
            websiteUrl: 'https://competitor.vn',
            industry: body.industry,
            region: 'VN',
            monitoringStatus: 'ACTIVE',
            lastMonitoredAt: null,
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          };
          competitors = [created];
          return okEnvelope(created, 201);
        }
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/market/competitors/cmp-1/monitor`,
        () => okEnvelope({ status: 'MONITORED' })
      ),
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/market/benchmark-consent`, () =>
        okEnvelope({ organizationId: 'org-1', consented: false })
      ),
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/market/benchmarks`,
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
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/market/opportunities`,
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
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/market/reports`,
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
      )
    );

    renderWithProviders(<MarketWorkspace />);

    await waitFor(() => expect(screen.getByText('Barrier Repair Serum Surge')).toBeInTheDocument());
    await user.type(
      screen.getByPlaceholderText('Watchlist name (e.g. Skincare Tet 2026)'),
      'Tet 2026 Beauty'
    );
    await user.click(screen.getByRole('button', { name: 'Create Watchlist' }));
    await waitFor(() => expect(screen.getByText('Tet 2026 Beauty')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Competitors' }));
    await user.type(screen.getByPlaceholderText('Competitor name...'), 'AuraGlow VN');
    await user.click(screen.getByRole('button', { name: 'Add Competitor' }));
    await waitFor(() => expect(screen.getByText('AuraGlow VN')).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Monitor Now' }));
  });

  it('updates benchmark consent, converts market opportunity to brief, and queues market report', async () => {
    seedContext();
    const user = userEvent.setup();
    let consented = false;

    server.use(
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/market/watchlists`,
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
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/market/trends`,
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
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/market/competitors`,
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
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/market/benchmark-consent`, () =>
        okEnvelope({ organizationId: 'org-1', consented })
      ),
      http.put(`${envConfig.apiBaseUrl}/organizations/org-1/market/benchmark-consent`, () => {
        consented = true;
        return okEnvelope({ organizationId: 'org-1', consented: true });
      }),
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/market/benchmarks`,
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
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/market/opportunities`,
        () =>
          okEnvelope({
            content: [
              {
                id: 'mopp-1',
                organizationId: 'org-1',
                workspaceId: 'ws-1',
                brandId: 'brand-1',
                title: 'Tet Skincare Gift Set Trend',
                brandRelevanceScore: 0.91,
                audienceRelevanceScore: 0.88,
                saturationRiskLevel: 'LOW',
                recommendedObjective: 'CONVERSION',
                creativeConcepts: ['Gift box unboxing'],
                recommendedFormatsChannels: ['TIKTOK_SHORT'],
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
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/market/opportunities/mopp-1/convert-to-brief`,
        () =>
          okEnvelope(
            {
              opportunity: {
                id: 'mopp-1',
                title: 'Tet Skincare Gift Set Trend',
                brandRelevanceScore: 0.91,
                audienceRelevanceScore: 0.88,
                saturationRiskLevel: 'LOW',
                recommendedObjective: 'CONVERSION',
                creativeConcepts: [],
                recommendedFormatsChannels: [],
              },
              campaignId: 'camp-mkt-9',
              briefId: 'brief-9',
            },
            201
          )
      ),
      http.get(
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/market/reports`,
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
        `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1/market/reports/generate`,
        () => okEnvelope({ job: { id: 'job-rep-1', status: 'QUEUED' }, deduplicated: false }, 202)
      )
    );

    renderWithProviders(<MarketWorkspace />);

    await waitFor(() => expect(screen.getByRole('button', { name: 'Benchmarks' })).toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Benchmarks' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Grant Consent' })).toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Grant Consent' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Revoke Consent' })).toBeInTheDocument());

    await user.click(screen.getByRole('button', { name: 'Opportunities & Reports' }));
    await waitFor(() => expect(screen.getByText('Tet Skincare Gift Set Trend')).toBeInTheDocument());
    await user.click(screen.getByRole('button', { name: 'Convert to Brief' }));
    await waitFor(() =>
      expect(
        screen.getByText('Converted market opportunity to brief for campaign camp-mkt-9.')
      ).toBeInTheDocument()
    );

    await user.click(screen.getByRole('button', { name: 'Generate Market Report' }));
    await waitFor(() =>
      expect(screen.getByText('Market report generation job queued.')).toBeInTheDocument()
    );
  });
});
