import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { envConfig } from '@/config/env.config';
import { useAuthStore } from '@/stores/auth.store';
import { useTenantStore } from '@/stores/tenant.store';
import { renderWithProviders } from '@/test/test-utils';
import { MemoryWorkspace } from '../memory/components/memory-workspace';
import { PerformanceWorkspace } from '../performance/components/performance-workspace';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/intelligence/performance',
}));

const server = setupServer();
const BRAND_BASE = `${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands/brand-1`;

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
  useAuthStore.getState().setAuth('jwt-wave5b', {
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
    http.get(`${envConfig.apiBaseUrl}/organizations/org-1/workspaces`, () =>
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
    http.get(`${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands`, () =>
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

function registerDefaultPerformanceGets() {
  server.use(
    http.get(`${BRAND_BASE}/performance/sources/health`, () => okEnvelope(emptyPage([]))),
    http.get(`${BRAND_BASE}/performance/metric-definitions`, () => okEnvelope([])),
    http.get(`${BRAND_BASE}/performance/observations`, () => okEnvelope(emptyPage([]))),
    http.get(`${BRAND_BASE}/performance/reconciliations`, () => okEnvelope(emptyPage([]))),
    http.get(`${BRAND_BASE}/performance/signals/reliability`, () => okEnvelope([])),
    http.get(`${BRAND_BASE}/performance/analytics/fatigue`, () => okEnvelope([])),
    http.get(`${BRAND_BASE}/performance/analytics/video-retention`, () => okEnvelope([])),
    http.get(`${BRAND_BASE}/performance/anomalies`, () => okEnvelope(emptyPage([]))),
    http.get(`${BRAND_BASE}/performance/alerts`, () => okEnvelope(emptyPage([]))),
    http.get(`${BRAND_BASE}/performance/experiments`, () => okEnvelope(emptyPage([]))),
    http.get(`${BRAND_BASE}/performance/recommendations`, () => okEnvelope(emptyPage([]))),
    http.get(`${BRAND_BASE}/performance/reports`, () => okEnvelope(emptyPage([])))
  );
}

function registerDefaultMemoryGets() {
  server.use(
    http.get(`${BRAND_BASE}/memory/items`, () => okEnvelope(emptyPage([]))),
    http.get(`${BRAND_BASE}/memory/settings`, () =>
      okEnvelope({
        id: 'mem-set-1',
        memoryEnabled: true,
        contextInjectionEnabled: true,
        crossBrandSharingAllowed: false,
        maxInjectedItems: 8,
        maxInjectedTokens: 450,
        staleReviewDays: 180,
      })
    ),
    http.get(`${BRAND_BASE}/memory/rule-suggestions`, () => okEnvelope(emptyPage([]))),
    http.get(`${BRAND_BASE}/memory/signals`, () => okEnvelope(emptyPage([]))),
    http.get(`${BRAND_BASE}/memory/revision-patterns`, () => okEnvelope(emptyPage([]))),
    http.get(`${BRAND_BASE}/memory/similarity/checks`, () => okEnvelope([])),
    http.get(`${BRAND_BASE}/memory/context/snapshots`, () => okEnvelope(emptyPage([]))),
    http.get(`${BRAND_BASE}/memory/diversity/latest`, () => okEnvelope(null)),
    http.get(`${BRAND_BASE}/memory/assets/reusable`, () => okEnvelope([])),
    http.get(`${BRAND_BASE}/memory/effectiveness/latest`, () => okEnvelope(null)),
    http.get(`${BRAND_BASE}/memory/audit-events`, () => okEnvelope(emptyPage([]))),
    http.get(`${BRAND_BASE}/memory/retention/purge-runs`, () => okEnvelope([]))
  );
}

describe('Wave 5B — Performance Analytics & Creative Memory', () => {
  beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
  afterEach(() => {
    server.resetHandlers();
    vi.clearAllMocks();
    useAuthStore.getState().clearAuth();
    useTenantStore.getState().resetTenant();
  });
  afterAll(() => server.close());

  it('loads sources health, triggers sync with Idempotency-Key, and acknowledges an anomaly', async () => {
    seedContext();
    registerDefaultPerformanceGets();
    const user = userEvent.setup();
    let syncIdempotencyHeader: string | null = null;
    let anomalies = [
      {
        id: 'anom-1',
        anomalyClass: 'CTR_COLLAPSE',
        severity: 'CRITICAL',
        metricCode: 'CTR',
        currencyCode: 'VND',
        resultTier: 'FIRST_PARTY_OBSERVED',
        observedValue: 0.008,
        baselineMedian: 0.025,
        robustZScore: -3.4,
        periodStart: '2026-12-01T00:00:00Z',
        periodEnd: '2026-12-06T00:00:00Z',
        acknowledged: false,
        detectedAt: '2026-12-06T09:00:00Z',
      },
    ];

    server.use(
      http.get(`${BRAND_BASE}/performance/sources/health`, () =>
        okEnvelope(
          emptyPage([
            {
              sourceConfigId: 'src-1',
              connectionId: 'conn-meta-1',
              sourcePlatform: 'META_ADS',
              healthStatus: 'HEALTHY',
              freshnessLagMinutes: 12,
              freshnessSlaMinutes: 60,
            },
          ])
        )
      ),
      http.post(`${BRAND_BASE}/performance/sources/conn-meta-1/sync`, ({ request }) => {
        syncIdempotencyHeader = request.headers.get('Idempotency-Key');
        return okEnvelope(
          {
            jobId: 'job-perf-sync-1',
            status: 'QUEUED',
            deduplicated: false,
          },
          202
        );
      }),
      http.get(`${BRAND_BASE}/performance/anomalies`, () => okEnvelope(emptyPage(anomalies))),
      http.post(`${BRAND_BASE}/performance/anomalies/anom-1/acknowledge`, () => {
        anomalies = anomalies.map((a) => ({ ...a, acknowledged: true }));
        return okEnvelope(anomalies[0]);
      })
    );

    renderWithProviders(<PerformanceWorkspace />);

    expect(await screen.findByText(/conn-meta-1 · lag 12m/)).toBeInTheDocument();
    await user.click(await screen.findByRole('button', { name: 'Sync Now' }));

    await waitFor(() => {
      expect(syncIdempotencyHeader).toBeTruthy();
      expect(screen.getByText(/job-perf-sync-1/)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Fatigue, Anomalies & Alerts' }));
    expect(await screen.findByText('CTR_COLLAPSE (CTR)')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Acknowledge Anomaly' }));
    expect(await screen.findByText('Acknowledged')).toBeInTheDocument();
  });

  it('creates and evaluates an A/B experiment, manages recommendations, and generates a report', async () => {
    seedContext();
    registerDefaultPerformanceGets();
    const user = userEvent.setup();
    let experiments: Array<Record<string, unknown>> = [];
    let recommendations = [
      {
        id: 'rec-1',
        category: 'HOOK_OPTIMIZATION',
        actionLevel: 'RECOMMENDATION',
        autoExecutionAllowed: false,
        status: 'PROPOSED',
        evidenceClassification: 'EXPERIMENT_CONFIRMED',
        title: 'Refresh TikTok hook with tactile texture closeup',
        summary: 'CTR dropped 28% across top ad set over 7 days.',
        createdAt: '2026-12-06T08:00:00Z',
      },
    ];
    let reports: Array<Record<string, unknown>> = [];

    server.use(
      http.get(`${BRAND_BASE}/performance/experiments`, () => okEnvelope(emptyPage(experiments))),
      http.post(`${BRAND_BASE}/performance/experiments`, async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        const created = {
          id: 'exp-1',
          title: body.title,
          hypothesis: body.hypothesis,
          experimentType: body.experimentType,
          status: 'DRAFT',
          primaryMetricCode: body.primaryMetricCode,
          currencyCode: 'VND',
          resultTier: 'FIRST_PARTY_OBSERVED',
          minSampleSizePerVariant: 500,
          attributionMaturationHours: 24,
          autoExecutionAllowed: false,
          createdAt: '2026-12-06T10:00:00Z',
        };
        experiments = [created];
        return okEnvelope(created);
      }),
      http.post(`${BRAND_BASE}/performance/experiments/exp-1/transition`, () => {
        experiments = [{ ...experiments[0], status: 'READY' }];
        return okEnvelope(experiments[0]);
      }),
      http.post(`${BRAND_BASE}/performance/experiments/exp-1/evaluate`, () =>
        okEnvelope({
          id: 'eval-1',
          experimentId: 'exp-1',
          methodUsed: 'TWO_PROPORTION_Z_TEST',
          outcome: 'WINNER_DETECTED',
          alpha: 0.05,
          pValue: 0.014,
          effectSize: 0.24,
          srmDetected: false,
          attributionMature: true,
          warnings: [],
          evaluatedAt: '2026-12-06T11:00:00Z',
        })
      ),
      http.get(`${BRAND_BASE}/performance/recommendations`, () =>
        okEnvelope(emptyPage(recommendations))
      ),
      http.post(`${BRAND_BASE}/performance/recommendations/rec-1/accept`, () => {
        recommendations = [{ ...recommendations[0], status: 'ACCEPTED' }];
        return okEnvelope(recommendations[0]);
      }),
      http.post(`${BRAND_BASE}/performance/recommendations/rec-1/manual-execution`, () => {
        recommendations = [{ ...recommendations[0], status: 'MANUALLY_EXECUTED' }];
        return okEnvelope(recommendations[0]);
      }),
      http.get(`${BRAND_BASE}/performance/reports`, () => okEnvelope(emptyPage(reports))),
      http.post(`${BRAND_BASE}/performance/reports/generate`, async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        const snap = {
          id: 'rep-1',
          reportType: body.reportType,
          title: body.title,
          payload: { summary: 'zero-pii' },
          zeroPiiVerified: true,
          createdAt: '2026-12-06T12:00:00Z',
        };
        reports = [snap];
        return okEnvelope(snap);
      })
    );

    renderWithProviders(<PerformanceWorkspace />);

    await user.click(await screen.findByRole('button', { name: 'A/B Experiments' }));
    await user.type(
      screen.getByPlaceholderText('Experiment title (e.g. Hook A vs Hook B)...'),
      'Tet Hook A vs B'
    );
    await user.type(
      screen.getByPlaceholderText('Enter hypothesis statement...'),
      'Close-up texture hook lifts 3s hold rate by 20%'
    );
    await user.click(screen.getByRole('button', { name: 'Create Experiment' }));

    expect(await screen.findByText('Tet Hook A vs B')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Transition -> READY' }));
    await waitFor(() => {
      expect(screen.getByText('READY')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Evaluate Statistics' }));
    expect(await screen.findByText('WINNER_DETECTED')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Recommendations & Reports' }));
    expect(
      await screen.findByText('Refresh TikTok hook with tactile texture closeup')
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Accept' }));
    await user.click(await screen.findByRole('button', { name: 'Record Manual Execution' }));
    expect(await screen.findByText('MANUALLY_EXECUTED')).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('Report title...'), 'Q4 Zero-PII Performance Digest');
    await user.click(screen.getByRole('button', { name: 'Generate Report' }));
    expect(await screen.findByText('Q4 Zero-PII Performance Digest')).toBeInTheDocument();
  });

  it('creates and confirms a memory candidate, saves settings with crossBrandSharingAllowed=false, and promotes suggestion', async () => {
    seedContext();
    registerDefaultMemoryGets();
    const user = userEvent.setup();
    let items: Array<Record<string, unknown>> = [];
    let settingsPayload: Record<string, unknown> | null = null;
    let suggestions: Array<Record<string, unknown>> = [
      {
        id: 'sug-1',
        suggestionKey: 'avoid-overclaim-spf',
        suggestedRuleName: 'Block absolute SPF efficacy claims',
        suggestedCategory: 'COMPLIANCE',
        suggestedSeverity: 'HIGH',
        evidenceSummary: 'Confirmed across 4 legal edits in Q4 campaigns.',
        evidenceCount: 4,
        provenance: 'AI_INFERRED',
        autoApplyAllowed: false,
        status: 'PROPOSED',
        createdAt: '2026-12-06T09:00:00Z',
      },
    ];

    server.use(
      http.get(`${BRAND_BASE}/memory/items`, () => okEnvelope(emptyPage(items))),
      http.post(`${BRAND_BASE}/memory/items`, async ({ request }) => {
        const body = (await request.json()) as Record<string, unknown>;
        const created = {
          id: 'mem-1',
          organizationId: 'org-1',
          workspaceId: 'ws-1',
          brandId: 'brand-1',
          memoryDomain: body.memoryDomain,
          topicKey: body.topicKey,
          title: body.title,
          memoryText: body.memoryText,
          lifecycleStatus: 'CANDIDATE',
          confidenceLevel: 'MEDIUM',
          stalenessStatus: 'FRESH',
          contextScope: {
            channel: 'tiktok',
            campaignType: '*',
            contentFormat: '*',
            productCategory: '*',
            audienceSegment: '*',
          },
          versionNo: 1,
          isBrandRuleOverride: false,
          legalHold: false,
          createdAt: '2026-12-06T10:00:00Z',
          updatedAt: '2026-12-06T10:00:00Z',
        };
        items = [created];
        return okEnvelope(created, 201);
      }),
      http.post(`${BRAND_BASE}/memory/items/mem-1/confirm`, () => {
        items = [{ ...items[0], lifecycleStatus: 'CONFIRMED', versionNo: 2 }];
        return okEnvelope(items[0]);
      }),
      http.put(`${BRAND_BASE}/memory/settings`, async ({ request }) => {
        settingsPayload = (await request.json()) as Record<string, unknown>;
        return okEnvelope({ id: 'mem-set-1', ...settingsPayload });
      }),
      http.get(`${BRAND_BASE}/memory/rule-suggestions`, () =>
        okEnvelope(emptyPage(suggestions))
      ),
      http.post(`${BRAND_BASE}/memory/rule-suggestions/sug-1/promote`, () => {
        suggestions = [
          {
            ...suggestions[0],
            status: 'PROMOTED_PENDING_APPROVAL',
            promotedRuleId: 'gov-rule-99',
          },
        ];
        return okEnvelope({
          suggestion: suggestions[0],
          governanceRuleId: 'gov-rule-99',
          governanceRuleVersionId: 'gov-ver-1',
          governanceVersionStatus: 'DRAFT',
          governanceProvenance: 'AI_INFERRED',
        });
      })
    );

    renderWithProviders(<MemoryWorkspace />);

    await user.type(await screen.findByPlaceholderText('Topic key (e.g. hook.style)...'), 'hook.texture');
    await user.type(
      screen.getByPlaceholderText('Memory item title...'),
      'Open with serum droplet closeup'
    );
    await user.type(
      screen.getByPlaceholderText('Channel scope (e.g. tiktok, or * for all)...'),
      'tiktok'
    );
    await user.type(
      screen.getByPlaceholderText('Creative directive or learning note...'),
      'Start vertical reels with macro droplet texture within first 1.5 seconds.'
    );
    await user.click(screen.getByRole('button', { name: 'Create Candidate' }));

    expect(await screen.findByText('Open with serum droplet closeup')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(await screen.findByRole('button', { name: 'Deprecate' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Save Settings' }));
    await waitFor(() => {
      expect(settingsPayload).toMatchObject({ crossBrandSharingAllowed: false });
    });

    await user.click(screen.getByRole('button', { name: 'Rule Suggestions & Signals' }));
    expect(await screen.findByText('Block absolute SPF efficacy claims')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Promote to Governance' }));
    expect(
      await screen.findByText(/Created Governance draft rule gov-rule-99 pending approval/)
    ).toBeInTheDocument();
  });

  it('previews closed-loop context, checks similarity, and runs dry-run retention purge', async () => {
    seedContext();
    registerDefaultMemoryGets();
    const user = userEvent.setup();
    let purgeRuns: Array<Record<string, unknown>> = [];

    server.use(
      http.get(`${BRAND_BASE}/memory/effectiveness/latest`, () =>
        okEnvelope({
          id: 'eff-1',
          windowDays: 30,
          cohortSize: 24,
          evidenceLabel: 'PREFERENCE_ONLY',
          firstPassApprovalRate: 0.75,
          avgHumanEdits: 0.4,
          avgAiRegenerations: 0.15,
          rejectionRate: 0.04,
          memoryUtilizationRate: 0.85,
          positiveFeedbackRate: 0.8,
          computedAt: '2026-12-06T09:00:00Z',
        })
      ),
      http.post(`${BRAND_BASE}/memory/context/preview`, () =>
        okEnvelope({
          brandBrainVersionId: 'bbv-1',
          activeGovernanceRuleCount: 3,
          assembledSystemPrompt: 'System',
          assembledUserPrompt: 'User',
          memoryBlock: '[CONFIRMED] Start reels with macro texture closeup.',
          selectedItemIds: ['mem-1'],
          estimatedMemoryTokens: 42,
          truncated: false,
          retrievalOutcome: 'HIT',
          injectionOutcome: 'INJECTED',
          snapshotPersistenceOutcome: 'SKIPPED_PREVIEW',
          creditsConsumed: 0,
        })
      ),
      http.post(`${BRAND_BASE}/memory/similarity/check`, () =>
        okEnvelope({
          check: {
            id: 'sim-1',
            targetType: 'CONTENT_DRAFT',
            similarityStatus: 'DISTINCT',
            maxSimilarityScore: 0.21,
            candidatesEvaluated: 6,
            createdAt: '2026-12-06T10:00:00Z',
          },
          embeddingCacheHit: true,
          aiProviderCalled: false,
          creditsCharged: 0,
        })
      ),
      http.get(`${BRAND_BASE}/memory/retention/purge-runs`, () => okEnvelope(purgeRuns)),
      http.post(`${BRAND_BASE}/memory/retention/purge-runs`, () => {
        const run = {
          id: 'purge-1',
          triggerReason: 'MANUAL_UI_DRY_RUN',
          dryRun: true,
          batchSize: 100,
          currentPhase: 'COMPLETED',
          skippedLegalHoldCount: 2,
          status: 'COMPLETED',
          createdAt: '2026-12-06T11:00:00Z',
        };
        purgeRuns = [run];
        return okEnvelope(run, 202);
      })
    );

    renderWithProviders(<MemoryWorkspace />);

    await user.click(await screen.findByRole('button', { name: 'Context Preview & Similarity' }));
    await user.click(screen.getByRole('button', { name: 'Preview Context' }));
    expect(
      await screen.findByText('[CONFIRMED] Start reels with macro texture closeup.')
    ).toBeInTheDocument();

    await user.type(
      screen.getByPlaceholderText('Paste draft creative copy to check similarity...'),
      'Gentle hydration mist crafted for humid tropical mornings.'
    );
    await user.click(screen.getByRole('button', { name: 'Check Similarity' }));
    expect(await screen.findByText('DISTINCT')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Effectiveness, Audit & Retention' }));
    expect(await screen.findByText('75%')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Trigger Dry-Run Purge' }));
    expect(await screen.findByText('COMPLETED · COMPLETED')).toBeInTheDocument();
  });
});
