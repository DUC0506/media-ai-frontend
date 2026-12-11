'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  BarChart2,
  Eye,
  FileText,
  Radar,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { BrandSelectionGuard } from '@/features/brand-brain/components/provenance-badge';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { ApiError } from '@/lib/api/api-error';
import { notify } from '@/stores/notification.store';
import {
  useBenchmarkConsent,
  useCompetitorAction,
  useComputeBenchmark,
  useConvertMarketToBrief,
  useCreateCompetitor,
  useCreateWatchlist,
  useDetectMarketOpportunities,
  useGenerateMarketReport,
  useMarketBenchmarks,
  useMarketCompetitors,
  useMarketOpportunities,
  useMarketReports,
  useMarketTrends,
  useMarketWatchlists,
  useSyncMarketTrends,
  useUpdateBenchmarkConsent,
} from '../hooks/use-market';
import type { MarketConvertToBriefResult } from '../types/market.types';

function MarketContent({ scope }: { scope: BrandScope }) {
  const t = useTranslations('market');
  const [activeTab, setActiveTab] = React.useState<
    'trends' | 'competitors' | 'benchmarks' | 'opportunities'
  >('trends');

  const [watchlistName, setWatchlistName] = React.useState('');
  const [watchlistIndustry, setWatchlistIndustry] = React.useState('BEAUTY');
  const [keywordsInput, setKeywordsInput] = React.useState('serum, skincare');

  const [compName, setCompName] = React.useState('');
  const [compWebsite, setCompWebsite] = React.useState('');
  const [convertedResult, setConvertedResult] = React.useState<MarketConvertToBriefResult | null>(
    null
  );
  const [reportQueued, setReportQueued] = React.useState(false);

  const watchlistsQuery = useMarketWatchlists(scope);
  const trendsQuery = useMarketTrends(scope);
  const competitorsQuery = useMarketCompetitors(scope);
  const consentQuery = useBenchmarkConsent(scope.orgId);
  const benchmarksQuery = useMarketBenchmarks(scope);
  const oppsQuery = useMarketOpportunities(scope);
  const reportsQuery = useMarketReports(scope);

  const createWatchlist = useCreateWatchlist(scope);
  const syncTrends = useSyncMarketTrends(scope);
  const createCompetitor = useCreateCompetitor(scope);
  const compAction = useCompetitorAction(scope);
  const updateConsent = useUpdateBenchmarkConsent(scope.orgId);
  const computeBenchmark = useComputeBenchmark(scope);
  const detectOpps = useDetectMarketOpportunities(scope);
  const convertOpp = useConvertMarketToBrief(scope);
  const generateReport = useGenerateMarketReport(scope);

  const handleCreateWatchlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!watchlistName.trim()) return;
    try {
      await createWatchlist.mutateAsync({
        name: watchlistName.trim(),
        industry: watchlistIndustry.trim() || 'GENERAL',
        region: 'VN',
        keywords: keywordsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setWatchlistName('');
    } catch (err) {
      notify.error(t('title'), err instanceof ApiError ? err.message : 'Unable to create watchlist');
    }
  };

  const handleCreateCompetitor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!compName.trim()) return;
    try {
      await createCompetitor.mutateAsync({
        name: compName.trim(),
        industry: watchlistIndustry.trim() || 'GENERAL',
        region: 'VN',
        websiteUrl: compWebsite.trim() || undefined,
      });
      setCompName('');
      setCompWebsite('');
    } catch (err) {
      notify.error(t('title'), err instanceof ApiError ? err.message : 'Unable to add competitor');
    }
  };

  const watchlists = watchlistsQuery.data?.content ?? [];
  const trends = trendsQuery.data?.content ?? [];
  const competitors = competitorsQuery.data?.content ?? [];
  const consent = consentQuery.data;
  const benchmarks = benchmarksQuery.data?.content ?? [];
  const opportunities = oppsQuery.data?.content ?? [];
  const reports = reportsQuery.data?.content ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Radar className="h-5 w-5 text-[var(--brand-accent)]" />
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {t('title')}
            </h1>
          </div>
          <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
        </div>

        <Button
          type="button"
          variant="soft"
          size="sm"
          disabled={syncTrends.isPending || watchlists.length === 0}
          onClick={() => syncTrends.mutate()}
        >
          <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
          {t('syncTrendsBtn')}
        </Button>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-2">
        {(['trends', 'competitors', 'benchmarks', 'opportunities'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`rounded-[10px] px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === tab
                ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                : 'text-[var(--text-body)] hover:bg-[var(--bg-elevated)]'
            }`}
          >
            {t(`tabs.${tab}`)}
          </button>
        ))}
      </div>

      {activeTab === 'trends' && (
        <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('watchlists.title')}</CardTitle>
              <CardDescription>{t('watchlists.description')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={(e) => void handleCreateWatchlist(e)} className="space-y-2.5">
                <Input
                  value={watchlistName}
                  onChange={(e) => setWatchlistName(e.target.value)}
                  placeholder={t('watchlists.namePlaceholder')}
                  className="h-9 text-xs"
                  required
                />
                <Input
                  value={watchlistIndustry}
                  onChange={(e) => setWatchlistIndustry(e.target.value)}
                  placeholder={t('watchlists.industryPlaceholder')}
                  className="h-9 text-xs"
                />
                <Input
                  value={keywordsInput}
                  onChange={(e) => setKeywordsInput(e.target.value)}
                  placeholder={t('watchlists.keywordsPlaceholder')}
                  className="h-9 text-xs"
                />
                <Button type="submit" variant="primary" size="sm" disabled={createWatchlist.isPending}>
                  {t('watchlists.createBtn')}
                </Button>
              </form>

              <div className="space-y-2">
                {watchlists.map((w) => (
                  <div
                    key={w.id}
                    className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[var(--text-primary)]">{w.name}</span>
                      <Badge variant="mint">{w.status}</Badge>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                      {w.keywords.join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{t('trendsTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {trends.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">{t('trendsEmpty')}</p>
              ) : (
                trends.map((tr) => (
                  <div
                    key={tr.id}
                    className="flex items-center justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[var(--text-primary)]">{tr.title}</p>
                      <p className="font-mono text-[11px] text-[var(--text-muted)]">
                        {tr.industry} · {tr.topicType}
                      </p>
                    </div>
                    {tr.channel && <Badge variant="outline">{tr.channel}</Badge>}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'competitors' && (
        <div className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <form onSubmit={(e) => void handleCreateCompetitor(e)} className="grid gap-2 sm:grid-cols-3">
                <Input
                  value={compName}
                  onChange={(e) => setCompName(e.target.value)}
                  placeholder={t('competitors.namePlaceholder')}
                  className="h-9 text-xs"
                  required
                />
                <Input
                  value={compWebsite}
                  onChange={(e) => setCompWebsite(e.target.value)}
                  placeholder={t('competitors.websitePlaceholder')}
                  className="h-9 text-xs"
                />
                <Button type="submit" variant="primary" size="sm" disabled={createCompetitor.isPending}>
                  {t('competitors.createBtn')}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-2">
            {competitors.map((comp) => (
              <Card key={comp.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-2 p-4 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-[var(--text-primary)]">
                        {comp.name}
                      </span>
                      <Badge variant={comp.monitoringStatus === 'ACTIVE' ? 'mint' : 'apricot'}>
                        {comp.monitoringStatus}
                      </Badge>
                    </div>
                    {comp.websiteUrl && (
                      <p className="font-mono text-[11px] text-[var(--text-muted)]">
                        {comp.websiteUrl}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-1.5">
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() =>
                        compAction.mutate({ compId: comp.id, action: 'monitor' })
                      }
                    >
                      <Eye className="mr-1 h-3.5 w-3.5" />
                      {t('competitors.monitorBtn')}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        compAction.mutate({
                          compId: comp.id,
                          action: comp.monitoringStatus === 'ACTIVE' ? 'pause' : 'resume',
                        })
                      }
                    >
                      {comp.monitoringStatus === 'ACTIVE'
                        ? t('competitors.pauseBtn')
                        : t('competitors.resumeBtn')}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'benchmarks' && (
        <div className="space-y-4">
          <Card>
            <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
              <div>
                <p className="font-semibold text-sm text-[var(--text-primary)]">
                  {t('benchmarks.consentTitle')}
                </p>
                <p className="text-[var(--text-muted)]">{t('benchmarks.consentDesc')}</p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={consent?.consented ? 'soft' : 'primary'}
                  size="sm"
                  disabled={updateConsent.isPending}
                  onClick={() => updateConsent.mutate(!consent?.consented)}
                >
                  {consent?.consented
                    ? t('benchmarks.revokeConsentBtn')
                    : t('benchmarks.grantConsentBtn')}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={computeBenchmark.isPending}
                  onClick={() => computeBenchmark.mutate({ industry: watchlistIndustry })}
                >
                  <BarChart2 className="mr-1 h-3.5 w-3.5" />
                  {t('benchmarks.computeBtn')}
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-2">
            {benchmarks.map((bm) => (
              <Card key={bm.id}>
                <CardContent className="flex items-center justify-between gap-2 p-4 text-xs">
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">
                      {bm.benchmarkCategory} · {bm.industry}
                    </p>
                    <p className="font-mono text-[11px] text-[var(--text-muted)]">
                      {bm.benchmarkTier} {bm.channel ? `· ${bm.channel}` : ''}
                    </p>
                  </div>
                  <Badge variant="mint">SNAPSHOT</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'opportunities' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="soft"
              size="sm"
              disabled={detectOpps.isPending}
              onClick={() => detectOpps.mutate()}
            >
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              {t('opps.detectBtn')}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={generateReport.isPending}
              onClick={async () => {
                try {
                  await generateReport.mutateAsync({ reportType: 'WEEKLY_MARKET_PULSE' });
                  setReportQueued(true);
                } catch (err) {
                  notify.error(t('title'), err instanceof ApiError ? err.message : 'Unable to generate report');
                }
              }}
            >
              <FileText className="mr-1.5 h-3.5 w-3.5" />
              {t('opps.generateReportBtn')}
            </Button>
          </div>

          {reportQueued && (
            <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-mint)]/40 px-3 py-2 text-xs">
              {t('opps.reportQueuedMsg')}
            </div>
          )}

          {convertedResult && (
            <div className="flex items-center justify-between gap-3 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-mint)]/50 px-4 py-2.5 text-xs">
              <span>{t('opps.convertedMsg', { campaignId: convertedResult.campaignId })}</span>
              <Link
                href={`/campaigns/${convertedResult.campaignId}`}
                className="inline-flex items-center gap-1 font-semibold underline"
              >
                {t('opps.openCampaignLink')}
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          )}

          <div className="space-y-2">
            {opportunities.map((opp) => (
              <Card key={opp.id}>
                <CardContent className="flex flex-col justify-between gap-2 p-4 text-xs sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="mint" className="font-mono">
                        brand {opp.brandRelevanceScore.toFixed(1)}
                      </Badge>
                      <Badge variant="apricot">{opp.saturationRiskLevel}</Badge>
                    </div>
                    <p className="font-semibold text-sm text-[var(--text-primary)]">{opp.title}</p>
                  </div>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    disabled={convertOpp.isPending}
                    onClick={async () => {
                      try {
                        const res = await convertOpp.mutateAsync({
                          oppId: opp.id,
                          newCampaignName: opp.title,
                        });
                        setConvertedResult(res);
                      } catch (err) {
                        notify.error(t('title'), err instanceof ApiError ? err.message : 'Unable to convert opportunity');
                      }
                    }}
                  >
                    <Activity className="mr-1 h-3.5 w-3.5" />
                    {t('opps.convertBtn')}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {reports.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">{t('reportsTitle')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {reports.map((rep) => (
                  <div
                    key={rep.id}
                    className="flex items-center justify-between rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs"
                  >
                    <span className="font-semibold text-[var(--text-primary)]">{rep.title}</span>
                    <Badge variant="outline">{rep.reportType}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

export function MarketWorkspace() {
  const { activeOrgId, activeWorkspaceId, activeBrandId } = useTenantContext();

  return (
    <BrandSelectionGuard orgId={activeOrgId} workspaceId={activeWorkspaceId} brandId={activeBrandId}>
      {(scope) => <MarketContent scope={scope} />}
    </BrandSelectionGuard>
  );
}
