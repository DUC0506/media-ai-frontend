'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Lock,
  PenSquare,
  Play,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useLocale } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { humanizeChannel } from '@/lib/i18n/human-labels';
import {
  useApproveContentPlan,
  useContentPlans,
  useDeleteContentPlanItem,
  useGenerateContentPlan,
  useProduceContentPlan,
  useRetryContentPlanItem,
  useUpdateContentPlanItem,
} from '../hooks/use-content-plan';
import type { CreativeConcept } from '../types/campaign.types';
import type { ContentPlanItemView, ContentPlanProductionMode } from '../types/content-plan.types';

interface ContentPlanPanelProps {
  scope: BrandScope;
  campaignId: string;
  concepts: CreativeConcept[];
  hasStrategy: boolean;
  onGoToConcepts: () => void;
}

const CHANNEL_OPTIONS = ['FACEBOOK', 'INSTAGRAM', 'TIKTOK'] as const;
const FORMAT_OPTIONS = ['CAPTION', 'STORYTELLING', 'AD_COPY'] as const;
const VISUAL_COUNT_OPTIONS = [0, 1, 2, 3, 4] as const;

const DURATION_PRESETS = [
  { id: '1w', days: 6, viLabel: '1 tuần', enLabel: '1 week' },
  { id: '2w', days: 13, viLabel: '2 tuần', enLabel: '2 weeks' },
  { id: '1m', days: 29, viLabel: '1 tháng', enLabel: '1 month' },
  { id: '3m', days: 89, viLabel: '3 tháng', enLabel: '3 months' },
] as const;

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDaysToIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + days);
  return toIsoDate(dt);
}

function daysBetweenInclusive(startIso: string, endIso: string): number {
  const s = new Date(startIso);
  const e = new Date(endIso);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e < s) return 1;
  return Math.max(1, Math.round((e.getTime() - s.getTime()) / 86_400_000) + 1);
}

function humanizeFormat(format: string, isEn: boolean): string {
  switch (format) {
    case 'CAPTION':
      return isEn ? 'Short Post' : 'Bài đăng ngắn';
    case 'STORYTELLING':
      return isEn ? 'Storytelling' : 'Bài kể chuyện';
    case 'AD_COPY':
      return isEn ? 'Sales / Ad Copy' : 'Bài bán hàng';
    case 'VIDEO_SCRIPT':
      return isEn ? 'Video Script' : 'Kịch bản Video';
    default:
      return format;
  }
}

function humanizePlanStatus(status: string, isEn: boolean): string {
  switch (status) {
    case 'DRAFT':
      return isEn ? 'Draft' : 'Bản nháp';
    case 'APPROVED':
      return isEn ? 'Approved' : 'Đã duyệt';
    case 'IN_PRODUCTION':
      return isEn ? 'In Production' : 'Đang sản xuất';
    case 'COMPLETED':
      return isEn ? 'Completed' : 'Hoàn tất';
    default:
      return status;
  }
}

function humanizeItemStatus(status: string, isEn: boolean): string {
  switch (status) {
    case 'PLANNED':
      return isEn ? 'Planned' : 'Dự kiến';
    case 'APPROVED':
      return isEn ? 'Ready' : 'Sẵn sàng';
    case 'PRODUCING':
      return isEn ? 'AI Writing...' : 'AI đang tạo';
    case 'WAITING_APPROVAL':
      return isEn ? 'Waiting Approval' : 'Chờ duyệt';
    case 'PRODUCED':
      return isEn ? 'Produced' : 'Đã tạo';
    case 'SCHEDULED':
      return isEn ? 'Scheduled' : 'Đã lên lịch';
    case 'FAILED':
      return isEn ? 'Failed' : 'Lỗi';
    default:
      return status;
  }
}

function toLocalDateTimeInput(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
}

function buildStudioSlotHref(campaignId: string, planId: string, item: ContentPlanItemView): string {
  const params = new URLSearchParams({
    planId,
    planItemId: item.id,
    plannedPublishAt: item.plannedPublishAt,
    conceptId: item.conceptId,
    channel: item.channel,
    formatType: item.formatType,
    includeVisual: item.includeVisual ? '1' : '0',
    visualCount: String(item.visualCount ?? (item.includeVisual ? 1 : 0)),
    slotOrder: String(item.slotOrder),
  });
  if (item.angleNote) {
    params.set('note', item.angleNote);
  }
  return `/campaigns/${campaignId}/studio?${params.toString()}`;
}

export function ContentPlanPanel({
  scope,
  campaignId,
  concepts,
  hasStrategy,
  onGoToConcepts,
}: ContentPlanPanelProps) {
  const locale = useLocale();
  const isEn = locale === 'en';

  const selectedConcepts = React.useMemo(
    () => concepts.filter((c) => c.selected),
    [concepts]
  );
  const conceptById = React.useMemo(() => {
    const map = new Map<string, CreativeConcept>();
    for (const c of concepts) map.set(c.id, c);
    return map;
  }, [concepts]);

  const [startDate, setStartDate] = React.useState<string>(() => {
    const tmr = new Date();
    tmr.setDate(tmr.getDate() + 1);
    return toIsoDate(tmr);
  });
  const [endDate, setEndDate] = React.useState<string>(() => {
    const end = new Date();
    end.setDate(end.getDate() + 14);
    return toIsoDate(end);
  });
  const [postsPerWeek, setPostsPerWeek] = React.useState<number>(3);
  const [selectedChannels, setSelectedChannels] = React.useState<string[]>(['FACEBOOK', 'INSTAGRAM']);
  const [selectedFormats, setSelectedFormats] = React.useState<string[]>(['CAPTION', 'STORYTELLING']);
  const [visualCount, setVisualCount] = React.useState<number>(1);
  const [productionMode, setProductionMode] = React.useState<ContentPlanProductionMode>('BATCH');
  const [leadDays, setLeadDays] = React.useState(3);

  const plansQuery = useContentPlans(scope, campaignId);
  const generateMutation = useGenerateContentPlan(scope, campaignId);
  const updateItemMutation = useUpdateContentPlanItem(scope, campaignId);
  const deleteItemMutation = useDeleteContentPlanItem(scope, campaignId);
  const approveMutation = useApproveContentPlan(scope, campaignId);
  const produceMutation = useProduceContentPlan(scope, campaignId);
  const retryItemMutation = useRetryContentPlanItem(scope, campaignId);

  const activePlanDetail = plansQuery.data?.[0] ?? null;

  const estimatedPostCount = React.useMemo(() => {
    const days = daysBetweenInclusive(startDate, endDate);
    return Math.min(60, Math.max(1, Math.round((days / 7) * Math.max(1, postsPerWeek))));
  }, [startDate, endDate, postsPerWeek]);

  const toggleInList = (list: string[], val: string, setter: (next: string[]) => void) => {
    if (list.includes(val)) {
      if (list.length > 1) setter(list.filter((x) => x !== val));
    } else {
      setter([...list, val]);
    }
  };

  if (!hasStrategy || selectedConcepts.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-start justify-between gap-3 p-6 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              {isEn
                ? 'Select & approve Creative Concepts first'
                : 'Hãy chọn các Creative Concept ở Bước 2 trước'}
            </p>
            <p className="text-xs text-[var(--text-body)]">
              {isEn
                ? 'Content Plan locks your chosen Strategy & Concepts so every post stays 100% on-brief.'
                : 'Content Plan sẽ phân bổ các Concept bạn đã chọn thành lịch đăng cụ thể theo thời lượng chiến dịch.'}
            </p>
          </div>
          <Button type="button" variant="primary" size="sm" onClick={onGoToConcepts}>
            {isEn ? 'Go to Step 2: Concepts' : 'Quay lại Bước 2: Chọn Concept'}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Instant 0-Credit Draft Generator */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <CalendarClock className="h-4 w-4 text-[var(--brand-accent)]" />
            {isEn
              ? 'Step 3: Content Plan (Free & Instant)'
              : 'Bước 3: Lập kế hoạch nội dung (Miễn phí · Tức thì)'}
          </CardTitle>
          <CardDescription className="text-xs">
            {isEn
              ? `Distribute ${selectedConcepts.length} selected concept(s) across your campaign timeline (0 AI credits).`
              : `Phân bổ ${selectedConcepts.length} Concept đã chọn vào lịch đăng theo thời lượng chiến dịch (0 điểm AI).`}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-xs">
          {/* Row 1: Flexible Date Range + Posts per Week */}
          <div className="grid gap-4 md:grid-cols-12">
            <div className="space-y-1.5 md:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="font-medium text-[var(--text-primary)]">
                  {isEn ? 'Campaign timeframe' : 'Thời lượng kế hoạch'}
                </label>
                <div className="flex flex-wrap gap-1">
                  {DURATION_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setEndDate(addDaysToIso(startDate, preset.days))}
                      className="rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 text-[11px] text-[var(--text-body)] hover:border-[var(--brand-primary)] cursor-pointer"
                    >
                      {isEn ? preset.enLabel : preset.viLabel}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    const nextStart = e.target.value;
                    setStartDate(nextStart);
                    if (endDate < nextStart) setEndDate(nextStart);
                  }}
                  className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                />
                <input
                  type="date"
                  value={endDate}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5 md:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="font-medium text-[var(--text-primary)]">
                  {isEn ? 'Posts per week' : 'Tần suất (bài / tuần)'}
                </label>
                <div className="flex gap-1">
                  {[2, 3, 5, 7].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setPostsPerWeek(n)}
                      className={`rounded-[6px] border px-2 py-0.5 text-[11px] cursor-pointer ${
                        postsPerWeek === n
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-body)]'
                      }`}
                    >
                      {n}/tuần
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={14}
                  value={postsPerWeek}
                  onChange={(e) =>
                    setPostsPerWeek(Math.min(14, Math.max(1, Number(e.target.value) || 1)))
                  }
                  className="h-9 w-24 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-mono"
                />
                <span className="text-[11px] text-[var(--text-muted)]">
                  {isEn
                    ? `~${estimatedPostCount} total posts across ${daysBetweenInclusive(startDate, endDate)} days`
                    : `Dự kiến ~${estimatedPostCount} bài viết trong ${daysBetweenInclusive(startDate, endDate)} ngày`}
                </span>
              </div>
            </div>
          </div>

          {/* Row 2: Channels & Formats */}
          <div className="grid gap-4 md:grid-cols-12">
            <div className="space-y-1.5 md:col-span-5">
              <label className="font-medium text-[var(--text-primary)]">
                {isEn ? 'Channels' : 'Kênh đăng'}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {CHANNEL_OPTIONS.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => toggleInList(selectedChannels, ch, setSelectedChannels)}
                    className={`rounded-[8px] border px-2.5 py-1.5 text-[11px] font-medium cursor-pointer ${
                      selectedChannels.includes(ch)
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-body)]'
                    }`}
                  >
                    {humanizeChannel(ch, locale)}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 md:col-span-7">
              <label className="font-medium text-[var(--text-primary)]">
                {isEn ? 'Post formats' : 'Loại bài viết'}
              </label>
              <div className="flex flex-wrap items-center gap-1.5">
                {FORMAT_OPTIONS.map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => toggleInList(selectedFormats, fmt, setSelectedFormats)}
                    className={`rounded-[8px] border px-2.5 py-1.5 text-[11px] cursor-pointer ${
                      selectedFormats.includes(fmt)
                        ? 'border-[var(--brand-accent)] bg-[var(--brand-accent)]/15 font-semibold text-[var(--text-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]'
                    }`}
                  >
                    {humanizeFormat(fmt, isEn)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Row 3: Customizable image count (0..4) & Submit */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-primary)]">
              <span className="font-medium">
                {isEn ? 'Images per post:' : 'Số ảnh mỗi bài:'}
              </span>
              <div className="flex flex-wrap gap-1">
                {VISUAL_COUNT_OPTIONS.map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setVisualCount(cnt)}
                    className={`cursor-pointer rounded-[8px] border px-2.5 py-1 text-[11px] font-medium ${
                      visualCount === cnt
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-body)]'
                    }`}
                  >
                    {cnt === 0
                      ? isEn
                        ? '0 (Text only)'
                        : '0 (Chỉ chữ)'
                      : isEn
                        ? `${cnt} img`
                        : `${cnt} ảnh`}
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-[var(--text-muted)]">
                · ~{estimatedPostCount * (2 + visualCount * 4)} credits
              </span>
            </div>

            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={generateMutation.isPending}
              onClick={() =>
                void generateMutation.mutateAsync({
                  startDate,
                  endDate,
                  postsPerWeek,
                  channels: selectedChannels,
                  formats: selectedFormats,
                  includeVisual: visualCount > 0,
                  visualCount,
                  recurringWeekly: false,
                })
              }
            >
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              {isEn
                ? `Generate Plan (~${estimatedPostCount} posts · Free)`
                : `Lập kế hoạch ngay (~${estimatedPostCount} bài · Miễn phí)`}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Unobtrusive Concept Health Warning (only when concepts are running low) */}
      {activePlanDetail?.conceptHealth?.refreshRecommended && (
        <Card className="border-amber-300 bg-amber-50/70">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  {isEn
                    ? 'Selected concepts have high usage — consider adding fresh concepts'
                    : 'Các Concept hiện tại đã được phân bổ nhiều lần — nên bổ sung Concept mới để tránh lặp ý'}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activePlanDetail.conceptHealth.concepts.map((cu) => (
                  <Badge
                    key={cu.conceptId}
                    variant={cu.exhausted ? 'apricot' : 'outline'}
                    className="max-w-[240px] truncate text-[11px]"
                    title={cu.title}
                  >
                    {cu.title}: {cu.usedCount}/{cu.maxRecommendedUses}
                  </Badge>
                ))}
              </div>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={onGoToConcepts}>
              {isEn ? 'Add Concepts' : 'Quay lại Bước 2: Bổ sung Concept'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Active Content Plan Table & Production Choices */}
      {activePlanDetail && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="flex flex-wrap items-center gap-2 text-base">
                  <Lock className="h-4 w-4 text-emerald-600" />
                  {activePlanDetail.plan.title}
                </CardTitle>
                <CardDescription className="text-xs">
                  {activePlanDetail.totalItems} {isEn ? 'posts' : 'bài đăng'} ·{' '}
                  {activePlanDetail.plan.startDate} → {activePlanDetail.plan.endDate} ·{' '}
                  {isEn ? 'Estimated AI cost:' : 'Ước tính:'}{' '}
                  <strong>{activePlanDetail.estimatedCredits} credits</strong>
                </CardDescription>
              </div>
              <Badge variant="outline">
                {humanizePlanStatus(activePlanDetail.plan.status, isEn)}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              {activePlanDetail.items.map((item) => {
                const concept = conceptById.get(item.conceptId);
                const isDraft = activePlanDetail.plan.status === 'DRAFT';

                return (
                  <div
                    key={item.id}
                    className="flex flex-col gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[11px] font-semibold text-[var(--text-muted)]">
                          #{item.slotOrder}
                        </span>
                        {isDraft ? (
                          <input
                            type="datetime-local"
                            defaultValue={toLocalDateTimeInput(item.plannedPublishAt)}
                            onBlur={(e) => {
                              const val = e.target.value;
                              if (!val) return;
                              const dt = new Date(val);
                              if (Number.isNaN(dt.getTime())) return;
                              const nextIso = dt.toISOString();
                              if (nextIso === item.plannedPublishAt) return;
                              void updateItemMutation.mutateAsync({
                                planId: activePlanDetail.plan.id,
                                itemId: item.id,
                                payload: {
                                  conceptId: item.conceptId,
                                  channel: item.channel,
                                  formatType: item.formatType,
                                  includeVisual: item.includeVisual,
                                  plannedPublishAt: nextIso,
                                },
                              });
                            }}
                            className="h-6 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 font-mono text-[11px]"
                            title={isEn ? 'Edit planned publish time' : 'Chỉnh sửa ngày giờ đăng'}
                          />
                        ) : (
                          <Badge variant="outline" className="text-[11px]">
                            {new Date(item.plannedPublishAt).toLocaleString(locale)}
                          </Badge>
                        )}
                        {isDraft ? (
                          <select
                            value={item.channel}
                            onChange={(e) =>
                              void updateItemMutation.mutateAsync({
                                planId: activePlanDetail.plan.id,
                                itemId: item.id,
                                payload: {
                                  conceptId: item.conceptId,
                                  channel: e.target.value,
                                  formatType: item.formatType,
                                  includeVisual: item.includeVisual,
                                },
                              })
                            }
                            className="h-6 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 text-[11px]"
                          >
                            {CHANNEL_OPTIONS.map((ch) => (
                              <option key={ch} value={ch}>
                                {humanizeChannel(ch, locale)}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <Badge variant="outline">{humanizeChannel(item.channel, locale)}</Badge>
                        )}
                        {isDraft ? (
                          <select
                            value={item.formatType}
                            onChange={(e) =>
                              void updateItemMutation.mutateAsync({
                                planId: activePlanDetail.plan.id,
                                itemId: item.id,
                                payload: {
                                  conceptId: item.conceptId,
                                  channel: item.channel,
                                  formatType: e.target.value,
                                  includeVisual: item.includeVisual,
                                },
                              })
                            }
                            className="h-6 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 text-[11px]"
                          >
                            {FORMAT_OPTIONS.map((fmt) => (
                              <option key={fmt} value={fmt}>
                                {humanizeFormat(fmt, isEn)}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <Badge variant="outline">{humanizeFormat(item.formatType, isEn)}</Badge>
                        )}
                        {isDraft ? (
                          <select
                            value={item.visualCount ?? (item.includeVisual ? 1 : 0)}
                            onChange={(e) => {
                              const cnt = Number(e.target.value);
                              void updateItemMutation.mutateAsync({
                                planId: activePlanDetail.plan.id,
                                itemId: item.id,
                                payload: {
                                  conceptId: item.conceptId,
                                  channel: item.channel,
                                  formatType: item.formatType,
                                  includeVisual: cnt > 0,
                                  visualCount: cnt,
                                },
                              });
                            }}
                            className="h-6 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 text-[11px]"
                            title={isEn ? 'Images for this post' : 'Số ảnh cho bài này'}
                          >
                            {VISUAL_COUNT_OPTIONS.map((cnt) => (
                              <option key={cnt} value={cnt}>
                                {cnt === 0
                                  ? isEn
                                    ? 'Text only'
                                    : '0 ảnh (Chỉ chữ)'
                                  : isEn
                                    ? `${cnt} img (${item.aspectRatio ?? '4:5'})`
                                    : `${cnt} ảnh (${item.aspectRatio ?? '4:5'})`}
                              </option>
                            ))}
                          </select>
                        ) : (
                          (item.visualCount ?? (item.includeVisual ? 1 : 0)) > 0 && (
                            <Badge variant="mint">
                              {isEn
                                ? `${item.visualCount ?? 1} img (${item.aspectRatio ?? '4:5'})`
                                : `Kèm ${item.visualCount ?? 1} ảnh (${item.aspectRatio ?? '4:5'})`}
                            </Badge>
                          )
                        )}
                        <Badge
                          variant={
                            item.creativeItemId
                              ? 'mint'
                              : item.status === 'FAILED'
                                ? 'danger'
                                : 'apricot'
                          }
                        >
                          {item.creativeItemId
                            ? isEn
                              ? 'Post Created'
                              : 'Đã tạo bài'
                            : humanizeItemStatus(item.status, isEn)}
                        </Badge>
                      </div>
                      <p className="text-xs font-semibold text-[var(--text-primary)]">
                        Concept: {concept?.title ?? item.conceptId}
                      </p>
                      {item.angleNote && (
                        <p className="line-clamp-2 text-[11px] text-[var(--text-body)]">
                          {item.angleNote}
                        </p>
                      )}
                      {item.status === 'FAILED' && item.lastError && (
                        <p className="text-[11px] font-medium text-rose-600">
                          {isEn ? 'Error:' : 'Lỗi:'} {item.lastError}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {item.status === 'FAILED' && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={retryItemMutation.isPending}
                          onClick={() =>
                            void retryItemMutation.mutateAsync({
                              planId: activePlanDetail.plan.id,
                              itemId: item.id,
                            })
                          }
                          className="h-7 border-rose-300 text-[11px] text-rose-700 hover:bg-rose-50"
                        >
                          <RotateCcw className="mr-1 h-3 w-3" />
                          {isEn ? 'Retry' : 'Thử lại'}
                        </Button>
                      )}
                      {item.creativeItemId ? (
                        <Link
                          href={`/campaigns/${campaignId}/studio?itemId=${item.creativeItemId}&plannedPublishAt=${encodeURIComponent(item.plannedPublishAt)}`}
                        >
                          <Button type="button" size="sm" variant="soft" className="h-7 text-[11px]">
                            <ExternalLink className="mr-1 h-3 w-3" />
                            {isEn ? 'View in Studio' : 'Xem bài trong Studio'}
                          </Button>
                        </Link>
                      ) : (
                        <Link href={buildStudioSlotHref(campaignId, activePlanDetail.plan.id, item)}>
                          <Button type="button" size="sm" variant="outline" className="h-7 text-[11px]">
                            <PenSquare className="mr-1 h-3 w-3" />
                            {isEn ? 'Create in Studio' : 'Mở Studio tạo bài'}
                          </Button>
                        </Link>
                      )}
                      {isDraft && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            void deleteItemMutation.mutateAsync({
                              planId: activePlanDetail.plan.id,
                              itemId: item.id,
                            })
                          }
                          className="h-7 px-2 text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      {item.workflowRunId && (
                        <Link href="/workflows">
                          <Button type="button" size="sm" variant="soft" className="h-7 text-[11px]">
                            <ExternalLink className="mr-1 h-3 w-3" />
                            {isEn ? 'Run Trace' : 'Tiến trình'}
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Approve & Two Production Paths Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              {activePlanDetail.plan.status === 'DRAFT' ? (
                <>
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="prodMode"
                        checked={productionMode === 'BATCH'}
                        onChange={() => setProductionMode('BATCH')}
                      />
                      <span>{isEn ? 'Produce all immediately' : 'Sản xuất toàn bộ ngay'}</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="prodMode"
                        checked={productionMode === 'SCHEDULED_LEAD_TIME'}
                        onChange={() => setProductionMode('SCHEDULED_LEAD_TIME')}
                      />
                      <span className="flex items-center gap-1">
                        {isEn ? 'Auto-produce' : 'Tự động tạo trước ngày đăng'}
                        <input
                          type="number"
                          min={1}
                          max={14}
                          value={leadDays}
                          onChange={(e) =>
                            setLeadDays(Math.min(14, Math.max(1, Number(e.target.value) || 1)))
                          }
                          className="mx-1 h-6 w-12 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1 text-center font-mono text-[11px]"
                        />
                        {isEn ? 'days before publish' : 'ngày'}
                      </span>
                    </label>
                  </div>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    disabled={approveMutation.isPending}
                    onClick={() =>
                      void approveMutation.mutateAsync({
                        planId: activePlanDetail.plan.id,
                        payload: { productionMode, leadDays },
                      })
                    }
                  >
                    <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                    {isEn ? 'Approve Content Plan' : 'Duyệt kế hoạch'}
                  </Button>
                </>
              ) : (
                <>
                  <span className="text-xs text-[var(--text-body)]">
                    {isEn
                      ? 'Create & edit posts slot-by-slot in Studio, or run Automated Production (pauses at Approvals).'
                      : 'Bạn có thể mở Studio để viết & chỉnh ảnh từng bài, hoặc để AI tự động sản xuất toàn bộ (dừng ở Hàng chờ duyệt).'}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/campaigns/${campaignId}/studio?planId=${activePlanDetail.plan.id}`}>
                      <Button type="button" variant="outline" size="sm">
                        <PenSquare className="mr-1.5 h-3.5 w-3.5" />
                        {isEn ? 'Open Studio' : 'Mở Studio tạo từng bài'}
                      </Button>
                    </Link>
                    <Link href="/approvals">
                      <Button type="button" variant="outline" size="sm">
                        {isEn ? 'Approvals Queue' : 'Hàng chờ duyệt'}
                      </Button>
                    </Link>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={produceMutation.isPending}
                      onClick={() => void produceMutation.mutateAsync(activePlanDetail.plan.id)}
                    >
                      <Play className="mr-1.5 h-3.5 w-3.5" />
                      {isEn ? 'Run Automated Production' : 'Chạy AI tự động theo kế hoạch'}
                    </Button>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
