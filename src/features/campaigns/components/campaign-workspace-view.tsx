'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  FileArchive,
  History,
  Loader2,
  Pencil,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { ErrorBoundaryView } from '@/components/shared/error-boundary-view';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BrandSelectionGuard } from '@/features/brand-brain/components/provenance-badge';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { ApiError } from '@/lib/api/api-error';
import { humanizeCampaignStatus, humanizeChannel } from '@/lib/i18n/human-labels';
import { useUiStore } from '@/stores/ui.store';
import { useStudioItemsStore } from '@/stores/studio-items.store';
import { notify } from '@/stores/notification.store';
import {
  useCampaignCostSummary,
  useCampaignMutations,
  useCampaignWorkspace,
  useStudioMutations,
} from '../hooks/use-campaigns';
import { campaignService } from '../services/campaign.service';
import type { CreativeFormatType, CreativeItem } from '../types/campaign.types';
import { ResearchTabView } from '../research/components/research-tab-view';
import { useResearchSnapshots } from '../research/hooks/use-campaign-research';
import { ContentPlanPanel } from './content-plan-panel';
import { CostPill } from './cost-pill';

const CHANNELS = ['FACEBOOK', 'TIKTOK', 'SHOPEE', 'ZALO_OA', 'INSTAGRAM'] as const;

const OBJECTIVE_PRESETS = [
  {
    id: 'sales',
    viLabel: 'Đẩy doanh số',
    enLabel: 'Drive Sales',
    viText: 'Tăng đơn hàng và chuyển đổi mua ngay cho sản phẩm chủ lực trong chiến dịch.',
    enText: 'Increase orders and direct conversions for flagship products during this campaign.',
  },
  {
    id: 'flash',
    viLabel: 'Xả hàng / Flash Sale',
    enLabel: 'Flash Sale',
    viText: 'Xả hàng tồn với ưu đãi giới hạn thời gian và freeship kích thích chốt đơn nhanh.',
    enText: 'Clear seasonal stock with limited-time promo and free shipping.',
  },
  {
    id: 'launch',
    viLabel: 'Ra mắt sản phẩm mới',
    enLabel: 'Product Launch',
    viText: 'Giới thiệu sản phẩm mới, làm nổi bật công dụng khác biệt và ưu đãi trải nghiệm đầu tiên.',
    enText: 'Introduce new product launch, highlight unique benefits and early-bird offer.',
  },
  {
    id: 'brand',
    viLabel: 'Tăng nhận diện thương hiệu',
    enLabel: 'Brand Awareness',
    viText: 'Kể câu chuyện thương hiệu gần gũi, tăng tương tác và độ tin cậy với khách hàng.',
    enText: 'Build brand trust and engagement with authentic customer storytelling.',
  },
] as const;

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
  const tStudio = useTranslations('campaigns.studio');
  const locale = useLocale();
  const router = useRouter();
  const advancedMode = useUiStore((s) => s.advancedMode);

  const workspaceQuery = useCampaignWorkspace(scope, campaignId);
  const costQuery = useCampaignCostSummary(scope, campaignId);
  const snapshotsQuery = useResearchSnapshots(scope, campaignId);
  const mutations = useCampaignMutations(scope, campaignId);
  const studio = useStudioMutations(scope, campaignId);
  const upsertItems = useStudioItemsStore((s) => s.upsertItems);

  const [activeTab, setActiveTab] = React.useState<
    'briefs' | 'research' | 'strategy' | 'content-plan' | 'cost'
  >('briefs');
  const [activeCreativeContext, setActiveCreativeContext] = React.useState<{
    id: string;
    version: number;
  } | null>(null);

  const latestPersistedSnapshot = snapshotsQuery.data?.[0] ?? null;
  const effectiveCreativeContext =
    activeCreativeContext ??
    (latestPersistedSnapshot
      ? { id: latestPersistedSnapshot.id, version: latestPersistedSnapshot.contextVersion }
      : null);

  // Brief form draft overrides (pre-filled from latest brief; zero useEffect setState)
  const [objectiveDraft, setObjectiveDraft] = React.useState<string | null>(null);
  const [channelsDraft, setChannelsDraft] = React.useState<string[] | null>(null);
  const [keyMessagesDraft, setKeyMessagesDraft] = React.useState<string | null>(null);
  const [budgetNotesDraft, setBudgetNotesDraft] = React.useState<string | null>(null);
  const [showBriefHistory, setShowBriefHistory] = React.useState(false);

  // Strategy concept count, batch selector & view mode
  const [conceptCount, setConceptCount] = React.useState(3);
  const [conceptViewMode, setConceptViewMode] = React.useState<'BATCH' | 'SELECTED' | 'ALL'>(
    'BATCH'
  );
  const [selectedStrategyId, setSelectedStrategyId] = React.useState<string | null>(null);

  // Credit cap editor dialog
  const [capDialogOpen, setCapDialogOpen] = React.useState(false);
  const [capInput, setCapInput] = React.useState<string | null>(null);

  // Bulk generate posts from selected concepts dialog
  const [bulkDialogOpen, setBulkDialogOpen] = React.useState(false);
  const [bulkChannel, setBulkChannel] = React.useState<string | null>(null);
  const [bulkFormat, setBulkFormat] = React.useState<CreativeFormatType>('CAPTION');
  const [bulkWithImage, setBulkWithImage] = React.useState(false);
  const [bulkDeselectedIds, setBulkDeselectedIds] = React.useState<string[]>([]);
  const [bulkProgress, setBulkProgress] = React.useState<{ current: number; total: number } | null>(
    null
  );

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
  const currentBrief = briefs[0] ?? null;
  const previousBriefs = briefs.slice(1);
  const isEn = locale === 'en';

  const objective = objectiveDraft ?? currentBrief?.objective ?? '';
  const selectedChannels =
    channelsDraft ??
    (currentBrief?.channels && currentBrief.channels.length > 0
      ? currentBrief.channels
      : ['FACEBOOK']);
  const keyMessages =
    keyMessagesDraft ?? (currentBrief?.keyMessages ? currentBrief.keyMessages.join('\n') : '');
  const budgetNotes = budgetNotesDraft ?? currentBrief?.budgetNotes ?? '';

  const toggleChannel = (ch: string) => {
    setChannelsDraft(
      selectedChannels.includes(ch)
        ? selectedChannels.filter((item) => item !== ch)
        : [...selectedChannels, ch]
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
      setObjectiveDraft(null);
      setChannelsDraft(null);
      setKeyMessagesDraft(null);
      setBudgetNotesDraft(null);
      notify.success(tBrief('savedTitle'), tBrief('savedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleGenerateStrategy = async () => {
    try {
      await mutations.generateStrategy.mutateAsync({
        briefId: briefs[0]?.id,
        conceptCount,
        creativeContextId: effectiveCreativeContext?.id,
      });
      setSelectedStrategyId(null);
      setConceptViewMode('BATCH');
      notify.success(tStrat('queuedTitle'), tStrat('queuedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleSaveCap = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = (capInput ?? '').trim();
    const parsed = raw === '' ? null : Number(raw);
    if (parsed !== null && (!Number.isFinite(parsed) || parsed < 0)) return;
    try {
      await mutations.updateCampaign.mutateAsync({
        campaignCreditCap: parsed,
        updateCreditCap: true,
      });
      setCapDialogOpen(false);
      setCapInput(null);
      notify.success(
        isEn ? 'Credit cap updated' : 'Đã cập nhật giới hạn credit',
        parsed === null
          ? isEn
            ? 'Campaign credit limit removed.'
            : 'Đã bỏ giới hạn riêng của chiến dịch.'
          : isEn
            ? `New campaign cap: ${parsed} credits.`
            : `Giới hạn mới của chiến dịch: ${parsed} credit.`
      );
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
  const selectedConcepts = concepts.filter((c) => c.selected);
  const selectedConceptsCount = selectedConcepts.length;
  const bulkTargetConcepts = selectedConcepts.filter((c) => !bulkDeselectedIds.includes(c.id));
  const effectiveBulkChannel = bulkChannel ?? currentBrief?.channels?.[0] ?? 'FACEBOOK';
  const estimatedBulkCredits = bulkTargetConcepts.length * (bulkWithImage ? 6 : 2);
  const bulkExceedsCap =
    campaign.campaignCreditCap != null &&
    campaign.spentCredits + estimatedBulkCredits > campaign.campaignCreditCap;

  const handleBulkGenerateFromSelected = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bulkTargetConcepts.length === 0 || bulkProgress) return;
    const createdItems: CreativeItem[] = [];
    try {
      for (let i = 0; i < bulkTargetConcepts.length; i += 1) {
        const concept = bulkTargetConcepts[i];
        setBulkProgress({ current: i + 1, total: bulkTargetConcepts.length });
        const parts = [
          concept.hook ? `Hook: ${concept.hook}` : '',
          concept.storytellingAngle ?? '',
          concept.cta ? `CTA: ${concept.cta}` : '',
        ].filter(Boolean);
        const res = await studio.generateContent.mutateAsync({
          formatType: bulkFormat,
          channel: effectiveBulkChannel,
          conceptId: concept.id,
          instructions: parts.join('. ').slice(0, 1800) || concept.title,
        });
        createdItems.push(res.item);

        if (bulkWithImage) {
          const imgRes = await studio.generateImage.mutateAsync({
            formatType: 'SOCIAL_POST_IMAGE',
            channel: effectiveBulkChannel,
            aspectRatio: effectiveBulkChannel === 'TIKTOK' ? '9:16' : '1:1',
            prompt: `${concept.title}. ${concept.hook ?? ''}`.trim().slice(0, 300),
            conceptId: concept.id,
            parentItemId: res.item.id,
          });
          createdItems.push(imgRes.item);
        }
      }
      upsertItems(campaignId, createdItems);
      setBulkProgress(null);
      setBulkDialogOpen(false);
      notify.success(
        isEn ? 'Posts created' : 'Đã tạo bài viết hàng loạt',
        isEn
          ? `Created ${bulkTargetConcepts.length} post(s) from your selected ideas.`
          : `Đã tạo ${bulkTargetConcepts.length} bài viết từ các ý tưởng đã chọn.`
      );
      router.push(`/campaigns/${campaign.id}/studio`);
    } catch (err) {
      if (createdItems.length > 0) {
        upsertItems(campaignId, createdItems);
      }
      setBulkProgress(null);
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };
  const latestStrategy = strategies[0] ?? null;
  const activeStrategy =
    (selectedStrategyId ? strategies.find((s) => s.id === selectedStrategyId) : null) ??
    latestStrategy;
  const briefById = new Map(briefs.map((b) => [b.id, b]));
  const strategyById = new Map(strategies.map((s) => [s.id, s]));
  const getStrategyBrief = (strategyId: string | null | undefined) => {
    if (!strategyId) return null;
    const st = strategyById.get(strategyId);
    return st?.briefId ? (briefById.get(st.briefId) ?? null) : null;
  };
  const latestBatchConcepts = latestStrategy
    ? concepts.filter((c) => c.strategyId === latestStrategy.id)
    : concepts;
  const activeBatchConcepts = activeStrategy
    ? concepts.filter((c) => c.strategyId === activeStrategy.id)
    : concepts;
  const filteredConcepts =
    conceptViewMode === 'SELECTED'
      ? concepts.filter((c) => c.selected)
      : conceptViewMode === 'ALL'
        ? concepts
        : activeBatchConcepts;
  const activeStrategyBrief = activeStrategy ? getStrategyBrief(activeStrategy.id) : null;
  const isActiveStrategyGenerating =
    activeStrategy?.status === 'GENERATING' ||
    activeStrategy?.status === 'QUEUED' ||
    activeStrategy?.status === 'PENDING';
  const currentStep = concepts.length > 0 ? 3 : currentBrief ? 2 : 1;

  return (
    <div className="space-y-5">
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
              {humanizeCampaignStatus(campaign.status, locale)}
            </Badge>
            <button
              type="button"
              onClick={() => {
                setCapInput(
                  campaign.campaignCreditCap != null ? String(campaign.campaignCreditCap) : ''
                );
                setCapDialogOpen(true);
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--text-primary)] hover:border-[var(--brand-accent)]"
              title={isEn ? 'Edit campaign credit cap' : 'Chỉnh giới hạn credit'}
            >
              <span>
                {campaign.spentCredits}
                {campaign.campaignCreditCap ? ` / ${campaign.campaignCreditCap}` : ''} cr
              </span>
              <Pencil className="h-3 w-3 text-[var(--text-muted)]" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/workflows?campaignId=${campaign.id}&campaignName=${encodeURIComponent(campaign.name)}`}
          >
            <Button type="button" variant="outline" size="sm">
              <Workflow className="mr-1.5 h-3.5 w-3.5" />
              {isEn ? 'Automate Weekly' : 'Đặt lịch AI định kỳ'}
            </Button>
          </Link>
          <Link href={`/campaigns/${campaign.id}/studio`}>
            <Button type="button" variant="primary" size="sm">
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              {t('openStudioBtn')}
            </Button>
          </Link>
        </div>
      </div>

      {/* Guided 3-Step Campaign Banner */}
      <div className="flex flex-wrap items-center gap-2 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('briefs')}
          className={`flex cursor-pointer items-center gap-1.5 font-semibold ${
            activeTab === 'briefs' ? 'text-[var(--brand-primary)]' : 'text-[var(--text-body)]'
          }`}
        >
          <span
            className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${
              currentStep > 1
                ? 'bg-emerald-600 text-white'
                : 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
            }`}
          >
            {currentStep > 1 ? '✓' : '1'}
          </span>
          {isEn ? '1. Set Campaign Goal' : '1. Đặt mục tiêu'}
        </button>
        <span className="text-[var(--text-muted)]">→</span>
        <button
          type="button"
          onClick={() => setActiveTab('strategy')}
          className={`flex cursor-pointer items-center gap-1.5 font-semibold ${
            activeTab === 'strategy' ? 'text-[var(--brand-primary)]' : 'text-[var(--text-body)]'
          }`}
        >
          <span
            className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${
              currentStep > 2
                ? 'bg-emerald-600 text-white'
                : currentStep === 2
                  ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]'
            }`}
          >
            {currentStep > 2 ? '✓' : '2'}
          </span>
          {isEn ? '2. Pick AI Ideas' : '2. Chọn ý tưởng AI'}
        </button>
        <span className="text-[var(--text-muted)]">→</span>
        <button
          type="button"
          onClick={() => setActiveTab('content-plan')}
          className={`flex cursor-pointer items-center gap-1.5 font-semibold ${
            activeTab === 'content-plan' ? 'text-[var(--brand-primary)]' : 'text-[var(--text-body)]'
          }`}
        >
          <span
            className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${
              activeTab === 'content-plan'
                ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]'
            }`}
          >
            3
          </span>
          {isEn ? '3. Content Plan' : '3. Kế hoạch nội dung'}
        </button>
        <span className="text-[var(--text-muted)]">→</span>
        <Link
          href={`/campaigns/${campaign.id}/studio`}
          className="flex items-center gap-1.5 font-semibold text-[var(--brand-accent-ink)] hover:underline"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] text-[var(--text-muted)]">
            4
          </span>
          {isEn ? '4. Auto-Produce & Review' : '4. Sản xuất & Duyệt'}
        </Link>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(val) =>
          setActiveTab(val as 'briefs' | 'research' | 'strategy' | 'content-plan' | 'cost')
        }
      >
        <TabsList>
          <TabsTrigger value="briefs">
            {t('tabs.briefs')}
            {currentBrief ? ` (v${currentBrief.versionNo})` : ''}
          </TabsTrigger>
          <TabsTrigger value="research">
            {t('tabs.research')}
          </TabsTrigger>
          <TabsTrigger value="strategy">
            {t('tabs.strategy')} ({latestBatchConcepts.length})
          </TabsTrigger>
          <TabsTrigger value="content-plan">
            {isEn ? 'Content Plan' : 'Kế hoạch nội dung'}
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
                  <div className="flex flex-wrap gap-1.5 pb-1">
                    {OBJECTIVE_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          setObjectiveDraft(isEn ? preset.enText : preset.viText)
                        }
                        className="cursor-pointer rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-body)] hover:border-[var(--brand-accent)] hover:text-[var(--text-primary)]"
                      >
                        {isEn ? preset.enLabel : preset.viLabel}
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={3}
                    value={objective}
                    onChange={(e) => setObjectiveDraft(e.target.value)}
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
                          {humanizeChannel(ch, locale)}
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
                    onChange={(e) => setKeyMessagesDraft(e.target.value)}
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
                    onChange={(e) => setBudgetNotesDraft(e.target.value)}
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
                  {currentBrief
                    ? isEn
                      ? 'Update Goal'
                      : 'Cập nhật mục tiêu'
                    : tBrief('submitBtn')}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-3 lg:col-span-7">
            {!currentBrief ? (
              <Card>
                <CardContent className="py-10 text-center text-sm text-[var(--text-muted)]">
                  {tBrief('empty')}
                </CardContent>
              </Card>
            ) : (
              <>
                <Card className="border-[var(--brand-accent)]/50">
                  <CardHeader className="pb-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="mint" className="font-mono text-[10px]">
                        {isEn
                          ? `Active · v${currentBrief.versionNo}`
                          : `Đang áp dụng · v${currentBrief.versionNo}`}
                      </Badge>
                      <div className="flex flex-wrap gap-1">
                        {currentBrief.channels.map((ch) => (
                          <Badge key={ch} variant="outline" className="text-[10px]">
                            {humanizeChannel(ch, locale)}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <p className="font-medium text-[var(--text-primary)]">
                      {currentBrief.objective}
                    </p>
                    {currentBrief.keyMessages.length > 0 && (
                      <ul className="list-disc space-y-1 pl-4 text-xs text-[var(--text-body)]">
                        {currentBrief.keyMessages.map((m, idx) => (
                          <li key={idx}>{m}</li>
                        ))}
                      </ul>
                    )}
                    {currentBrief.budgetNotes && (
                      <p className="text-xs text-[var(--text-muted)]">
                        {currentBrief.budgetNotes}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2 pt-2">
                      <Button
                        type="button"
                        variant="soft"
                        size="sm"
                        onClick={() => setActiveTab('research')}
                      >
                        {isEn ? 'Next: Research & Insights' : 'Bước tiếp: Nghiên cứu & Insights'}
                        <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setActiveTab('strategy')}
                      >
                        {isEn ? 'Skip to Strategy' : 'Đi thẳng tới Chiến lược'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {previousBriefs.length > 0 && (
                  <div className="space-y-2">
                    <Button
                      type="button"
                      variant="soft"
                      size="sm"
                      onClick={() => setShowBriefHistory((v) => !v)}
                    >
                      <History className="mr-1.5 h-3.5 w-3.5" />
                      {isEn
                        ? `Previous versions (${previousBriefs.length})`
                        : `Lịch sử chỉnh sửa (${previousBriefs.length} bản cũ)`}
                    </Button>

                    {showBriefHistory && (
                      <div className="space-y-2">
                        {previousBriefs.map((brief) => (
                          <Card key={brief.id} className="opacity-80">
                            <CardHeader className="pb-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <Badge variant="outline" className="font-mono text-[10px]">
                                  {tStudio('goalVersion', { no: brief.versionNo })}
                                </Badge>
                                <div className="flex flex-wrap gap-1">
                                  {brief.channels.map((ch) => (
                                    <Badge key={ch} variant="outline" className="text-[10px]">
                                      {humanizeChannel(ch, locale)}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            </CardHeader>
                            <CardContent className="space-y-1.5 text-xs text-[var(--text-body)]">
                              <p className="font-medium text-[var(--text-primary)]">
                                {brief.objective}
                              </p>
                              {brief.keyMessages.length > 0 && (
                                <ul className="list-disc space-y-0.5 pl-4">
                                  {brief.keyMessages.map((m, idx) => (
                                    <li key={idx}>{m}</li>
                                  ))}
                                </ul>
                              )}
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </TabsContent>

        {/* Research Tab */}
        <TabsContent value="research">
          <ResearchTabView
            scope={scope}
            campaignId={campaignId}
            currentBrief={currentBrief}
            locale={locale}
            onContextReadyForStrategy={(snapshotId, contextVersion) => {
              setActiveCreativeContext({ id: snapshotId, version: contextVersion });
              setActiveTab('strategy');
            }}
          />
        </TabsContent>

        {/* Strategy & Concepts Tab */}
        <TabsContent value="strategy" className="space-y-4">
          {activeCreativeContext && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-emerald-300 bg-emerald-50/70 px-3.5 py-2 text-xs text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
              <span>
                {isEn
                  ? `Using Research Creative Context Snapshot v${activeCreativeContext.version}`
                  : `Đang dùng Snapshot Ngữ cảnh Nghiên cứu v${activeCreativeContext.version}`}
              </span>
              <Button
                type="button"
                variant="soft"
                size="sm"
                onClick={() => setActiveTab('research')}
              >
                {isEn ? 'Edit Research Selection' : 'Chỉnh sửa Nghiên cứu'}
              </Button>
            </div>
          )}
          <Card>
            <CardContent className="flex flex-col justify-between gap-4 pt-6 sm:flex-row sm:items-center">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {tStrat('panelTitle')}
                </p>
                <p className="text-xs text-[var(--text-body)]">{tStrat('panelDesc')}</p>
                <CostPill
                  estimateKey={`strategy:${campaignId}`}
                  estimate={() => mutations.estimateStrategyCost.mutateAsync()}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label={tStrat('conceptCountLabel')}
                  value={conceptCount}
                  onChange={(e) => setConceptCount(Number(e.target.value))}
                  className="h-[38px] rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono text-xs"
                >
                  <option value={3}>{tStudio('ideasCountOption', { count: 3 })}</option>
                  <option value={4}>{tStudio('ideasCountOption', { count: 4 })}</option>
                  <option value={5}>{tStudio('ideasCountOption', { count: 5 })}</option>
                </select>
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

          {isActiveStrategyGenerating && activeBatchConcepts.length === 0 && (
            <Card className="border-dashed border-[var(--brand-accent)]/50 bg-[var(--brand-accent-soft)]/25">
              <CardContent className="flex items-center gap-3 py-5">
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[var(--brand-accent-ink)]" />
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    {isEn
                      ? `AI is brainstorming ideas for batch v${activeStrategy.versionNo}...`
                      : `AI đang brainstorm ý tưởng cho đợt v${activeStrategy.versionNo}...`}
                  </p>
                  <p className="text-[11px] text-[var(--text-body)]">
                    {isEn
                      ? 'Results will appear here automatically as soon as generation completes.'
                      : 'Kết quả sẽ tự động hiển thị ngay khi AI hoàn tất.'}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {concepts.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setConceptViewMode('BATCH')}
                    className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold ${
                      conceptViewMode === 'BATCH'
                        ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                        : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-body)]'
                    }`}
                  >
                    {activeStrategy && latestStrategy && activeStrategy.id !== latestStrategy.id
                      ? isEn
                        ? `Batch v${activeStrategy.versionNo} (${activeBatchConcepts.length})`
                        : `Đợt v${activeStrategy.versionNo} (${activeBatchConcepts.length})`
                      : isEn
                        ? `Latest batch (${activeBatchConcepts.length})`
                        : `Đợt mới nhất (${activeBatchConcepts.length})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConceptViewMode('SELECTED')}
                    className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold ${
                      conceptViewMode === 'SELECTED'
                        ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                        : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-body)]'
                    }`}
                  >
                    {isEn
                      ? `Selected (${selectedConceptsCount})`
                      : `Đã chọn (${selectedConceptsCount})`}
                  </button>

                  {strategies.length > 1 && (
                    <select
                      aria-label={isEn ? 'Select idea batch' : 'Chọn đợt gợi ý'}
                      value={
                        conceptViewMode === 'ALL'
                          ? 'ALL'
                          : (activeStrategy?.id ?? latestStrategy?.id ?? '')
                      }
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === 'ALL') {
                          setConceptViewMode('ALL');
                        } else {
                          setSelectedStrategyId(val);
                          setConceptViewMode('BATCH');
                        }
                      }}
                      className="h-7 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-body)]"
                    >
                      {strategies.map((st) => {
                        const b = getStrategyBrief(st.id);
                        const briefSnippet = b?.objective
                          ? ` · ${b.objective.slice(0, 28)}${b.objective.length > 28 ? '…' : ''}`
                          : '';
                        return (
                          <option key={st.id} value={st.id}>
                            {isEn
                              ? `Batch v${st.versionNo}${briefSnippet}`
                              : `Đợt v${st.versionNo}${briefSnippet}`}
                          </option>
                        );
                      })}
                      <option value="ALL">
                        {isEn ? `All batches (${concepts.length})` : `Tất cả các đợt (${concepts.length})`}
                      </option>
                    </select>
                  )}
                </div>

                {selectedConceptsCount > 0 && (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setBulkDeselectedIds([]);
                      setBulkDialogOpen(true);
                    }}
                  >
                    <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                    {isEn
                      ? `Create ${selectedConceptsCount} posts from selected ideas`
                      : `Tạo ${selectedConceptsCount} bài viết từ ý tưởng đã chọn`}
                  </Button>
                )}
              </div>

              {conceptViewMode === 'BATCH' && activeStrategy && (
                <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs text-[var(--text-body)]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-[var(--text-primary)]">
                      {isEn
                        ? `Batch v${activeStrategy.versionNo}`
                        : `Đợt gợi ý v${activeStrategy.versionNo}`}
                    </span>
                    {activeStrategyBrief && (
                      <>
                        <span className="text-[var(--text-muted)]">·</span>
                        <span>
                          {isEn ? 'From goal: ' : 'Từ mục tiêu: '}
                          <strong className="text-[var(--text-primary)]">
                            {activeStrategyBrief.objective}
                          </strong>{' '}
                          <span className="text-[var(--text-muted)]">
                            (v{activeStrategyBrief.versionNo})
                          </span>
                        </span>
                      </>
                    )}
                    {activeStrategy.creativeContextSnapshotId && (
                      <Badge variant="mint" className="font-mono text-[10px]">
                        {isEn
                          ? `Research Context ${activeStrategy.creativeContextSnapshotId.slice(0, 8)}`
                          : `Ngữ cảnh nghiên cứu ${activeStrategy.creativeContextSnapshotId.slice(0, 8)}`}
                      </Badge>
                    )}
                  </div>
                  {activeStrategy.positioningAngle?.trim() && (
                    <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                      {activeStrategy.positioningAngle}
                    </p>
                  )}
                  {activeStrategy.summary?.trim() && (
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-body)]">
                      {activeStrategy.summary}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {filteredConcepts.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-[var(--text-muted)]">
                {conceptViewMode === 'SELECTED'
                  ? isEn
                    ? 'No ideas selected yet. Click "Select" on any idea in the latest batch.'
                    : 'Chưa có ý tưởng nào được chọn. Hãy bấm "Chọn ý tưởng này" ở tab Đợt mới nhất.'
                  : tStrat('emptyConcepts')}
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredConcepts.map((concept) => {
                const conceptStrategy = strategyById.get(concept.strategyId);
                const conceptBrief = getStrategyBrief(concept.strategyId);
                return (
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
                            mutations.selectConcept.mutate({
                              conceptId: concept.id,
                              selected: !concept.selected,
                            })
                          }
                        >
                          {concept.selected && <CheckCircle2 className="mr-1 h-3.5 w-3.5" />}
                          {concept.selected ? tStrat('selectedBtn') : tStrat('selectBtn')}
                        </Button>
                      </div>
                      {conceptViewMode !== 'BATCH' && (conceptStrategy || conceptBrief) && (
                        <CardDescription className="text-[11px]">
                          {conceptStrategy
                            ? isEn
                              ? `Batch v${conceptStrategy.versionNo}`
                              : `Đợt v${conceptStrategy.versionNo}`
                            : ''}
                          {conceptStrategy && conceptBrief ? ' · ' : ''}
                          {conceptBrief ? conceptBrief.objective : ''}
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardContent className="space-y-2 text-xs text-[var(--text-body)]">
                      {concept.hook && (
                        <p>
                          <strong className="text-[var(--text-primary)]">{tStudio('hookLabel')}:</strong>{' '}
                          {concept.hook}
                        </p>
                      )}
                      {concept.storytellingAngle && <p>{concept.storytellingAngle}</p>}
                      {concept.cta && (
                        <p className="font-semibold text-[var(--brand-accent-ink)]">
                          {tStudio('ctaLabel')}: {concept.cta}
                        </p>
                      )}
                      {(concept.creativeContextSnapshotId ||
                        (concept.evidenceRefs && concept.evidenceRefs.length > 0) ||
                        (concept.hypotheses && concept.hypotheses.length > 0)) && (
                        <div className="space-y-1.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 text-[11px]">
                          <div className="flex flex-wrap gap-1">
                            {concept.creativeContextSnapshotId && (
                              <Badge variant="mint" className="font-mono text-[10px]">
                                {isEn ? 'Research Grounded' : 'Có căn cứ nghiên cứu'}
                              </Badge>
                            )}
                            {concept.evidenceRefs?.map((ref, idx) => {
                              const refType = typeof ref.type === 'string' ? ref.type : 'EVIDENCE';
                              const ctxVer =
                                typeof ref.contextVersion === 'number' ? ` v${ref.contextVersion}` : '';
                              const evCount = Array.isArray(ref.selectedEvidenceIds)
                                ? ` · ${ref.selectedEvidenceIds.length} ev`
                                : '';
                              return (
                                <Badge key={idx} variant="outline" className="font-mono text-[10px]">
                                  {refType}
                                  {ctxVer}
                                  {evCount}
                                </Badge>
                              );
                            })}
                          </div>
                          {concept.hypotheses && concept.hypotheses.length > 0 && (
                            <ul className="space-y-0.5 text-[11px] text-[var(--text-muted)]">
                              {concept.hypotheses.map((hyp, idx) => (
                                <li key={idx}>• {hyp}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                      <div className="pt-2">
                        <Link
                          href={`/campaigns/${campaign.id}/studio?conceptId=${concept.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-primary)] hover:underline"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          {isEn ? 'Write post from this idea →' : 'Viết bài từ ý tưởng này →'}
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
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
                      ? advancedMode
                        ? `$${(costSummary.costPerApprovedAssetMicroUsd / 1_000_000).toFixed(4)}`
                        : costSummary.uniqueApprovedCreativeItems > 0
                          ? `${Math.round(costSummary.campaignSpentCredits / costSummary.uniqueApprovedCreativeItems)} credit`
                          : '—'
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
        {/* Content Plan Tab */}
        <TabsContent value="content-plan">
          <ContentPlanPanel
            scope={scope}
            campaignId={campaign.id}
            concepts={latestBatchConcepts}
            hasStrategy={strategies.length > 0}
            onGoToConcepts={() => setActiveTab('strategy')}
          />
        </TabsContent>
      </Tabs>

      {/* Edit Campaign Credit Cap Dialog */}
      <Dialog open={capDialogOpen} onOpenChange={setCapDialogOpen}>
        <DialogHeader>
          <DialogTitle>
            {isEn ? 'Campaign Credit Limit' : 'Giới hạn credit cho chiến dịch'}
          </DialogTitle>
          <DialogDescription>
            {isEn
              ? 'Leave blank to remove the campaign-specific cap and use your organization balance.'
              : 'Để trống nếu muốn bỏ giới hạn riêng (dùng theo hạn mức chung của gói).'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={(e) => void handleSaveCap(e)} className="mt-4 space-y-4">
          <Input
            type="number"
            min={0}
            value={capInput ?? ''}
            onChange={(e) => setCapInput(e.target.value)}
            placeholder={isEn ? 'e.g. 500 (blank = unlimited)' : 'VD: 500 (trống = không giới hạn)'}
            className="font-mono"
          />
          <DialogFooter>
            <Button
              type="button"
              variant="soft"
              size="sm"
              onClick={() => setCapDialogOpen(false)}
            >
              {tCommon('cancel')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={mutations.updateCampaign.isPending}
            >
              {mutations.updateCampaign.isPending && (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              )}
              {isEn ? 'Save Limit' : 'Lưu giới hạn'}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Bulk Generate Posts from Selected Concepts Dialog */}
      <Dialog
        open={bulkDialogOpen}
        onOpenChange={(open) => {
          if (!bulkProgress) setBulkDialogOpen(open);
        }}
      >
        <DialogHeader>
          <DialogTitle>
            {isEn
              ? `Create ${selectedConceptsCount} posts from selected ideas`
              : `Tạo bài viết từ ${selectedConceptsCount} ý tưởng đã chọn`}
          </DialogTitle>
          <DialogDescription>
            {isEn
              ? 'Each selected idea becomes its own post in Creative Studio.'
              : 'Mỗi ý tưởng đã chọn sẽ tạo thành 1 bài viết riêng trong Studio Sáng tạo.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={(e) => void handleBulkGenerateFromSelected(e)} className="mt-4 space-y-4">
          <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
            {selectedConcepts.map((c) => {
              const checked = !bulkDeselectedIds.includes(c.id);
              return (
                <label
                  key={c.id}
                  className="flex cursor-pointer items-center gap-2 rounded-[8px] px-2 py-1 text-xs hover:bg-[var(--bg-surface)]"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={Boolean(bulkProgress)}
                    onChange={() =>
                      setBulkDeselectedIds((prev) =>
                        prev.includes(c.id) ? prev.filter((id) => id !== c.id) : [...prev, c.id]
                      )
                    }
                    className="h-3.5 w-3.5 accent-[var(--brand-primary)]"
                  />
                  <span className="truncate font-medium text-[var(--text-primary)]">{c.title}</span>
                </label>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor="bulk-channel"
                className="text-xs font-semibold text-[var(--text-primary)]"
              >
                {isEn ? 'Channel' : 'Kênh đăng'}
              </label>
              <select
                id="bulk-channel"
                value={effectiveBulkChannel}
                disabled={Boolean(bulkProgress)}
                onChange={(e) => setBulkChannel(e.target.value)}
                className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs"
              >
                {CHANNELS.map((ch) => (
                  <option key={ch} value={ch}>
                    {humanizeChannel(ch, locale)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="bulk-format"
                className="text-xs font-semibold text-[var(--text-primary)]"
              >
                {isEn ? 'Post format' : 'Loại bài viết'}
              </label>
              <select
                id="bulk-format"
                value={bulkFormat}
                disabled={Boolean(bulkProgress)}
                onChange={(e) => setBulkFormat(e.target.value as CreativeFormatType)}
                className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs"
              >
                <option value="CAPTION">
                  {isEn ? 'Social Post' : 'Bài đăng mạng xã hội'}
                </option>
                <option value="AD_COPY">{isEn ? 'Ad Copy' : 'Bài quảng cáo'}</option>
                <option value="VIDEO_SCRIPT">
                  {isEn ? 'Short Video Script' : 'Kịch bản video ngắn'}
                </option>
              </select>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]">
            <input
              type="checkbox"
              checked={bulkWithImage}
              disabled={Boolean(bulkProgress)}
              onChange={(e) => setBulkWithImage(e.target.checked)}
              className="h-3.5 w-3.5 accent-[var(--brand-primary)]"
            />
            <span>
              {isEn
                ? 'Also generate 1 AI image attached inside each post'
                : 'Tạo thêm 1 ảnh AI minh họa gắn vào trong mỗi bài'}
            </span>
          </label>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-[var(--bg-canvas)] px-3 py-2 text-xs">
            <span className="text-[var(--text-body)]">
              {isEn ? 'Estimated cost:' : 'Ước tính chi phí:'}{' '}
              <strong className="font-mono text-[var(--text-primary)]">
                ~{estimatedBulkCredits} credit
              </strong>
            </span>
            {campaign.campaignCreditCap != null && (
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                {campaign.spentCredits} / {campaign.campaignCreditCap} cr
              </span>
            )}
          </div>

          {bulkExceedsCap && (
            <div className="flex items-start justify-between gap-2 rounded-[10px] border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              <span className="flex items-start gap-1.5">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {isEn
                  ? 'Estimated cost may exceed your campaign credit limit.'
                  : 'Ước tính có thể vượt giới hạn credit của chiến dịch.'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setBulkDialogOpen(false);
                  setCapInput(
                    campaign.campaignCreditCap != null ? String(campaign.campaignCreditCap) : ''
                  );
                  setCapDialogOpen(true);
                }}
                className="shrink-0 cursor-pointer font-semibold underline"
              >
                {isEn ? 'Edit limit' : 'Tăng giới hạn'}
              </button>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="soft"
              size="sm"
              disabled={Boolean(bulkProgress)}
              onClick={() => setBulkDialogOpen(false)}
            >
              {tCommon('cancel')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={bulkTargetConcepts.length === 0 || Boolean(bulkProgress)}
            >
              {bulkProgress && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
              {bulkProgress
                ? isEn
                  ? `Creating ${bulkProgress.current}/${bulkProgress.total}...`
                  : `Đang tạo ${bulkProgress.current}/${bulkProgress.total}...`
                : isEn
                  ? `Create ${bulkTargetConcepts.length} post(s)`
                  : `Bắt đầu tạo ${bulkTargetConcepts.length} bài`}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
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
