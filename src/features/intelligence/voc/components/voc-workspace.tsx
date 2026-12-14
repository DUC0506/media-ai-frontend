'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Lightbulb, MessageSquareQuote, Sparkles, Upload } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { BrandSelectionGuard } from '@/features/brand-brain/components/provenance-badge';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { humanizeVocSourceType } from '@/lib/i18n/human-labels';
import {
  useConvertVocToBrief,
  useDismissVocOpportunity,
  useGenerateVocOpportunities,
  useIngestVocFeedback,
  useStartVocAnalysis,
  useVocBatches,
  useVocClusters,
  useVocInsights,
  useVocOpportunities,
} from '../hooks/use-voc';
import type { VocConvertToBriefResult, VocSourceType } from '../types/voc.types';

function VocContent({ scope }: { scope: BrandScope }) {
  const t = useTranslations('voc');
  const locale = useLocale();
  const [activeTab, setActiveTab] = React.useState<'ingest' | 'clusters' | 'insights' | 'opportunities'>(
    'ingest'
  );
  const [sourceType, setSourceType] = React.useState<VocSourceType>('PRODUCT_REVIEW');
  const [productName, setProductName] = React.useState('');
  const [rating, setRating] = React.useState(4);
  const [text, setText] = React.useState('');
  const [convertedResult, setConvertedResult] = React.useState<VocConvertToBriefResult | null>(null);

  const batchesQuery = useVocBatches(scope);
  const clustersQuery = useVocClusters(scope);
  const insightsQuery = useVocInsights(scope);
  const oppsQuery = useVocOpportunities(scope);

  const ingestMutation = useIngestVocFeedback(scope);
  const analysisMutation = useStartVocAnalysis(scope);
  const generateOppsMutation = useGenerateVocOpportunities(scope);
  const dismissMutation = useDismissVocOpportunity(scope);
  const convertMutation = useConvertVocToBrief(scope);

  const handleIngest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      await ingestMutation.mutateAsync({
        sourceType,
        items: [
          {
            text: text.trim(),
            rating,
            productName: productName.trim() || undefined,
            languageCode: 'vi',
          },
        ],
      });
      setText('');
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const batches = batchesQuery.data?.content ?? [];
  const clusters = clustersQuery.data?.content ?? [];
  const insights = insightsQuery.data?.content ?? [];
  const opportunities = oppsQuery.data?.content ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <MessageSquareQuote className="h-5 w-5 text-[var(--brand-accent)]" />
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
          disabled={analysisMutation.isPending}
          onClick={() => analysisMutation.mutate()}
        >
          <Sparkles className="mr-1.5 h-3.5 w-3.5" />
          {t('startAnalysisBtn')}
        </Button>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-2">
        {(['ingest', 'clusters', 'insights', 'opportunities'] as const).map((tab) => (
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

      {activeTab === 'ingest' && (
        <div className="grid gap-5 lg:grid-cols-[400px_1fr]">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('ingest.title')}</CardTitle>
              <CardDescription>{t('ingest.description')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={(e) => void handleIngest(e)} className="space-y-3">
                <select
                  value={sourceType}
                  onChange={(e) => setSourceType(e.target.value as VocSourceType)}
                  aria-label={t('ingest.sourceTypeLabel')}
                  className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                >
                  <option value="PRODUCT_REVIEW">
                    {humanizeVocSourceType('PRODUCT_REVIEW', locale)}
                  </option>
                  <option value="SOCIAL_COMMENT">
                    {humanizeVocSourceType('SOCIAL_COMMENT', locale)}
                  </option>
                  <option value="CUSTOMER_FEEDBACK">
                    {humanizeVocSourceType('CUSTOMER_FEEDBACK', locale)}
                  </option>
                  <option value="SUPPORT_TICKET">
                    {humanizeVocSourceType('SUPPORT_TICKET', locale)}
                  </option>
                  <option value="SURVEY">{humanizeVocSourceType('SURVEY', locale)}</option>
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder={t('ingest.productPlaceholder')}
                    className="h-9 text-xs"
                  />
                  <Input
                    type="number"
                    min={1}
                    max={5}
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value) || 5)}
                    className="h-9 text-xs"
                  />
                </div>
                <textarea
                  rows={3}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={t('ingest.textPlaceholder')}
                  required
                  className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs text-[var(--text-primary)]"
                />
                <Button type="submit" variant="primary" size="sm" disabled={ingestMutation.isPending}>
                  <Upload className="mr-1.5 h-3.5 w-3.5" />
                  {t('ingest.submitBtn')}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{t('batchesTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {batches.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">{t('batchesEmpty')}</p>
              ) : (
                batches.map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{b.sourceType}</Badge>
                      <Badge variant={b.status === 'COMPLETED' ? 'mint' : 'apricot'}>
                        {b.status}
                      </Badge>
                    </div>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {b.ingestedRows}/{b.totalRows} rows
                    </span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'clusters' && (
        <div className="grid gap-3 md:grid-cols-2">
          {clusters.length === 0 ? (
            <Card className="md:col-span-2">
              <CardContent className="py-10 text-center text-xs text-[var(--text-muted)]">
                {t('clustersEmpty')}
              </CardContent>
            </Card>
          ) : (
            clusters.map((cl) => (
              <Card key={cl.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-sm">{cl.clusterLabel}</CardTitle>
                    <Badge variant="mint" className="font-mono">
                      {cl.itemCount} items
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  {cl.representativeQuotesJson.map((q, idx) => (
                    <p
                      key={idx}
                      className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 italic text-[var(--text-body)]"
                    >
                      &ldquo;{q}&rdquo;
                    </p>
                  ))}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {activeTab === 'insights' && (
        <div className="space-y-3">
          {insights.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-xs text-[var(--text-muted)]">
                {t('insightsEmpty')}
              </CardContent>
            </Card>
          ) : (
            insights.map((ins) => (
              <Card key={ins.id}>
                <CardContent className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="outline">{ins.insightType}</Badge>
                      <Badge variant="mint" className="font-mono">
                        {ins.activeEvidenceCount} evidence
                      </Badge>
                      <Badge variant="outline" className="font-mono">
                        conf {Math.round(ins.modelConfidence * 100)}%
                      </Badge>
                    </div>
                    <p className="font-semibold text-sm text-[var(--text-primary)]">{ins.title}</p>
                    <p className="text-xs text-[var(--text-body)]">{ins.summary}</p>
                  </div>

                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    disabled={generateOppsMutation.isPending}
                    onClick={() => generateOppsMutation.mutate(ins.id)}
                    className="shrink-0"
                  >
                    <Lightbulb className="mr-1.5 h-3.5 w-3.5" />
                    {t('generateOppsBtn')}
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {activeTab === 'opportunities' && (
        <div className="space-y-3">
          {convertedResult && (
            <div className="flex items-center justify-between gap-3 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-mint)]/50 px-4 py-2.5 text-xs">
              <span>{t('convertedMsg', { campaignId: convertedResult.campaignId })}</span>
              <Link
                href={`/campaigns/${convertedResult.campaignId}`}
                className="inline-flex items-center gap-1 font-semibold underline"
              >
                {t('openCampaignLink')}
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          )}

          {opportunities.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-xs text-[var(--text-muted)]">
                {t('oppsEmpty')}
              </CardContent>
            </Card>
          ) : (
            opportunities.map((opp) => (
              <Card key={opp.id}>
                <CardContent className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={opp.status === 'CONVERTED' ? 'mint' : 'apricot'}>
                        {opp.status}
                      </Badge>
                      <Badge variant="outline" className="font-mono">
                        score {opp.priorityScore.toFixed(1)}
                      </Badge>
                      {opp.recommendedChannelsJson.map((ch) => (
                        <Badge key={ch} variant="outline" className="font-mono text-[10px]">
                          {ch}
                        </Badge>
                      ))}
                    </div>
                    <p className="font-semibold text-sm text-[var(--text-primary)]">{opp.title}</p>
                    <p className="text-xs text-[var(--text-body)]">{opp.angleSummary}</p>
                  </div>

                  {opp.status !== 'DISMISSED' && opp.status !== 'CONVERTED' && (
                    <div className="flex shrink-0 gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={dismissMutation.isPending}
                        onClick={() => dismissMutation.mutate(opp.id)}
                      >
                        {t('dismissBtn')}
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        disabled={convertMutation.isPending}
                        onClick={async () => {
                          try {
                            const res = await convertMutation.mutateAsync({
                              oppId: opp.id,
                              newCampaignName: opp.title,
                              acknowledgeStaleEvidence: true,
                            });
                            setConvertedResult(res);
                          } catch {
                            // Handled globally via QueryProvider MutationCache
                          }
                        }}
                      >
                        {t('convertToBriefBtn')}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export function VocWorkspace() {
  const { activeOrgId, activeWorkspaceId, activeBrandId } = useTenantContext();

  return (
    <BrandSelectionGuard orgId={activeOrgId} workspaceId={activeWorkspaceId} brandId={activeBrandId}>
      {(scope) => <VocContent scope={scope} />}
    </BrandSelectionGuard>
  );
}
