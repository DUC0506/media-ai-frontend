'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileArchive,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { ErrorBoundaryView } from '@/components/shared/error-boundary-view';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BrandSelectionGuard } from '@/features/brand-brain/components/provenance-badge';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { ApiError } from '@/lib/api/api-error';
import { notify } from '@/stores/notification.store';
import {
  useCampaignCostSummary,
  useCampaignMutations,
  useCampaignWorkspace,
} from '../hooks/use-campaigns';
import { campaignService } from '../services/campaign.service';
import type { CostEstimateView } from '../types/campaign.types';

const CHANNELS = ['FACEBOOK', 'TIKTOK', 'SHOPEE', 'ZALO_OA', 'INSTAGRAM'] as const;

function CampaignWorkspaceInner({
  scope,
  campaignId,
}: {
  scope: BrandScope;
  campaignId: string;
}) {
  const t = useTranslations('campaigns.workspace');
  const tBrief = useTranslations('campaigns.brief');
  const tStrat = useTranslations('campaigns.strategy');
  const tCost = useTranslations('campaigns.cost');
  const tCommon = useTranslations('common');

  const workspaceQuery = useCampaignWorkspace(scope, campaignId);
  const costQuery = useCampaignCostSummary(scope, campaignId);
  const mutations = useCampaignMutations(scope, campaignId);

  // Brief form state
  const [objective, setObjective] = React.useState('');
  const [selectedChannels, setSelectedChannels] = React.useState<string[]>(['FACEBOOK']);
  const [keyMessages, setKeyMessages] = React.useState('');
  const [budgetNotes, setBudgetNotes] = React.useState('');

  // Strategy estimate + concept count
  const [strategyEstimate, setStrategyEstimate] = React.useState<CostEstimateView | null>(null);
  const [conceptCount, setConceptCount] = React.useState(3);

  // Export state
  const [approvedOnly, setApprovedOnly] = React.useState(false);
  const [lastExportId, setLastExportId] = React.useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = React.useState<string | null>(null);

  if (workspaceQuery.isLoading) {
    return <LoadingSpinner text={tCommon('loading')} />;
  }

  if (workspaceQuery.isError || !workspaceQuery.data) {
    return (
      <ErrorBoundaryView
        message={workspaceQuery.error instanceof ApiError ? workspaceQuery.error.message : undefined}
        reset={() => void workspaceQuery.refetch()}
      />
    );
  }

  const ws = workspaceQuery.data;
  const { campaign, briefs, strategies, concepts } = ws;

  const toggleChannel = (ch: string) => {
    setSelectedChannels((prev) =>
      prev.includes(ch) ? prev.filter((item) => item !== ch) : [...prev, ch]
    );
  };

  const handleCreateBrief = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!objective.trim()) return;
    try {
      await mutations.createBrief.mutateAsync({
        objective: objective.trim(),
        channels: selectedChannels,
        keyMessages: keyMessages
          .split('\n')
          .map((m) => m.trim())
          .filter(Boolean),
        budgetNotes: budgetNotes.trim() || undefined,
      });
      setObjective('');
      setKeyMessages('');
      setBudgetNotes('');
      notify.success(tBrief('savedTitle'), tBrief('savedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleEstimateStrategy = async () => {
    try {
      const est = await mutations.estimateStrategyCost.mutateAsync();
      setStrategyEstimate(est);
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleGenerateStrategy = async () => {
    try {
      await mutations.generateStrategy.mutateAsync({
        briefId: briefs[0]?.id,
        conceptCount,
      });
      notify.success(tStrat('queuedTitle'), tStrat('queuedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleRequestExport = async () => {
    try {
      const res = await mutations.requestExport.mutateAsync(approvedOnly);
      setLastExportId(res.exportPackage.id);
      setDownloadUrl(null);
      notify.success(tCost('exportQueuedTitle'), tCost('exportQueuedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleGetExportDownload = async () => {
    if (!lastExportId) return;
    try {
      const res = await campaignService.getExportDownloadUrl(scope, lastExportId);
      setDownloadUrl(res.presignedDownloadUrl);
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const costSummary = costQuery.data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <Link
            href="/campaigns"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t('backToList')}
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {campaign.name}
            </h1>
            <Badge variant={campaign.status === 'ACTIVE' ? 'mint' : 'default'}>
              {campaign.status}
            </Badge>
            <Badge variant="outline" className="font-mono text-[11px]">
              {campaign.spentCredits}
              {campaign.campaignCreditCap ? ` / ${campaign.campaignCreditCap}` : ''} cr
            </Badge>
          </div>
        </div>

        <Link href={`/campaigns/${campaign.id}/studio`}>
          <Button type="button" variant="primary" size="sm">
            <Sparkles className="mr-1.5 h-3.5 w-3.5" />
            {t('openStudioBtn')}
          </Button>
        </Link>
      </div>

      <Tabs defaultValue="briefs">
        <TabsList>
          <TabsTrigger value="briefs">
            {t('tabs.briefs')} ({briefs.length})
          </TabsTrigger>
          <TabsTrigger value="strategy">
            {t('tabs.strategy')} ({concepts.length})
          </TabsTrigger>
          <TabsTrigger value="cost">{t('tabs.cost')}</TabsTrigger>
        </TabsList>

        {/* Briefs Tab */}
        <TabsContent value="briefs" className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="text-base">{tBrief('formTitle')}</CardTitle>
              <CardDescription>{tBrief('formDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={(e) => void handleCreateBrief(e)} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[var(--text-primary)]">
                    {tBrief('objectiveLabel')}
                  </label>
                  <textarea
                    rows={3}
                    value={objective}
                    onChange={(e) => setObjective(e.target.value)}
                    placeholder={tBrief('objectivePlaceholder')}
                    required
                    className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[var(--text-primary)]">
                    {tBrief('channelsLabel')}
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {CHANNELS.map((ch) => {
                      const active = selectedChannels.includes(ch);
                      return (
                        <button
                          key={ch}
                          type="button"
                          onClick={() => toggleChannel(ch)}
                          className={`rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                              : 'border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-body)]'
                          }`}
                        >
                          {ch}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[var(--text-primary)]">
                    {tBrief('messagesLabel')}
                  </label>
                  <textarea
                    rows={3}
                    value={keyMessages}
                    onChange={(e) => setKeyMessages(e.target.value)}
                    placeholder={tBrief('messagesPlaceholder')}
                    className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[var(--text-primary)]">
                    {tBrief('budgetLabel')}
                  </label>
                  <Input
                    type="text"
                    value={budgetNotes}
                    onChange={(e) => setBudgetNotes(e.target.value)}
                    placeholder={tBrief('budgetPlaceholder')}
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  className="w-full"
                  disabled={mutations.createBrief.isPending || !objective.trim()}
                >
                  {mutations.createBrief.isPending && (
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  )}
                  {tBrief('submitBtn')}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-3 lg:col-span-7">
            {briefs.length === 0 ? (
              <Card>
                <CardContent className="py-10 text-center text-sm text-[var(--text-muted)]">
                  {tBrief('empty')}
                </CardContent>
              </Card>
            ) : (
              briefs.map((brief) => (
                <Card key={brief.id}>
                  <CardHeader className="pb-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="mint" className="font-mono text-[10px]">
                        Brief v{brief.versionNo}
                      </Badge>
                      <div className="flex flex-wrap gap-1">
                        {brief.channels.map((ch) => (
                          <Badge key={ch} variant="outline" className="font-mono text-[10px]">
                            {ch}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <p className="font-medium text-[var(--text-primary)]">{brief.objective}</p>
                    {brief.keyMessages.length > 0 && (
                      <ul className="list-disc space-y-1 pl-4 text-xs text-[var(--text-body)]">
                        {brief.keyMessages.map((m, idx) => (
                          <li key={idx}>{m}</li>
                        ))}
                      </ul>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Strategy & Concepts Tab */}
        <TabsContent value="strategy" className="space-y-4">
          <Card>
            <CardContent className="flex flex-col justify-between gap-4 pt-6 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {tStrat('panelTitle')}
                </p>
                <p className="text-xs text-[var(--text-body)]">{tStrat('panelDesc')}</p>
                {strategyEstimate && (
                  <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-xs">
                    <Badge variant="apricot">
                      ~{strategyEstimate.estimatedCredits} credits
                    </Badge>
                    <Badge variant={strategyEstimate.campaignWithinCap ? 'mint' : 'danger'}>
                      {strategyEstimate.campaignWithinCap ? tStrat('withinCap') : tStrat('overCap')}
                    </Badge>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label={tStrat('conceptCountLabel')}
                  value={conceptCount}
                  onChange={(e) => setConceptCount(Number(e.target.value))}
                  className="h-[38px] rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-mono"
                >
                  <option value={3}>3 concepts</option>
                  <option value={4}>4 concepts</option>
                  <option value={5}>5 concepts</option>
                </select>
                <Button
                  type="button"
                  variant="soft"
                  size="sm"
                  onClick={() => void handleEstimateStrategy()}
                  disabled={mutations.estimateStrategyCost.isPending}
                >
                  {tStrat('estimateBtn')}
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => void handleGenerateStrategy()}
                  disabled={mutations.generateStrategy.isPending || briefs.length === 0}
                >
                  {mutations.generateStrategy.isPending && (
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  )}
                  {tStrat('generateBtn')}
                </Button>
              </div>
            </CardContent>
          </Card>

          {strategies.map((st) => (
            <Card key={st.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-mono">Strategy v{st.versionNo}</CardTitle>
                {st.positioningAngle && <CardDescription>{st.positioningAngle}</CardDescription>}
              </CardHeader>
              {st.summary && (
                <CardContent className="text-xs leading-relaxed text-[var(--text-body)]">
                  {st.summary}
                </CardContent>
              )}
            </Card>
          ))}

          {concepts.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-[var(--text-muted)]">
                {tStrat('emptyConcepts')}
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {concepts.map((concept) => (
                <Card
                  key={concept.id}
                  className={
                    concept.selected
                      ? 'border-[var(--brand-accent)] ring-1 ring-[var(--brand-accent)]/30'
                      : ''
                  }
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-base">{concept.title}</CardTitle>
                      <Button
                        type="button"
                        variant={concept.selected ? 'accent' : 'soft'}
                        size="sm"
                        onClick={() =>
                          void mutations.selectConcept.mutateAsync({
                            conceptId: concept.id,
                            selected: !concept.selected,
                          })
                        }
                      >
                        {concept.selected && <CheckCircle2 className="mr-1 h-3.5 w-3.5" />}
                        {concept.selected ? tStrat('selectedBtn') : tStrat('selectBtn')}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2 text-xs text-[var(--text-body)]">
                    {concept.hook && (
                      <p>
                        <strong className="text-[var(--text-primary)]">Hook:</strong> {concept.hook}
                      </p>
                    )}
                    {concept.storytellingAngle && <p>{concept.storytellingAngle}</p>}
                    {concept.cta && (
                      <p className="font-semibold text-[var(--brand-accent-ink)]">
                        CTA: {concept.cta}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Cost Analytics & Bounded ZIP Export */}
        <TabsContent value="cost" className="space-y-4">
          {costSummary && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription className="text-xs">{tCost('spentLabel')}</CardDescription>
                  <CardTitle className="font-mono text-2xl">
                    {costSummary.campaignSpentCredits} cr
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription className="text-xs">{tCost('reservedLabel')}</CardDescription>
                  <CardTitle className="font-mono text-2xl">
                    {costSummary.campaignReservedCredits} cr
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription className="text-xs">{tCost('approvedAssets')}</CardDescription>
                  <CardTitle className="font-mono text-2xl">
                    {costSummary.uniqueApprovedCreativeItems} /{' '}
                    {costSummary.uniqueGeneratedCreativeItems}
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardDescription className="text-xs">{tCost('costPerApproved')}</CardDescription>
                  <CardTitle className="font-mono text-2xl">
                    {costSummary.costPerApprovedAssetMicroUsd !== null
                      ? `$${(costSummary.costPerApprovedAssetMicroUsd / 1_000_000).toFixed(4)}`
                      : '—'}
                  </CardTitle>
                </CardHeader>
              </Card>
            </div>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileArchive className="h-4 w-4 text-[var(--brand-accent)]" />
                {tCost('exportTitle')}
              </CardTitle>
              <CardDescription>{tCost('exportDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <label className="flex items-center gap-2 text-xs font-medium text-[var(--text-primary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={approvedOnly}
                  onChange={(e) => setApprovedOnly(e.target.checked)}
                  className="h-4 w-4 accent-[var(--brand-accent)]"
                />
                {tCost('approvedOnlyLabel')}
              </label>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => void handleRequestExport()}
                  disabled={mutations.requestExport.isPending}
                >
                  {mutations.requestExport.isPending && (
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  )}
                  {tCost('requestExportBtn')}
                </Button>

                {lastExportId && (
                  <Button
                    type="button"
                    variant="soft"
                    size="sm"
                    onClick={() => void handleGetExportDownload()}
                  >
                    <Download className="mr-1.5 h-3.5 w-3.5" />
                    {tCost('getZipBtn')}
                  </Button>
                )}
              </div>

              {downloadUrl && (
                <a
                  href={downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block truncate rounded-[12px] bg-[var(--surface-mint)] px-4 py-2.5 font-mono text-xs text-[#13302b] underline"
                >
                  {downloadUrl}
                </a>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export function CampaignWorkspacePageView({ campaignId }: { campaignId: string }) {
  const { activeOrgId, activeWorkspaceId, activeBrandId } = useTenantContext();

  return (
    <BrandSelectionGuard orgId={activeOrgId} workspaceId={activeWorkspaceId} brandId={activeBrandId}>
      {(scope) => <CampaignWorkspaceInner scope={scope} campaignId={campaignId} />}
    </BrandSelectionGuard>
  );
}
