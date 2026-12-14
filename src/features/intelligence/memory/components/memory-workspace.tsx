'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  BrainCircuit,
  Check,
  Database,
  Eye,
  Lock,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { BrandSelectionGuard } from '@/features/brand-brain/components/provenance-badge';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { humanizeMemoryCategory, humanizeMemoryWorkflow } from '@/lib/i18n/human-labels';
import {
  useCheckSimilarity,
  useComputeEffectivenessSnapshot,
  useConfirmMemoryItem,
  useCreateMemoryCandidate,
  useDeleteMemoryItem,
  useDeprecateMemoryItem,
  useDismissRuleSuggestion,
  useLatestDiversitySnapshot,
  useLatestEffectivenessSnapshot,
  useMemoryAuditEvents,
  useMemoryContextSnapshots,
  useMemoryItems,
  useMemorySettings,
  useMemorySignals,
  usePreviewMemoryContext,
  usePromoteRuleSuggestion,
  useRecentSimilarityChecks,
  useRejectMemoryItem,
  useRetentionPurgeRuns,
  useReusableAssets,
  useRevisionPatterns,
  useRuleSuggestions,
  useTriggerRetentionPurge,
  useUpdateMemoryLegalHold,
  useUpdateMemorySettings,
} from '../hooks/use-memory';
import type {
  BrandMemorySettings,
  ContextPreviewResult,
  MemoryDomain,
  MemoryLifecycleStatus,
  PromoteRuleSuggestionResult,
  SimilarityCheckResult,
} from '../types/memory.types';

const DEFAULT_SETTINGS: BrandMemorySettings = {
  memoryEnabled: true,
  contextInjectionEnabled: true,
  crossBrandSharingAllowed: false,
  maxInjectedItems: 8,
  maxInjectedTokens: 450,
  staleReviewDays: 180,
};

function MemoryContent({ scope }: { scope: BrandScope }) {
  const t = useTranslations('memory');
  const locale = useLocale();
  const [activeTab, setActiveTab] = React.useState<
    'items' | 'suggestions' | 'similarity' | 'telemetry'
  >('items');
  const [statusFilter, setStatusFilter] = React.useState<MemoryLifecycleStatus | undefined>(
    undefined
  );

  const [memoryDomain, setMemoryDomain] = React.useState<MemoryDomain>('CONFIRMED_PREFERENCE');
  const [topicKey, setTopicKey] = React.useState('');
  const [itemTitle, setItemTitle] = React.useState('');
  const [memoryText, setMemoryText] = React.useState('');
  const [channelScope, setChannelScope] = React.useState('');

  const [draftSettings, setDraftSettings] = React.useState<BrandMemorySettings | null>(null);
  const [promotedResult, setPromotedResult] = React.useState<PromoteRuleSuggestionResult | null>(
    null
  );

  const [studioHandler, setStudioHandler] = React.useState('CONTENT_STUDIO');
  const [previewInstructions, setPreviewInstructions] = React.useState('');
  const [previewResult, setPreviewResult] = React.useState<ContextPreviewResult | null>(null);

  const [similarityText, setSimilarityText] = React.useState('');
  const [similarityResult, setSimilarityResult] = React.useState<SimilarityCheckResult | null>(
    null
  );

  const itemsQuery = useMemoryItems(scope, statusFilter);
  const settingsQuery = useMemorySettings(scope);
  const suggestionsQuery = useRuleSuggestions(scope);
  const signalsQuery = useMemorySignals(scope);
  const patternsQuery = useRevisionPatterns(scope);
  const similarityChecksQuery = useRecentSimilarityChecks(scope);
  const snapshotsQuery = useMemoryContextSnapshots(scope);
  const diversityQuery = useLatestDiversitySnapshot(scope);
  const reusableAssetsQuery = useReusableAssets(scope);
  const effectivenessQuery = useLatestEffectivenessSnapshot(scope);
  const auditEventsQuery = useMemoryAuditEvents(scope);
  const purgeRunsQuery = useRetentionPurgeRuns(scope);

  const createItemMutation = useCreateMemoryCandidate(scope);
  const confirmItemMutation = useConfirmMemoryItem(scope);
  const rejectItemMutation = useRejectMemoryItem(scope);
  const deprecateItemMutation = useDeprecateMemoryItem(scope);
  const deleteItemMutation = useDeleteMemoryItem(scope);
  const legalHoldMutation = useUpdateMemoryLegalHold(scope);
  const updateSettingsMutation = useUpdateMemorySettings(scope);
  const promoteMutation = usePromoteRuleSuggestion(scope);
  const dismissSuggestionMutation = useDismissRuleSuggestion(scope);
  const previewMutation = usePreviewMemoryContext(scope);
  const checkSimilarityMutation = useCheckSimilarity(scope);
  const computeEffectivenessMutation = useComputeEffectivenessSnapshot(scope);
  const triggerPurgeMutation = useTriggerRetentionPurge(scope);

  const effectiveSettings = draftSettings ?? settingsQuery.data ?? DEFAULT_SETTINGS;

  const items = itemsQuery.data?.content ?? [];
  const suggestions = suggestionsQuery.data?.content ?? [];
  const signals = signalsQuery.data?.content ?? [];
  const patterns = patternsQuery.data?.content ?? [];
  const similarityChecks = similarityChecksQuery.data ?? [];
  const contextSnapshots = snapshotsQuery.data?.content ?? [];
  const reusableAssets = reusableAssetsQuery.data ?? [];
  const auditEvents = auditEventsQuery.data?.content ?? [];
  const purgeRuns = purgeRunsQuery.data ?? [];

  const handleCreateCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicKey.trim() || !itemTitle.trim() || !memoryText.trim()) return;
    try {
      await createItemMutation.mutateAsync({
        memoryDomain,
        topicKey: topicKey.trim(),
        title: itemTitle.trim(),
        memoryText: memoryText.trim(),
        confidenceLevel: 'MEDIUM',
        contextScope: channelScope.trim() ? { channel: channelScope.trim() } : undefined,
      });
      setTopicKey('');
      setItemTitle('');
      setMemoryText('');
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const saved = await updateSettingsMutation.mutateAsync({
        memoryEnabled: effectiveSettings.memoryEnabled,
        contextInjectionEnabled: effectiveSettings.contextInjectionEnabled,
        crossBrandSharingAllowed: false,
        maxInjectedItems: effectiveSettings.maxInjectedItems,
        maxInjectedTokens: effectiveSettings.maxInjectedTokens,
        staleReviewDays: effectiveSettings.staleReviewDays,
      });
      setDraftSettings(saved);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handlePromote = async (suggestionId: string) => {
    try {
      const res = await promoteMutation.mutateAsync(suggestionId);
      setPromotedResult(res);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handlePreviewContext = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await previewMutation.mutateAsync({
        studioHandler,
        contextScope: channelScope.trim() ? { channel: channelScope.trim() } : undefined,
        userInstructions: previewInstructions.trim() || undefined,
      });
      setPreviewResult(res);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handleCheckSimilarity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!similarityText.trim()) return;
    try {
      const res = await checkSimilarityMutation.mutateAsync({
        contentText: similarityText.trim(),
        targetType: 'CONTENT_DRAFT',
      });
      setSimilarityResult(res);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handleComputeEffectiveness = () => {
    computeEffectivenessMutation.mutate({
      windowDays: 30,
      totalGenerations: 24,
      firstPassApprovedCount: 18,
      totalHumanEdits: 6,
      totalAiRegenerations: 3,
      rejectedCount: 1,
      memoryInjectedCount: 20,
      totalFeedbackEvents: 15,
      positiveFeedbackCount: 12,
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/intelligence"
            className="mb-1 inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t('backToHub')}
          </Link>
          <div className="flex items-center gap-2">
            <BrainCircuit className="h-5 w-5 text-[var(--brand-accent)]" />
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {t('title')}
            </h1>
          </div>
          <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-2">
        {(['items', 'suggestions', 'similarity', 'telemetry'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`cursor-pointer rounded-[10px] px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === tab
                ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                : 'text-[var(--text-body)] hover:bg-[var(--bg-elevated)]'
            }`}
          >
            {t(`tabs.${tab}`)}
          </button>
        ))}
      </div>

      {activeTab === 'items' && (
        <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
          <div className="space-y-5">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('items.createTitle')}</CardTitle>
                <CardDescription>{t('items.createDesc')}</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateCandidate} className="space-y-3">
                  <select
                    value={memoryDomain}
                    onChange={(e) => setMemoryDomain(e.target.value as MemoryDomain)}
                    className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                  >
                    <option value="CONFIRMED_PREFERENCE">
                      {humanizeMemoryCategory('CONFIRMED_PREFERENCE', locale)}
                    </option>
                    <option value="AVOID_LIST">{humanizeMemoryCategory('AVOID_LIST', locale)}</option>
                    <option value="TONE_AND_STYLE">
                      {humanizeMemoryCategory('TONE_AND_STYLE', locale)}
                    </option>
                    <option value="AUDIENCE_INSIGHT">
                      {humanizeMemoryCategory('AUDIENCE_INSIGHT', locale)}
                    </option>
                    <option value="CHANNEL_PATTERN">
                      {humanizeMemoryCategory('CHANNEL_PATTERN', locale)}
                    </option>
                    <option value="FORMAT_PATTERN">
                      {humanizeMemoryCategory('FORMAT_PATTERN', locale)}
                    </option>
                    <option value="CREATIVE_LEARNING">
                      {humanizeMemoryCategory('CREATIVE_LEARNING', locale)}
                    </option>
                  </select>
                  <Input
                    value={topicKey}
                    onChange={(e) => setTopicKey(e.target.value)}
                    placeholder={t('items.topicPlaceholder')}
                  />
                  <Input
                    value={itemTitle}
                    onChange={(e) => setItemTitle(e.target.value)}
                    placeholder={t('items.titlePlaceholder')}
                  />
                  <Input
                    value={channelScope}
                    onChange={(e) => setChannelScope(e.target.value)}
                    placeholder={t('items.channelPlaceholder')}
                  />
                  <textarea
                    value={memoryText}
                    onChange={(e) => setMemoryText(e.target.value)}
                    rows={3}
                    placeholder={t('items.textPlaceholder')}
                    className="w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    disabled={
                      createItemMutation.isPending ||
                      !topicKey.trim() ||
                      !itemTitle.trim() ||
                      !memoryText.trim()
                    }
                  >
                    {t('items.createBtn')}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('settings.title')}</CardTitle>
                <CardDescription>{t('settings.description')}</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveSettings} className="space-y-3 text-xs">
                  <label className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[var(--text-body)]">
                      {t('settings.memoryEnabledLabel')}
                    </span>
                    <input
                      type="checkbox"
                      checked={effectiveSettings.memoryEnabled}
                      onChange={(e) =>
                        setDraftSettings({
                          ...effectiveSettings,
                          memoryEnabled: e.target.checked,
                        })
                      }
                    />
                  </label>
                  <label className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[var(--text-body)]">
                      {t('settings.injectionEnabledLabel')}
                    </span>
                    <input
                      type="checkbox"
                      checked={effectiveSettings.contextInjectionEnabled}
                      onChange={(e) =>
                        setDraftSettings({
                          ...effectiveSettings,
                          contextInjectionEnabled: e.target.checked,
                        })
                      }
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label
                        htmlFor="mem-max-items"
                        className="block text-[11px] text-[var(--text-muted)]"
                      >
                        {t('settings.maxItemsLabel')}
                      </label>
                      <Input
                        id="mem-max-items"
                        type="number"
                        min={1}
                        max={15}
                        value={effectiveSettings.maxInjectedItems}
                        onChange={(e) =>
                          setDraftSettings({
                            ...effectiveSettings,
                            maxInjectedItems: Number(e.target.value) || 8,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <label
                        htmlFor="mem-max-tokens"
                        className="block text-[11px] text-[var(--text-muted)]"
                      >
                        {t('settings.maxTokensLabel')}
                      </label>
                      <Input
                        id="mem-max-tokens"
                        type="number"
                        min={100}
                        max={800}
                        value={effectiveSettings.maxInjectedTokens}
                        onChange={(e) =>
                          setDraftSettings({
                            ...effectiveSettings,
                            maxInjectedTokens: Number(e.target.value) || 450,
                          })
                        }
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {t('settings.isolationNote')}
                  </p>
                  <Button type="submit" size="sm" disabled={updateSettingsMutation.isPending}>
                    {t('settings.saveBtn')}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {([undefined, 'CANDIDATE', 'CONFIRMED', 'DEPRECATED'] as const).map((status) => (
                <Button
                  key={status ?? 'ALL'}
                  type="button"
                  size="sm"
                  variant={statusFilter === status ? 'primary' : 'outline'}
                  onClick={() => setStatusFilter(status)}
                >
                  {status ?? t('items.allFilter')}
                </Button>
              ))}
            </div>

            {items.length === 0 ? (
              <Card>
                <CardContent className="py-6 text-sm text-[var(--text-muted)]">
                  {t('items.empty')}
                </CardContent>
              </Card>
            ) : (
              items.map((item) => (
                <Card key={item.id}>
                  <CardContent className="space-y-3 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-[var(--text-primary)]">
                            {item.title}
                          </span>
                          <Badge variant={item.lifecycleStatus === 'CONFIRMED' ? 'mint' : 'apricot'}>
                            {item.lifecycleStatus}
                          </Badge>
                          <Badge variant="outline">{item.memoryDomain}</Badge>
                          <Badge variant="outline">{item.confidenceLevel}</Badge>
                          {item.legalHold && (
                            <Badge variant="warning">
                              <Lock className="mr-1 h-3 w-3" />
                              LEGAL HOLD
                            </Badge>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[var(--text-body)]">{item.memoryText}</p>
                        <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                          topic: {item.topicKey} · channel: {item.contextScope.channel} · v
                          {item.versionNo} · {item.stalenessStatus}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {item.lifecycleStatus !== 'CONFIRMED' &&
                        item.lifecycleStatus !== 'DELETED' && (
                          <Button
                            type="button"
                            size="sm"
                            disabled={confirmItemMutation.isPending}
                            onClick={() =>
                              confirmItemMutation.mutate({ itemId: item.id })
                            }
                          >
                            <Check className="mr-1 h-3.5 w-3.5" />
                            {t('items.confirmBtn')}
                          </Button>
                        )}
                      {item.lifecycleStatus === 'CANDIDATE' && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={rejectItemMutation.isPending}
                          onClick={() => rejectItemMutation.mutate({ itemId: item.id })}
                        >
                          {t('items.rejectBtn')}
                        </Button>
                      )}
                      {item.lifecycleStatus === 'CONFIRMED' && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={deprecateItemMutation.isPending}
                          onClick={() =>
                            deprecateItemMutation.mutate({ itemId: item.id })
                          }
                        >
                          {t('items.deprecateBtn')}
                        </Button>
                      )}
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={legalHoldMutation.isPending}
                        onClick={() =>
                          legalHoldMutation.mutate({
                            itemId: item.id,
                            legalHold: !item.legalHold,
                            reason: item.legalHold ? 'Released hold' : 'Audit hold',
                          })
                        }
                      >
                        <Lock className="mr-1 h-3.5 w-3.5" />
                        {item.legalHold ? t('items.releaseHoldBtn') : t('items.legalHoldBtn')}
                      </Button>
                      {!item.legalHold && item.lifecycleStatus !== 'DELETED' && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={deleteItemMutation.isPending}
                          onClick={() => deleteItemMutation.mutate({ itemId: item.id })}
                        >
                          <Trash2 className="mr-1 h-3.5 w-3.5" />
                          {t('items.deleteBtn')}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'suggestions' && (
        <div className="space-y-5">
          {promotedResult && (
            <Card className="border-[var(--surface-mint-deep)] bg-[var(--surface-mint)]/40">
              <CardContent className="flex flex-wrap items-center justify-between gap-2 p-4">
                <span className="text-xs font-medium text-[var(--text-primary)]">
                  {t('suggestions.promotedMsg', { ruleId: promotedResult.governanceRuleId })}
                </span>
                <Link
                  href="/governance"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-primary)] underline"
                >
                  {t('suggestions.openGovernanceLink')}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-4 w-4 text-[var(--brand-accent)]" />
                {t('suggestions.title')}
              </CardTitle>
              <CardDescription>{t('suggestions.description')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {suggestions.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)]">{t('suggestions.empty')}</p>
              ) : (
                suggestions.map((sug) => (
                  <div
                    key={sug.id}
                    className="flex flex-col justify-between gap-3 rounded-[12px] border border-[var(--border-subtle)] p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[var(--text-primary)]">
                          {sug.suggestedRuleName}
                        </span>
                        <Badge variant="mint">{sug.status}</Badge>
                        <Badge variant="apricot">{sug.provenance}</Badge>
                        <Badge variant="outline">
                          {t('suggestions.evidenceCount', { count: sug.evidenceCount })}
                        </Badge>
                      </div>
                      <p className="text-xs text-[var(--text-body)]">{sug.evidenceSummary}</p>
                    </div>

                    {sug.status === 'PROPOSED' && (
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          size="sm"
                          disabled={promoteMutation.isPending}
                          onClick={() => void handlePromote(sug.id)}
                        >
                          {t('suggestions.promoteBtn')}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={dismissSuggestionMutation.isPending}
                          onClick={() =>
                            dismissSuggestionMutation.mutate({ suggestionId: sug.id })
                          }
                        >
                          {t('suggestions.dismissBtn')}
                        </Button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('suggestions.signalsTitle')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {signals.length === 0 ? (
                  <p className="text-sm text-[var(--text-muted)]">{t('suggestions.signalsEmpty')}</p>
                ) : (
                  signals.map((sig) => (
                    <div
                      key={sig.id}
                      className="rounded-[10px] border border-[var(--border-subtle)] p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {sig.topicKey}
                        </span>
                        <Badge variant="outline">
                          {sig.signalCategory} · w={sig.reliabilityWeight}
                        </Badge>
                      </div>
                      <p className="mt-1 text-[var(--text-body)]">{sig.normalizedDirective}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('suggestions.patternsTitle')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {patterns.length === 0 ? (
                  <p className="text-sm text-[var(--text-muted)]">
                    {t('suggestions.patternsEmpty')}
                  </p>
                ) : (
                  patterns.map((pat) => (
                    <div
                      key={pat.id}
                      className="rounded-[10px] border border-[var(--border-subtle)] p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {pat.topicKey}
                        </span>
                        <Badge variant="mint">{pat.occurrenceCount}x</Badge>
                      </div>
                      <p className="mt-1 text-[var(--text-body)]">{pat.patternSummary}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'similarity' && (
        <div className="space-y-5">
          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Eye className="h-4 w-4 text-[var(--brand-accent)]" />
                  {t('similarity.previewTitle')}
                </CardTitle>
                <CardDescription>{t('similarity.previewDesc')}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <form onSubmit={handlePreviewContext} className="space-y-3">
                  <select
                    value={studioHandler}
                    onChange={(e) => setStudioHandler(e.target.value)}
                    className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                  >
                    <option value="CONTENT_STUDIO">
                      {humanizeMemoryWorkflow('CONTENT_STUDIO', locale)}
                    </option>
                    <option value="CREATIVE_STRATEGY">
                      {humanizeMemoryWorkflow('CREATIVE_STRATEGY', locale)}
                    </option>
                    <option value="IMAGE_STUDIO">
                      {humanizeMemoryWorkflow('IMAGE_STUDIO', locale)}
                    </option>
                    <option value="VIDEO_STORYBOARD">
                      {humanizeMemoryWorkflow('VIDEO_STORYBOARD', locale)}
                    </option>
                  </select>
                  <Input
                    value={previewInstructions}
                    onChange={(e) => setPreviewInstructions(e.target.value)}
                    placeholder={t('similarity.instructionsPlaceholder')}
                  />
                  <Button type="submit" size="sm" disabled={previewMutation.isPending}>
                    {t('similarity.previewBtn')}
                  </Button>
                </form>

                {previewResult && (
                  <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="mint">{previewResult.injectionOutcome}</Badge>
                      <Badge variant="outline">
                        {previewResult.estimatedMemoryTokens} tokens ·{' '}
                        {previewResult.selectedItemIds.length} items
                      </Badge>
                    </div>
                    <pre className="mt-2 whitespace-pre-wrap font-mono text-[11px] text-[var(--text-body)]">
                      {previewResult.memoryBlock || 'No confirmed memory items injected'}
                    </pre>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Sparkles className="h-4 w-4 text-[var(--brand-accent)]" />
                  {t('similarity.checkTitle')}
                </CardTitle>
                <CardDescription>{t('similarity.checkDesc')}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <form onSubmit={handleCheckSimilarity} className="space-y-3">
                  <textarea
                    value={similarityText}
                    onChange={(e) => setSimilarityText(e.target.value)}
                    rows={3}
                    placeholder={t('similarity.textPlaceholder')}
                    className="w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-sm text-[var(--text-primary)]"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    disabled={checkSimilarityMutation.isPending || !similarityText.trim()}
                  >
                    {t('similarity.checkBtn')}
                  </Button>
                </form>

                {similarityResult && (
                  <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <Badge
                        variant={
                          similarityResult.check.similarityStatus === 'DISTINCT'
                            ? 'mint'
                            : similarityResult.check.similarityStatus === 'SIMILAR_WARNING'
                              ? 'warning'
                              : 'danger'
                        }
                      >
                        {similarityResult.check.similarityStatus}
                      </Badge>
                      <span className="font-mono font-semibold text-[var(--text-primary)]">
                        score {similarityResult.check.maxSimilarityScore.toFixed(2)}
                      </span>
                    </div>
                    <p className="mt-1 text-[var(--text-muted)]">
                      cacheHit: {similarityResult.embeddingCacheHit ? 'YES' : 'NO'} · candidates:{' '}
                      {similarityResult.check.candidatesEvaluated}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('similarity.diversityTitle')}</CardTitle>
              </CardHeader>
              <CardContent>
                {!diversityQuery.data ? (
                  <p className="text-sm text-[var(--text-muted)]">
                    {t('similarity.diversityEmpty')}
                  </p>
                ) : (
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[var(--text-primary)]">
                        {diversityQuery.data.overallDiversityScore ?? 'N/A'}
                      </span>
                      <Badge variant="mint">{diversityQuery.data.computabilityStatus}</Badge>
                    </div>
                    <p className="text-[var(--text-muted)]">
                      {diversityQuery.data.windowDays}d window · {diversityQuery.data.sampleSize}{' '}
                      samples
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('similarity.reusableTitle')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {reusableAssets.length === 0 ? (
                  <p className="text-sm text-[var(--text-muted)]">
                    {t('similarity.reusableEmpty')}
                  </p>
                ) : (
                  reusableAssets.map((asset) => (
                    <div
                      key={asset.assetId}
                      className="rounded-[10px] border border-[var(--border-subtle)] p-2 text-xs"
                    >
                      <span className="font-semibold text-[var(--text-primary)]">
                        {asset.title}
                      </span>
                      <p className="text-[var(--text-muted)]">{asset.reuseReason}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('similarity.recentChecksTitle')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {similarityChecks.length === 0 && contextSnapshots.length === 0 ? (
                  <p className="text-sm text-[var(--text-muted)]">
                    {t('similarity.recentChecksEmpty')}
                  </p>
                ) : (
                  similarityChecks.map((chk) => (
                    <div
                      key={chk.id}
                      className="flex items-center justify-between rounded-[10px] border border-[var(--border-subtle)] p-2 text-xs"
                    >
                      <span className="font-medium text-[var(--text-primary)]">
                        {chk.targetType}
                      </span>
                      <Badge variant="outline">
                        {chk.similarityStatus} ({chk.maxSimilarityScore.toFixed(2)})
                      </Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'telemetry' && (
        <div className="space-y-5">
          <Card>
            <CardHeader className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <CardTitle className="text-base">{t('telemetry.effectivenessTitle')}</CardTitle>
                <CardDescription>{t('telemetry.effectivenessDesc')}</CardDescription>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={computeEffectivenessMutation.isPending}
                onClick={() => void handleComputeEffectiveness()}
              >
                {t('telemetry.computeBtn')}
              </Button>
            </CardHeader>
            <CardContent>
              {!effectivenessQuery.data ? (
                <p className="text-sm text-[var(--text-muted)]">
                  {t('telemetry.effectivenessEmpty')}
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-4">
                  <div className="rounded-[10px] border border-[var(--border-subtle)] p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {t('telemetry.firstPassLabel')}
                    </p>
                    <p className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
                      {Math.round((effectivenessQuery.data.firstPassApprovalRate ?? 0) * 100)}%
                    </p>
                  </div>
                  <div className="rounded-[10px] border border-[var(--border-subtle)] p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {t('telemetry.avgEditsLabel')}
                    </p>
                    <p className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
                      {(effectivenessQuery.data.avgHumanEdits ?? 0).toFixed(2)}
                    </p>
                  </div>
                  <div className="rounded-[10px] border border-[var(--border-subtle)] p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {t('telemetry.utilizationLabel')}
                    </p>
                    <p className="mt-1 text-lg font-semibold text-[var(--text-primary)]">
                      {Math.round((effectivenessQuery.data.memoryUtilizationRate ?? 0) * 100)}%
                    </p>
                  </div>
                  <div className="rounded-[10px] border border-[var(--border-subtle)] p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {t('telemetry.evidenceLabel')}
                    </p>
                    <Badge variant="apricot" className="mt-1">
                      {effectivenessQuery.data.evidenceLabel}
                    </Badge>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('telemetry.auditTitle')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {auditEvents.length === 0 ? (
                  <p className="text-sm text-[var(--text-muted)]">{t('telemetry.auditEmpty')}</p>
                ) : (
                  auditEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between rounded-[10px] border border-[var(--border-subtle)] p-2.5 text-xs"
                    >
                      <span className="font-semibold text-[var(--text-primary)]">
                        {ev.eventType}
                      </span>
                      <Badge variant="mint">{ev.piiRedacted ? 'PII-REDACTED' : 'RAW'}</Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Database className="h-4 w-4 text-[var(--brand-accent)]" />
                  {t('telemetry.retentionTitle')}
                </CardTitle>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={triggerPurgeMutation.isPending}
                  onClick={() =>
                    triggerPurgeMutation.mutate({
                      dryRun: true,
                      triggerReason: 'MANUAL_UI_DRY_RUN',
                    })
                  }
                >
                  {t('telemetry.dryRunPurgeBtn')}
                </Button>
              </CardHeader>
              <CardContent className="space-y-2">
                {purgeRuns.length === 0 ? (
                  <p className="text-sm text-[var(--text-muted)]">
                    {t('telemetry.retentionEmpty')}
                  </p>
                ) : (
                  purgeRuns.map((run) => (
                    <div
                      key={run.id}
                      className="flex items-center justify-between rounded-[10px] border border-[var(--border-subtle)] p-2.5 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-[var(--text-primary)]">
                          {run.currentPhase} · {run.status}
                        </span>
                        <p className="text-[var(--text-muted)]">
                          dryRun={run.dryRun ? 'YES' : 'NO'} · skippedLegalHold=
                          {run.skippedLegalHoldCount}
                        </p>
                      </div>
                      <Badge variant="outline">{run.triggerReason}</Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

export function MemoryWorkspace() {
  const { activeOrgId, activeWorkspaceId, activeBrandId } = useTenantContext();

  return (
    <BrandSelectionGuard
      orgId={activeOrgId}
      workspaceId={activeWorkspaceId}
      brandId={activeBrandId}
    >
      {(scope) => <MemoryContent scope={scope} />}
    </BrandSelectionGuard>
  );
}
