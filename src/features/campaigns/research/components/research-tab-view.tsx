'use client';

import * as React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  ExternalLink,
  Eye,
  Loader2,
  Pin,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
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
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import type { CampaignBrief } from '@/features/campaigns/types/campaign.types';
import { ApiError } from '@/lib/api/api-error';
import { notify } from '@/stores/notification.store';
import {
  useResearchEvidence,
  useResearchInsights,
  useResearchMutations,
  useResearchWorkspace,
} from '../hooks/use-campaign-research';
import type {
  ResearchEvidence,
  ResearchInsight,
  ResearchMode,
  ResearchSelectionStatus,
  ResearchSourceCategory,
} from '../types/research.types';
import { CreativeContextPreviewDialog } from './creative-context-preview-dialog';
import { MarketIntelligencePanel } from './market-intelligence-panel';

const CATEGORY_TABS: Array<{ key: 'ALL' | ResearchSourceCategory; en: string; vi: string }> = [
  { key: 'ALL', en: 'All Sources', vi: 'Tất cả nguồn' },
  { key: 'CUSTOMER_VOICE', en: 'Customer Voice', vi: 'Tiếng nói khách hàng' },
  { key: 'MARKET_INTELLIGENCE', en: 'Market & Trends', vi: 'Thị trường & Đối thủ' },
  { key: 'PERFORMANCE_INTELLIGENCE', en: 'Performance', vi: 'Hiệu quả lịch sử' },
  { key: 'MANUAL_REFERENCE', en: 'Manual Refs', vi: 'Tài liệu thủ công' },
];

export function ResearchTabView({
  scope,
  campaignId,
  currentBrief,
  locale,
  onContextReadyForStrategy,
}: {
  scope: BrandScope;
  campaignId: string;
  currentBrief?: CampaignBrief;
  locale: string;
  onContextReadyForStrategy: (snapshotId: string, contextVersion: number) => void;
}) {
  const isEn = locale === 'en';
  const wsQuery = useResearchWorkspace(scope, campaignId);
  const [categoryFilter, setCategoryFilter] = React.useState<'ALL' | ResearchSourceCategory>('ALL');
  const evidenceQuery = useResearchEvidence(
    scope,
    campaignId,
    categoryFilter === 'ALL' ? undefined : categoryFilter
  );
  const insightsQuery = useResearchInsights(scope, campaignId);
  const mutations = useResearchMutations(scope, campaignId);

  const [mode, setMode] = React.useState<ResearchMode>('EXPLORE');
  const [manualOpen, setManualOpen] = React.useState(false);
  const [manualTitle, setManualTitle] = React.useState('');
  const [manualSummary, setManualSummary] = React.useState('');
  const [manualUrl, setManualUrl] = React.useState('');
  const [manualNote, setManualNote] = React.useState('');
  const [manualUrlError, setManualUrlError] = React.useState<string | null>(null);
  const [detailEvidence, setDetailEvidence] = React.useState<ResearchEvidence | null>(null);
  const [previewOpen, setPreviewOpen] = React.useState(false);

  const workspace = wsQuery.data;
  const session = workspace?.session ?? null;
  const evidenceItems = evidenceQuery.data?.content ?? [];
  const insightItems = insightsQuery.data?.content ?? [];
  const selections = workspace?.selections ?? [];

  const selectionMap = React.useMemo(() => {
    const map = new Map<string, ResearchSelectionStatus>();
    for (const s of selections) {
      map.set(`${s.itemType}:${s.itemId}`, s.selectionStatus);
    }
    return map;
  }, [selections]);

  const selectedCount = selections.filter(
    (s) => s.selectionStatus === 'SELECTED' || s.selectionStatus === 'PINNED'
  ).length;
  const pinnedCount = selections.filter((s) => s.selectionStatus === 'PINNED').length;

  const handleRunResearch = async () => {
    try {
      await mutations.executeResearch.mutateAsync(mode);
      notify.success(
        isEn ? 'Research started' : 'Đã bắt đầu thu thập nghiên cứu',
        isEn
          ? 'Collecting internal Customer Voice, Market, and Performance signals.'
          : 'Đang tổng hợp dữ liệu từ Tiếng nói khách hàng, Thị trường và Hiệu quả.'
      );
    } catch (err) {
      notify.error(
        isEn ? 'Research failed' : 'Không thể chạy nghiên cứu',
        err instanceof ApiError ? err.message : ''
      );
    }
  };

  const handleSynthesize = async () => {
    try {
      await mutations.synthesizeInsights.mutateAsync();
      notify.success(
        isEn ? 'AI Insight Synthesis Queued' : 'Đang tổng hợp Insight bằng AI',
        isEn
          ? 'AI inferences will cite supporting evidence IDs.'
          : 'Các suy luận AI sẽ trích dẫn mã bằng chứng hỗ trợ.'
      );
    } catch (err) {
      notify.error(
        isEn ? 'Synthesis failed' : 'Không thể tổng hợp insight',
        err instanceof ApiError ? err.message : ''
      );
    }
  };

  const handleToggleSelection = async (
    itemType: 'EVIDENCE' | 'INSIGHT',
    itemId: string,
    targetStatus: ResearchSelectionStatus
  ) => {
    try {
      await mutations.updateSelections.mutateAsync({
        items: [{ itemType, itemId, selectionStatus: targetStatus }],
      });
    } catch (err) {
      notify.error(
        isEn ? 'Selection update failed' : 'Không thể cập nhật lựa chọn',
        err instanceof ApiError ? err.message : ''
      );
    }
  };

  const handleBulkSelectVisible = async () => {
    if (evidenceItems.length === 0 && insightItems.length === 0) return;
    try {
      await mutations.updateSelections.mutateAsync({
        items: [
          ...evidenceItems.map((e) => ({
            itemType: 'EVIDENCE' as const,
            itemId: e.id,
            selectionStatus: 'SELECTED' as const,
          })),
          ...insightItems.map((i) => ({
            itemType: 'INSIGHT' as const,
            itemId: i.id,
            selectionStatus: 'SELECTED' as const,
          })),
        ],
      });
      notify.success(
        isEn ? 'Visible items selected' : 'Đã chọn các mục đang hiển thị',
        ''
      );
    } catch (err) {
      notify.error(
        isEn ? 'Bulk selection failed' : 'Không thể chọn hàng loạt',
        err instanceof ApiError ? err.message : ''
      );
    }
  };

  const handleClearSelections = async () => {
    try {
      await mutations.updateSelections.mutateAsync({ clearAll: true, items: [] });
    } catch (err) {
      notify.error(
        isEn ? 'Failed to clear selection' : 'Không thể xóa lựa chọn',
        err instanceof ApiError ? err.message : ''
      );
    }
  };

  const handleAddManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTitle.trim() || !manualSummary.trim()) return;
    const trimmedUrl = manualUrl.trim();
    if (trimmedUrl && !/^https:\/\/.+/i.test(trimmedUrl)) {
      setManualUrlError(
        isEn
          ? 'Source URL must use HTTPS (e.g. https://example.com).'
          : 'Liên kết nguồn phải sử dụng HTTPS (ví dụ: https://example.com).'
      );
      return;
    }
    setManualUrlError(null);
    try {
      await mutations.addManualReference.mutateAsync({
        title: manualTitle.trim(),
        contentSummary: manualSummary.trim(),
        sourceUrl: trimmedUrl || undefined,
        note: manualNote.trim() || undefined,
      });
      setManualTitle('');
      setManualSummary('');
      setManualUrl('');
      setManualNote('');
      setManualOpen(false);
      notify.success(
        isEn ? 'Manual reference added' : 'Đã thêm tài liệu thủ công',
        isEn ? 'Marked as user-provided unverified reference.' : 'Được gắn nhãn tài liệu người dùng cung cấp.'
      );
    } catch (err) {
      notify.error(
        isEn ? 'Invalid manual reference' : 'Tài liệu không hợp lệ',
        err instanceof ApiError ? err.message : ''
      );
    }
  };

  if (wsQuery.isLoading) {
    return (
      <div className="flex items-center gap-2 py-12 text-sm text-[var(--text-muted)]">
        <Loader2 className="h-4 w-4 animate-spin" />
        {isEn ? 'Loading Campaign Research Workspace...' : 'Đang tải Không gian Nghiên cứu...'}
      </div>
    );
  }

  if (wsQuery.isError) {
    return (
      <Card>
        <CardContent className="flex items-center justify-between py-8 text-sm text-red-600">
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4" />
            {wsQuery.error instanceof ApiError
              ? wsQuery.error.message
              : isEn
                ? 'Failed to load Campaign Research.'
                : 'Không thể tải dữ liệu nghiên cứu.'}
          </span>
          <Button type="button" variant="soft" size="sm" onClick={() => void wsQuery.refetch()}>
            {isEn ? 'Retry' : 'Thử lại'}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Main Research Column */}
      <div className="space-y-4 lg:col-span-8">
        {/* Header & Mode Controls */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Search className="h-4 w-4 text-[var(--brand-primary)]" />
                  {isEn ? 'Campaign Research & Insight Selection' : 'Nghiên cứu Chiến dịch & Chọn Insight'}
                </CardTitle>
                <CardDescription>
                  {currentBrief
                    ? isEn
                      ? `Scoped to Brief v${currentBrief.versionNo}: ${currentBrief.objective}`
                      : `Theo Mục tiêu v${currentBrief.versionNo}: ${currentBrief.objective}`
                    : isEn
                      ? 'Save a Campaign Brief first to derive a tailored research plan.'
                      : 'Hãy lưu Mục tiêu chiến dịch trước để lập kế hoạch nghiên cứu.'}
                </CardDescription>
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant={mode === 'QUICK' ? 'primary' : 'soft'}
                  onClick={() => setMode('QUICK')}
                >
                  {isEn ? 'Quick Research' : 'Nghiên cứu nhanh'}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={mode === 'EXPLORE' ? 'primary' : 'soft'}
                  onClick={() => setMode('EXPLORE')}
                >
                  {isEn ? 'Explore Research' : 'Khám phá chi tiết'}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={mode === 'STANDARD' ? 'primary' : 'soft'}
                  onClick={() => setMode('STANDARD')}
                >
                  {isEn ? 'Standard' : 'Tiêu chuẩn'}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={mode === 'DEEP' ? 'primary' : 'soft'}
                  onClick={() => setMode('DEEP')}
                >
                  {isEn ? 'Deep Research' : 'Nghiên cứu sâu'}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={!currentBrief || mutations.executeResearch.isPending}
                onClick={() => void handleRunResearch()}
              >
                {mutations.executeResearch.isPending || session?.status === 'COLLECTING' ? (
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                )}
                {session?.status === 'COLLECTING'
                  ? isEn
                    ? 'Collecting...'
                    : 'Đang thu thập...'
                  : isEn
                    ? 'Run Internal Research'
                    : 'Chạy nghiên cứu nội bộ'}
              </Button>
              <Button
                type="button"
                variant="soft"
                size="sm"
                disabled={evidenceItems.length === 0 || mutations.synthesizeInsights.isPending}
                onClick={() => void handleSynthesize()}
              >
                <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                {isEn ? 'Synthesize AI Insights (2 credits)' : 'Tổng hợp Insight AI (2 credit)'}
              </Button>
              <Button
                type="button"
                variant="soft"
                size="sm"
                onClick={() => setManualOpen(true)}
              >
                <Plus className="mr-1.5 h-3.5 w-3.5" />
                {isEn ? 'Add Manual Reference' : 'Thêm tài liệu thủ công'}
              </Button>
              {session && (
                <Badge variant="outline" className="ml-auto font-mono text-[10px]">
                  {session.status}
                </Badge>
              )}
            </div>

            {/* Source Status & MVP 2 Deferred Notice */}
            {workspace && workspace.availableSources.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {workspace.availableSources.map((src) => (
                  <Badge
                    key={src.sourceCode}
                    variant={src.available && src.permitted ? 'mint' : 'outline'}
                    className="text-[10px]"
                    title={src.unavailableReason ?? src.usageRestrictionNote ?? ''}
                  >
                    {src.displayName}
                    {!src.available
                      ? isEn
                        ? ' (MVP 2 Deferred)'
                        : ' (Chưa bật MVP 1)'
                      : !src.permitted
                        ? isEn
                          ? ' (No Permission)'
                          : ' (Thiếu quyền)'
                        : ''}
                  </Badge>
                ))}
              </div>
            )}

            {session?.status === 'PARTIALLY_COMPLETED' && (
              <div className="flex items-center gap-2 rounded-[10px] border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {isEn
                  ? 'Some sources were skipped or failed. Available evidence is shown below.'
                  : 'Một số nguồn bị bỏ qua hoặc lỗi. Các bằng chứng khả dụng vẫn được hiển thị bên dưới.'}
              </div>
            )}

            {session?.status === 'FAILED' && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800 dark:bg-red-950/30 dark:text-red-300">
                <span className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  {isEn
                    ? 'Research collection failed across all permitted sources. Retry or add manual references.'
                    : 'Thu thập nghiên cứu thất bại ở tất cả nguồn được phép. Vui lòng thử lại hoặc thêm tài liệu thủ công.'}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="soft"
                  disabled={!currentBrief || mutations.executeResearch.isPending}
                  onClick={() => void handleRunResearch()}
                >
                  {isEn ? 'Retry' : 'Thử lại'}
                </Button>
              </div>
            )}

            {session && Object.keys(session.sourceStatus ?? {}).length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {Object.entries(session.sourceStatus).map(([srcKey, entry]) => (
                  <Badge
                    key={srcKey}
                    variant={
                      entry.status === 'SUCCEEDED'
                        ? 'mint'
                        : entry.status === 'FAILED'
                          ? 'outline'
                          : 'outline'
                    }
                    className={`text-[10px] ${
                      entry.status === 'FAILED'
                        ? 'border-red-300 text-red-700 dark:text-red-300'
                        : entry.status === 'SKIPPED'
                          ? 'border-amber-300 text-amber-700 dark:text-amber-300'
                          : ''
                    }`}
                    title={entry.reason ?? ''}
                  >
                    {srcKey}: {entry.status}
                    {typeof entry.collectedCount === 'number' ? ` (${entry.collectedCount})` : ''}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Category Filters + Bulk Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setCategoryFilter(tab.key)}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                  categoryFilter === tab.key
                    ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-body)]'
                }`}
              >
                {isEn ? tab.en : tab.vi}
              </button>
            ))}
          </div>
          {(evidenceItems.length > 0 || insightItems.length > 0) && (
            <div className="flex items-center gap-1.5">
              <Button type="button" variant="soft" size="sm" onClick={() => void handleBulkSelectVisible()}>
                {isEn ? 'Select Visible' : 'Chọn tất cả'}
              </Button>
              {selectedCount > 0 && (
                <Button type="button" variant="soft" size="sm" onClick={() => void handleClearSelections()}>
                  <Trash2 className="mr-1 h-3 w-3" />
                  {isEn ? 'Clear' : 'Bỏ chọn'}
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Insights Section */}
        {insightItems.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              {isEn ? `Research Insights (${insightItems.length})` : `Insights nghiên cứu (${insightItems.length})`}
            </h3>
            <div className="grid gap-3 md:grid-cols-2">
              {insightItems.map((ins: ResearchInsight) => {
                const st = selectionMap.get(`INSIGHT:${ins.id}`);
                const isSelected = st === 'SELECTED' || st === 'PINNED';
                const isExcluded = st === 'EXCLUDED';
                return (
                  <Card
                    key={ins.id}
                    className={
                      st === 'PINNED'
                        ? 'border-[var(--brand-primary)] ring-1 ring-[var(--brand-primary)]/40'
                        : isSelected
                          ? 'border-[var(--brand-accent)] ring-1 ring-[var(--brand-accent)]/30'
                          : isExcluded
                            ? 'border-dashed opacity-65'
                            : ''
                    }
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-sm">{ins.title}</CardTitle>
                        <div className="flex flex-wrap gap-1">
                          {st === 'PINNED' && (
                            <Badge variant="mint" className="text-[10px]">
                              {isEn ? 'Pinned (Priority)' : 'Đã ghim (Ưu tiên)'}
                            </Badge>
                          )}
                          {isExcluded && (
                            <Badge variant="outline" className="border-amber-300 text-[10px] text-amber-700">
                              {isEn ? 'Excluded' : 'Đã loại'}
                            </Badge>
                          )}
                          <Badge variant={ins.origin === 'OBSERVED_FACT' ? 'mint' : 'outline'} className="text-[10px]">
                            {ins.origin}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2 text-xs text-[var(--text-body)]">
                      <p>{ins.description}</p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {isEn ? `Backed by ${ins.evidenceIds.length} evidence item(s)` : `Dựa trên ${ins.evidenceIds.length} bằng chứng`}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <Button
                          type="button"
                          size="sm"
                          variant={isSelected ? 'accent' : 'soft'}
                          onClick={() =>
                            void handleToggleSelection('INSIGHT', ins.id, isSelected ? 'EXCLUDED' : 'SELECTED')
                          }
                        >
                          <Check className="mr-1 h-3 w-3" />
                          {isSelected ? (isEn ? 'Selected' : 'Đã chọn') : isEn ? 'Select' : 'Chọn'}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant={st === 'PINNED' ? 'primary' : 'soft'}
                          onClick={() =>
                            void handleToggleSelection('INSIGHT', ins.id, st === 'PINNED' ? 'SELECTED' : 'PINNED')
                          }
                        >
                          <Pin className="mr-1 h-3 w-3" />
                          {st === 'PINNED' ? (isEn ? 'Pinned' : 'Đã ghim') : isEn ? 'Pin' : 'Ghim'}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant={isExcluded ? 'outline' : 'soft'}
                          onClick={() =>
                            void handleToggleSelection('INSIGHT', ins.id, isExcluded ? 'SELECTED' : 'EXCLUDED')
                          }
                        >
                          {isExcluded ? (isEn ? 'Restore' : 'Khôi phục') : isEn ? 'Exclude' : 'Loại bỏ'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Evidence Section */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            {isEn ? `Research Evidence (${evidenceItems.length})` : `Bằng chứng nghiên cứu (${evidenceItems.length})`}
          </h3>
          {evidenceQuery.isLoading ? (
            <div className="grid gap-3 md:grid-cols-2">
              <div className="h-32 w-full animate-pulse rounded-[12px] bg-[var(--bg-surface)]" />
              <div className="h-32 w-full animate-pulse rounded-[12px] bg-[var(--bg-surface)]" />
            </div>
          ) : evidenceQuery.isError ? (
            <Card>
              <CardContent className="flex items-center justify-between gap-2 py-6 text-xs text-red-700">
                <span>{isEn ? 'Failed to load research evidence.' : 'Không thể tải bằng chứng nghiên cứu.'}</span>
                <Button type="button" size="sm" variant="soft" onClick={() => void evidenceQuery.refetch()}>
                  {isEn ? 'Retry' : 'Thử lại'}
                </Button>
              </CardContent>
            </Card>
          ) : evidenceItems.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-[var(--text-muted)]">
                {isEn
                  ? 'No research evidence yet. Run Internal Research or add a Manual Reference.'
                  : 'Chưa có bằng chứng nghiên cứu. Hãy chạy Nghiên cứu nội bộ hoặc thêm Tài liệu thủ công.'}
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {evidenceItems.map((ev: ResearchEvidence) => {
                const st = selectionMap.get(`EVIDENCE:${ev.id}`);
                const isSelected = st === 'SELECTED' || st === 'PINNED';
                const isExcluded = st === 'EXCLUDED';
                return (
                  <Card
                    key={ev.id}
                    className={
                      st === 'PINNED'
                        ? 'border-[var(--brand-primary)] ring-1 ring-[var(--brand-primary)]/40'
                        : isSelected
                          ? 'border-[var(--brand-accent)] ring-1 ring-[var(--brand-accent)]/30'
                          : isExcluded
                            ? 'border-dashed opacity-65'
                            : ''
                    }
                  >
                    <CardHeader className="pb-2">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <Badge variant="outline" className="font-mono text-[10px]">
                          {ev.providerCode}
                        </Badge>
                        <div className="flex flex-wrap gap-1">
                          {st === 'PINNED' && (
                            <Badge variant="mint" className="text-[10px]">
                              {isEn ? 'Pinned (Priority)' : 'Đã ghim (Ưu tiên)'}
                            </Badge>
                          )}
                          {isExcluded && (
                            <Badge variant="outline" className="border-amber-300 text-[10px] text-amber-700">
                              {isEn ? 'Excluded' : 'Đã loại'}
                            </Badge>
                          )}
                          <Badge
                            variant={ev.reliabilityStatus === 'VERIFIED_INTERNAL' ? 'mint' : 'outline'}
                            className="text-[10px]"
                          >
                            {ev.reliabilityStatus}
                          </Badge>
                        </div>
                      </div>
                      <CardTitle className="pt-1 text-sm">
                        {ev.sourceTitle ?? ev.sourceReference ?? ev.evidenceType}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-xs text-[var(--text-body)]">
                      <p className="line-clamp-3">{ev.contentSummary}</p>
                      {ev.sourceUrl && (
                        <a
                          href={ev.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--brand-primary)] hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" />
                          {isEn ? 'Source link' : 'Liên kết nguồn'}
                        </a>
                      )}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <Button
                          type="button"
                          size="sm"
                          variant={isSelected ? 'accent' : 'soft'}
                          onClick={() =>
                            void handleToggleSelection('EVIDENCE', ev.id, isSelected ? 'EXCLUDED' : 'SELECTED')
                          }
                        >
                          <Check className="mr-1 h-3 w-3" />
                          {isSelected ? (isEn ? 'Selected' : 'Đã chọn') : isEn ? 'Select' : 'Chọn'}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant={st === 'PINNED' ? 'primary' : 'soft'}
                          onClick={() =>
                            void handleToggleSelection('EVIDENCE', ev.id, st === 'PINNED' ? 'SELECTED' : 'PINNED')
                          }
                        >
                          <Pin className="mr-1 h-3 w-3" />
                          {st === 'PINNED' ? (isEn ? 'Pinned' : 'Đã ghim') : isEn ? 'Pin' : 'Ghim'}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant={isExcluded ? 'outline' : 'soft'}
                          onClick={() =>
                            void handleToggleSelection('EVIDENCE', ev.id, isExcluded ? 'SELECTED' : 'EXCLUDED')
                          }
                        >
                          {isExcluded ? (isEn ? 'Restore' : 'Khôi phục') : isEn ? 'Exclude' : 'Loại bỏ'}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="soft"
                          onClick={() => setDetailEvidence(ev)}
                        >
                          <Eye className="mr-1 h-3 w-3" />
                          {isEn ? 'Details' : 'Chi tiết'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          <MarketIntelligencePanel
            scope={scope}
            campaignId={campaignId}
            mode={mode}
            locale={locale}
            onEvidenceUpdated={() => void evidenceQuery.refetch()}
          />
        </div>
      </div>

      {/* Persistent Selection Sidebar */}
      <div className="space-y-4 lg:col-span-4">
        <Card className="sticky top-4 border-[var(--brand-accent)]/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">
              {isEn ? 'Selected Research Context' : 'Ngữ cảnh Nghiên cứu đã chọn'}
            </CardTitle>
            <CardDescription>
              {isEn
                ? 'Only selected & pinned items will be passed to AI as L6 reference material.'
                : 'Chỉ các mục đã chọn/ghim mới được đưa vào AI ở tầng L6.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
                <p className="text-[11px] text-[var(--text-muted)]">{isEn ? 'Selected' : 'Đã chọn'}</p>
                <p className="text-lg font-bold text-[var(--text-primary)]">{selectedCount}</p>
              </div>
              <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
                <p className="text-[11px] text-[var(--text-muted)]">{isEn ? 'Pinned' : 'Đã ghim'}</p>
                <p className="text-lg font-bold text-[var(--text-primary)]">{pinnedCount}</p>
              </div>
            </div>

            <Button
              type="button"
              variant="primary"
              className="w-full"
              disabled={!currentBrief || !session}
              onClick={() => setPreviewOpen(true)}
            >
              {isEn ? 'Review Creative Context & Continue →' : 'Xem trước Ngữ cảnh & Tiếp tục →'}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Manual Reference Dialog */}
      <Dialog open={manualOpen} onOpenChange={setManualOpen}>
        <DialogHeader>
          <DialogTitle>{isEn ? 'Add Manual Research Reference' : 'Thêm Tài liệu Nghiên cứu Thủ công'}</DialogTitle>
          <DialogDescription>
            {isEn
              ? 'User-provided references are marked unverified and never override Brand Governance.'
              : 'Tài liệu do người dùng nhập được gắn nhãn chưa kiểm chứng và không thể ghi đè Brand Governance.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={(e) => void handleAddManual(e)} className="mt-3 space-y-3 text-xs">
          <div className="space-y-1">
            <label className="font-semibold">{isEn ? 'Title *' : 'Tiêu đề *'}</label>
            <Input
              value={manualTitle}
              onChange={(e) => setManualTitle(e.target.value)}
              placeholder={isEn ? 'e.g. Valentine unboxing reel reference' : 'Ví dụ: Video unboxing quà Valentine'}
              required
            />
          </div>
          <div className="space-y-1">
            <label className="font-semibold">{isEn ? 'Observation / Summary *' : 'Tóm tắt quan sát *'}</label>
            <textarea
              rows={3}
              value={manualSummary}
              onChange={(e) => setManualSummary(e.target.value)}
              required
              className="w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="font-semibold">{isEn ? 'Source URL (HTTPS optional)' : 'Liên kết nguồn (HTTPS tùy chọn)'}</label>
            <Input
              type="url"
              value={manualUrl}
              onChange={(e) => {
                setManualUrl(e.target.value);
                if (manualUrlError) setManualUrlError(null);
              }}
              placeholder="https://..."
            />
            {manualUrlError && (
              <p className="text-[11px] text-red-600">{manualUrlError}</p>
            )}
          </div>
          <div className="space-y-1">
            <label className="font-semibold">{isEn ? 'Note (optional)' : 'Ghi chú (tùy chọn)'}</label>
            <Input value={manualNote} onChange={(e) => setManualNote(e.target.value)} />
          </div>
          <DialogFooter>
            <Button type="button" variant="soft" onClick={() => setManualOpen(false)}>
              {isEn ? 'Cancel' : 'Hủy'}
            </Button>
            <Button type="submit" variant="primary" disabled={mutations.addManualReference.isPending}>
              {mutations.addManualReference.isPending && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
              {isEn ? 'Save Reference' : 'Lưu tài liệu'}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Evidence Detail Dialog */}
      <Dialog open={Boolean(detailEvidence)} onOpenChange={(v) => !v && setDetailEvidence(null)}>
        {detailEvidence && (
          <>
            <DialogHeader>
              <DialogTitle>{detailEvidence.sourceTitle ?? detailEvidence.evidenceType}</DialogTitle>
              <DialogDescription>
                {detailEvidence.providerCode} · {detailEvidence.reliabilityStatus}
              </DialogDescription>
            </DialogHeader>
            <div className="mt-3 space-y-2 text-xs text-[var(--text-body)]">
              <p>{detailEvidence.contentSummary}</p>
              {detailEvidence.sourceUrl && (
                <p>
                  <a
                    href={detailEvidence.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--brand-primary)] hover:underline"
                  >
                    <ExternalLink className="h-3 w-3" />
                    {detailEvidence.sourceUrl}
                  </a>
                </p>
              )}
              <pre className="max-h-40 overflow-auto rounded bg-[var(--bg-canvas)] p-2 text-[11px]">
                {JSON.stringify(detailEvidence.rawMetadata, null, 2)}
              </pre>
            </div>
            <DialogFooter className="mt-3">
              <Button type="button" variant="soft" onClick={() => setDetailEvidence(null)}>
                <X className="mr-1 h-3 w-3" />
                {isEn ? 'Close' : 'Đóng'}
              </Button>
            </DialogFooter>
          </>
        )}
      </Dialog>

      {/* Creative Context Preview Dialog */}
      <CreativeContextPreviewDialog
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        scope={scope}
        campaignId={campaignId}
        briefId={currentBrief?.id}
        locale={locale}
        onSnapshotCreated={onContextReadyForStrategy}
      />
    </div>
  );
}
