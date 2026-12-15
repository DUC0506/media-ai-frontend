'use client';

import * as React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CheckSquare,
  ExternalLink,
  Send,
  ShieldCheck,
  Workflow,
  XCircle,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { BrandSelectionGuard } from '@/features/brand-brain/components/provenance-badge';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useBrandCreativeItems, useCampaigns } from '@/features/campaigns/hooks/use-campaigns';
import { formatVariantLabel, getLatestRevision } from '@/features/campaigns/lib/studio-item-helpers';
import { campaignService } from '@/features/campaigns/services/campaign.service';
import type { CreativeItem } from '@/features/campaigns/types/campaign.types';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { useWorkflowRuns } from '@/features/workflows/hooks/use-workflows';
import { ApiError } from '@/lib/api/api-error';
import { queryKeys } from '@/lib/api/query-keys';
import {
  humanizeApprovalStatus,
  humanizeChannel,
  humanizeCreativeStatus,
} from '@/lib/i18n/human-labels';
import { notify } from '@/stores/notification.store';
import { useStudioItemsStore } from '@/stores/studio-items.store';
import { useUiStore } from '@/stores/ui.store';
import {
  useApprovalHistory,
  useApproveStep,
  useMarkReadyToPublish,
  useRecordRightsClearance,
  useRejectStep,
  useStartQcRun,
  useSubmitForApproval,
} from '../hooks/use-approvals';
import { ApprovalWorkflowsPanel } from './approval-workflows-panel';
import { FeedbackEventsPanel } from './feedback-events-panel';
import { QcScorecardPanel } from './qc-scorecard-panel';

function ApprovalsContent({ scope }: { scope: BrandScope }) {
  const t = useTranslations('approvals');
  const locale = useLocale();
  const advancedMode = useUiStore((s) => s.advancedMode);
  const hydrate = useStudioItemsStore((s) => s.hydrate);
  const itemsByCampaign = useStudioItemsStore((s) => s.itemsByCampaign);

  React.useEffect(() => {
    hydrate();
  }, [hydrate]);

  const brandItemsQuery = useBrandCreativeItems(scope);
  const campaignsQuery = useCampaigns(scope);
  const workflowRunsQuery = useWorkflowRuns(scope);
  const waitingWorkflowRuns = React.useMemo(
    () => (workflowRunsQuery.data?.items ?? []).filter((r) => r.status === 'WAITING_APPROVAL'),
    [workflowRunsQuery.data?.items]
  );
  const campaigns = React.useMemo(
    () => campaignsQuery.data?.content ?? [],
    [campaignsQuery.data?.content]
  );
  const campaignNameById = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const c of campaigns) {
      map.set(c.id, c.name);
    }
    return map;
  }, [campaigns]);

  const studioItems = React.useMemo(() => {
    const map = new Map<string, CreativeItem>();
    for (const item of Object.values(itemsByCampaign).flat()) {
      if (item.brandId === scope.brandId) {
        map.set(item.id, item);
      }
    }
    for (const item of brandItemsQuery.data?.content ?? []) {
      map.set(item.id, item);
    }
    return Array.from(map.values());
  }, [brandItemsQuery.data?.content, itemsByCampaign, scope.brandId]);

  const [campaignFilter, setCampaignFilter] = React.useState<string>('ALL');
  const [statusFilter, setStatusFilter] = React.useState<'ALL' | 'IN_REVIEW' | 'DRAFT' | 'APPROVED'>(
    'ALL'
  );
  const [selectedItemId, setSelectedItemId] = React.useState('');
  const [previewExpanded, setPreviewExpanded] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<'queue' | 'qc' | 'feedback'>('queue');
  const [stepComment, setStepComment] = React.useState('');
  const [readyMessage, setReadyMessage] = React.useState<string | null>(null);

  const getStatusBucket = (status: string): 'IN_REVIEW' | 'APPROVED' | 'DRAFT' => {
    if (status === 'IN_REVIEW' || status === 'PENDING_APPROVAL') return 'IN_REVIEW';
    if (status === 'APPROVED' || status === 'READY_TO_PUBLISH') return 'APPROVED';
    return 'DRAFT';
  };

  const campaignOptions = React.useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ id: string; name: string }> = [];
    for (const c of campaigns) {
      seen.add(c.id);
      list.push({ id: c.id, name: c.name });
    }
    for (const it of studioItems) {
      if (it.campaignId && !seen.has(it.campaignId)) {
        seen.add(it.campaignId);
        list.push({ id: it.campaignId, name: it.campaignId });
      }
    }
    return list;
  }, [campaigns, studioItems]);

  const campaignScopedItems = React.useMemo(
    () =>
      campaignFilter === 'ALL'
        ? studioItems
        : studioItems.filter((it) => it.campaignId === campaignFilter),
    [studioItems, campaignFilter]
  );

  const statusCounts = React.useMemo(() => {
    let inReview = 0;
    let draft = 0;
    let approved = 0;
    for (const it of campaignScopedItems) {
      const bucket = getStatusBucket(it.status);
      if (bucket === 'IN_REVIEW') inReview += 1;
      else if (bucket === 'APPROVED') approved += 1;
      else draft += 1;
    }
    return {
      ALL: campaignScopedItems.length,
      IN_REVIEW: inReview,
      DRAFT: draft,
      APPROVED: approved,
    };
  }, [campaignScopedItems]);

  const filteredItems = React.useMemo(() => {
    const rank: Record<'IN_REVIEW' | 'DRAFT' | 'APPROVED', number> = {
      IN_REVIEW: 0,
      DRAFT: 1,
      APPROVED: 2,
    };
    return campaignScopedItems
      .filter((it) => statusFilter === 'ALL' || getStatusBucket(it.status) === statusFilter)
      .slice()
      .sort((a, b) => rank[getStatusBucket(a.status)] - rank[getStatusBucket(b.status)]);
  }, [campaignScopedItems, statusFilter]);

  const activeItemId =
    (selectedItemId && filteredItems.some((it) => it.id === selectedItemId)
      ? selectedItemId
      : filteredItems[0]?.id) || '';
  const selectedItem = filteredItems.find((it) => it.id === activeItemId) ?? null;
  const revisionNo = selectedItem?.currentRevisionNo ?? 1;

  const historyQuery = useApprovalHistory(scope, activeItemId || null);
  const revisionsQuery = useQuery({
    queryKey: queryKeys.studio.revisions(scope.brandId, selectedItem?.id ?? 'none'),
    queryFn: () => campaignService.listRevisions(scope, selectedItem!.id),
    enabled: Boolean(selectedItem?.id),
    retry: false,
  });

  const submitMutation = useSubmitForApproval(scope, { silentError: true });
  const startQcMutation = useStartQcRun(scope);
  const approveMutation = useApproveStep(scope);
  const rejectMutation = useRejectStep(scope);
  const markReadyMutation = useMarkReadyToPublish(scope, { silentError: true });
  const recordRightsMutation = useRecordRightsClearance(scope);

  const handleSelectItem = (id: string) => {
    setSelectedItemId(id);
    setPreviewExpanded(false);
    setReadyMessage(null);
  };

  const handleSubmitForApproval = async () => {
    if (!activeItemId) return;
    setReadyMessage(null);
    try {
      await submitMutation.mutateAsync({ itemId: activeItemId, revisionNo });
    } catch (err) {
      if (err instanceof ApiError && /qc run is required/i.test(err.message)) {
        try {
          const qcResult = await startQcMutation.mutateAsync({
            itemId: activeItemId,
            revNo: revisionNo,
            payload: {
              executionMode: 'DETERMINISTIC_ONLY',
              checkTypes: ['VIETNAMESE_COPY', 'CHANNEL_SPEC', 'BRAND_GOVERNANCE'],
            },
          });
          const hasUnresolvedBlock = qcResult.findings.some(
            (f) => f.severity === 'BLOCK' && f.outcome !== 'PASS'
          );
          const qcPassing =
            (qcResult.run.status === 'PASSED' ||
              qcResult.run.status === 'PASSED_WITH_WARNINGS') &&
            !hasUnresolvedBlock;
          if (!qcPassing) {
            notify.error(
              t('title'),
              isEn
                ? 'Quality Check found blocking issues. Please review the Quality Check tab before submitting.'
                : 'Kiểm tra chất lượng phát hiện lỗi cần sửa. Vui lòng xem chi tiết ở tab Kiểm tra chất lượng.'
            );
            setActiveTab('qc');
            return;
          }
          await submitMutation.mutateAsync({ itemId: activeItemId, revisionNo });
          notify.success(
            t('title'),
            isEn
              ? 'Quality Check passed and post submitted for approval.'
              : 'Đã tự động kiểm tra chất lượng và gửi duyệt thành công.'
          );
        } catch (qcErr) {
          notify.error(
            t('title'),
            qcErr instanceof ApiError ? qcErr.message : 'Unable to run QC & submit for approval'
          );
        }
        return;
      }
      notify.error(t('title'), err instanceof ApiError ? err.message : 'Unable to submit for approval');
    }
  };

  const handleMarkReady = async () => {
    if (!activeItemId) return;
    try {
      const item = await markReadyMutation.mutateAsync({
        itemId: activeItemId,
        payload: { revisionNo, intendedUsage: 'ORGANIC_SOCIAL' },
      });
      setReadyMessage(
        t('queue.markedReadyMsg', { status: humanizeCreativeStatus(item.status, locale) })
      );
    } catch (err) {
      if (
        err instanceof ApiError &&
        /Asset rights clearance (not found|is not effective)/i.test(err.message)
      ) {
        if (previewRevision?.assetId) {
          const permittedChannels = Array.from(
            new Set(
              [
                selectedItem?.channel,
                'FACEBOOK',
                'TIKTOK',
                'INSTAGRAM',
                'YOUTUBE',
                'ZALO_OA',
              ].filter(Boolean) as string[]
            )
          );
          try {
            await recordRightsMutation.mutateAsync({
              assetId: previewRevision.assetId,
              verNo: previewRevision.assetVersionNo ?? 1,
              payload: {
                intendedUsage: 'ORGANIC_SOCIAL',
                status: 'CLEARED',
                permittedChannels,
                evidenceNotes: 'Confirmed during Ready-to-Publish approval',
              },
            });
            const item = await markReadyMutation.mutateAsync({
              itemId: activeItemId,
              payload: { revisionNo, intendedUsage: 'ORGANIC_SOCIAL' },
            });
            setReadyMessage(
              t('queue.markedReadyMsg', { status: humanizeCreativeStatus(item.status, locale) })
            );
            notify.success(
              t('title'),
              isEn
                ? 'Asset rights confirmed and post marked Ready to Publish.'
                : 'Đã tự động xác nhận bản quyền ảnh/video và chốt sẵn sàng đăng.'
            );
            return;
          } catch (rightsErr) {
            notify.error(
              t('title'),
              rightsErr instanceof ApiError
                ? rightsErr.message
                : 'Unable to record asset rights clearance'
            );
            return;
          }
        }
        notify.error(t('title'), err.message);
        return;
      }
      notify.error(t('title'), err instanceof ApiError ? err.message : 'Unable to mark ready to publish');
    }
  };

  const history = historyQuery.data;
  const isEn = locale === 'en';
  const revisions = revisionsQuery.data ?? [];
  const previewRevision =
    revisions.find((r) => r.revisionNo === revisionNo) ?? getLatestRevision(revisions);
  const rawPreview = previewRevision?.textPayload
    ? (previewRevision.textPayload.body ??
      previewRevision.textPayload.caption ??
      previewRevision.textPayload.headline)
    : null;
  const previewText = typeof rawPreview === 'string' ? rawPreview.trim() : '';

  const instances = history?.approvalInstances ?? [];
  const hasPendingApproval = instances.some(
    (entry) => entry.instance.status === 'IN_PROGRESS' || entry.instance.status === 'PENDING'
  );
  const latestInstanceStatus = instances[0]?.instance.status ?? null;
  const prevInstanceStatusRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    const prev = prevInstanceStatusRef.current;
    prevInstanceStatusRef.current = latestInstanceStatus;
    if (
      (prev === 'IN_PROGRESS' || prev === 'PENDING') &&
      (latestInstanceStatus === 'APPROVED' || latestInstanceStatus === 'REJECTED')
    ) {
      void brandItemsQuery.refetch();
    }
  }, [latestInstanceStatus, brandItemsQuery]);

  const formatTimestamp = (iso: string | null | undefined): string | null => {
    if (!iso) return null;
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return null;
    return new Intl.DateTimeFormat(isEn ? 'en-US' : 'vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date);
  };

  const isReadyToPublish =
    selectedItem?.status === 'READY_TO_PUBLISH' || Boolean(readyMessage);
  const isApproved =
    isReadyToPublish ||
    selectedItem?.status === 'APPROVED' ||
    instances.some((entry) => entry.instance.status === 'APPROVED');
  const isCurrentRevisionApproved =
    Boolean(readyMessage) ||
    selectedItem?.status === 'READY_TO_PUBLISH' ||
    selectedItem?.status === 'APPROVED' ||
    instances.some(
      (entry) => entry.instance.revisionNo === revisionNo && entry.instance.status === 'APPROVED'
    );
  const isSubmitted = isApproved || instances.length > 0;

  const lifecycleSteps = [
    {
      num: 1,
      title: isEn ? 'Submit for Review' : 'Gửi duyệt',
      desc: isEn
        ? 'Auto-runs quality check & sends draft to queue'
        : 'Tự động kiểm tra chất lượng & đưa bài vào hàng chờ duyệt',
      done: isSubmitted,
      active: Boolean(activeItemId) && !isSubmitted,
    },
    {
      num: 2,
      title: isEn ? 'Review & Approve' : 'Kiểm tra & Duyệt',
      desc: isEn
        ? 'Approve steps & check quality'
        : 'Kiểm tra nội dung, QC rồi bấm Duyệt',
      done: isApproved,
      active: isSubmitted && !isApproved,
    },
    {
      num: 3,
      title: isEn ? 'Ready & Schedule' : 'Chốt & Lên lịch đăng',
      desc: isEn
        ? 'Auto-ready after approval — schedule on Calendar'
        : 'Tự động sẵn sàng sau khi duyệt — lên lịch đăng ngay',
      done: isReadyToPublish,
      active: isApproved && !isReadyToPublish,
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <CheckSquare className="h-5 w-5 text-[var(--brand-accent)]" />
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {t('title')}
          </h1>
        </div>
        <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
      </div>

      {waitingWorkflowRuns.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[14px] border border-amber-500/40 bg-amber-50/60 px-4 py-2.5 text-xs dark:bg-amber-950/20">
          <div className="flex items-center gap-2 text-[var(--text-primary)]">
            <Workflow className="h-4 w-4 text-amber-600" />
            <span>
              {isEn
                ? `${waitingWorkflowRuns.length} recurring automation run(s) waiting for your approval — once approved, the next step runs automatically.`
                : `Có ${waitingWorkflowRuns.length} quy trình Tự động hóa đang chờ bạn duyệt — sau khi duyệt, hệ thống sẽ tự động chạy bước tiếp theo.`}
            </span>
          </div>
          <Link href="/workflows">
            <Button type="button" size="sm" variant="soft" className="h-7 text-[11px]">
              {isEn ? 'View Run Trace' : 'Xem tiến trình'}
            </Button>
          </Link>
        </div>
      )}

      {/* 3-Step Approval Lifecycle Guide */}
      <div className="grid gap-2.5 sm:grid-cols-3">
        {lifecycleSteps.map((step) => (
          <div
            key={step.num}
            className={`flex items-start gap-2.5 rounded-[14px] border p-3 transition-colors ${step.done
              ? 'border-emerald-500/30 bg-[var(--surface-mint)]/35'
              : step.active
                ? 'border-[var(--brand-accent)]/60 bg-[var(--brand-accent-soft)]/25'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
              }`}
          >
            <span
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold ${step.done
                ? 'bg-emerald-600 text-white'
                : step.active
                  ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                }`}
            >
              {step.done ? '✓' : step.num}
            </span>
            <div className="min-w-0 space-y-0.5">
              <p className="text-xs font-semibold text-[var(--text-primary)]">{step.title}</p>
              <p className="text-[11px] leading-snug text-[var(--text-body)]">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Target Creative Item Selector */}
      {studioItems.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-start justify-between gap-3 p-5 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[var(--text-primary)]">{t('noItemsTitle')}</p>
              <p className="text-xs text-[var(--text-body)]">{t('noItemsDesc')}</p>
            </div>
            <Link href="/campaigns">
              <Button type="button" variant="primary" size="sm">
                {t('goCampaignsBtn')}
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="space-y-3.5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                {t('targetItemLabel')}
              </p>

              <div className="inline-flex flex-wrap items-center gap-1 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1">
                {(
                  [
                    { key: 'ALL', label: isEn ? 'All' : 'Tất cả' },
                    { key: 'IN_REVIEW', label: isEn ? 'In Review' : 'Đang chờ duyệt' },
                    { key: 'DRAFT', label: isEn ? 'Not Submitted' : 'Chưa gửi duyệt' },
                    { key: 'APPROVED', label: isEn ? 'Approved' : 'Đã duyệt' },
                  ] as const
                ).map((pill) => (
                  <button
                    key={pill.key}
                    type="button"
                    onClick={() => {
                      setStatusFilter(pill.key);
                      setSelectedItemId('');
                      setReadyMessage(null);
                    }}
                    className={`rounded-[8px] px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                      statusFilter === pill.key
                        ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)] shadow-xs'
                        : 'text-[var(--text-body)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {pill.label} ({statusCounts[pill.key]})
                  </button>
                ))}
              </div>
            </div>

            <div className={campaignOptions.length > 0 ? 'grid gap-2.5 sm:grid-cols-[240px_1fr]' : ''}>
              {campaignOptions.length > 0 && (
                <div className="space-y-1">
                  <label className="block text-[11px] font-medium text-[var(--text-muted)]">
                    {isEn ? 'Campaign' : 'Chiến dịch'}
                  </label>
                  <select
                    value={campaignFilter}
                    onChange={(e) => {
                      setCampaignFilter(e.target.value);
                      setSelectedItemId('');
                      setReadyMessage(null);
                    }}
                    aria-label={isEn ? 'Filter by campaign' : 'Lọc theo chiến dịch'}
                    className="h-10 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)]"
                  >
                    <option value="ALL">
                      {isEn ? 'All campaigns' : 'Tất cả chiến dịch'} ({studioItems.length})
                    </option>
                    {campaignOptions.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="min-w-0 space-y-1">
                <label
                  htmlFor="approval-item"
                  className="block text-[11px] font-medium text-[var(--text-muted)]"
                >
                  {isEn ? 'Post' : 'Bài viết'}
                </label>
                {filteredItems.length === 0 ? (
                  <p className="flex h-10 items-center rounded-[12px] border border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-muted)]">
                    {isEn ? 'No posts match the current filter.' : 'Không có bài viết nào khớp bộ lọc.'}
                  </p>
                ) : (
                  <select
                    id="approval-item"
                    value={activeItemId}
                    onChange={(e) => handleSelectItem(e.target.value)}
                    aria-label={t('selectFromStudio')}
                    className="h-10 w-full min-w-0 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)]"
                  >
                    {filteredItems.map((it) => {
                      const campaignName =
                        campaignFilter === 'ALL' ? campaignNameById.get(it.campaignId) : undefined;
                      const prefix = campaignName ? `[${campaignName}] ` : '';
                      return (
                        <option key={it.id} value={it.id}>
                          {prefix}
                          {humanizeChannel(it.channel, locale)} ·{' '}
                          {formatVariantLabel(it, studioItems, [], locale)} (
                          {humanizeCreativeStatus(it.status, locale)})
                        </option>
                      );
                    })}
                  </select>
                )}
              </div>
            </div>

            {selectedItem && (
              <div className="space-y-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="outline" className="text-[10px]">
                      {humanizeChannel(selectedItem.channel, locale)}
                    </Badge>
                    <Badge variant={isReadyToPublish || isApproved ? 'mint' : 'apricot'}>
                      {humanizeCreativeStatus(selectedItem.status, locale)}
                    </Badge>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      v{revisionNo}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold">
                    <Link
                      href={`/campaigns/${selectedItem.campaignId}/studio`}
                      className="inline-flex items-center gap-1 text-[var(--text-body)] hover:text-[var(--text-primary)] hover:underline"
                    >
                      {isEn ? 'Open in Studio' : 'Mở trong Studio'}
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                    {(isApproved || isReadyToPublish) && (
                      <Link
                        href={`/calendar?itemId=${selectedItem.id}`}
                        className="inline-flex items-center gap-1 text-[var(--brand-accent-ink)] hover:underline"
                      >
                        <CalendarDays className="h-3 w-3" />
                        {isEn ? 'Schedule post' : 'Lên lịch đăng'}
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                </div>

                {revisionsQuery.isLoading ? (
                  <p className="text-xs text-[var(--text-muted)]">
                    {isEn ? 'Loading content preview...' : 'Đang tải nội dung bài viết...'}
                  </p>
                ) : previewText ? (
                  <div className="space-y-1">
                    <p
                      className={`whitespace-pre-line text-xs leading-relaxed text-[var(--text-body)] ${previewExpanded ? '' : 'line-clamp-4'
                        }`}
                    >
                      {previewText}
                    </p>
                    {previewText.length > 180 && (
                      <button
                        type="button"
                        onClick={() => setPreviewExpanded((prev) => !prev)}
                        className="cursor-pointer text-[11px] font-semibold text-[var(--brand-accent-ink)] hover:underline"
                      >
                        {previewExpanded
                          ? isEn
                            ? 'Show less'
                            : 'Thu gọn'
                          : isEn
                            ? 'Read full post'
                            : 'Xem toàn bộ nội dung'}
                      </button>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-[var(--text-muted)]">
                    {isEn
                      ? 'Visual or pending creative item — open in Studio to inspect media.'
                      : 'Bài thiết kế hình ảnh hoặc đang tạo — mở Studio để xem chi tiết.'}
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-2">
        {(['queue', 'qc', 'feedback'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`rounded-[10px] px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${activeTab === tab
              ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
              : 'text-[var(--text-body)] hover:bg-[var(--bg-elevated)]'
              }`}
          >
            {t(`tabs.${tab}`)}
          </button>
        ))}
      </div>

      {activeTab === 'queue' && (
        <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">{t('queue.title')}</CardTitle>
                    <CardDescription>{t('queue.description')}</CardDescription>
                  </div>
                  {!isCurrentRevisionApproved && (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={!activeItemId || submitMutation.isPending || startQcMutation.isPending}
                      onClick={() => void handleSubmitForApproval()}
                    >
                      <Send className="mr-1.5 h-3.5 w-3.5" />
                      {t('queue.submitBtn')}
                    </Button>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {readyMessage && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-mint)]/50 px-3 py-2 text-xs font-medium text-[var(--text-primary)]">
                    <span>{readyMessage}</span>
                    <Link
                      href={`/calendar?itemId=${activeItemId}`}
                      className="inline-flex items-center gap-1 font-semibold text-[var(--brand-accent-ink)] hover:underline"
                    >
                      {isEn ? 'Go to Publishing Calendar' : 'Đi tới Lịch đăng bài'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}

                {!activeItemId ? (
                  <p className="text-xs text-[var(--text-muted)]">{t('queue.selectItemHint')}</p>
                ) : (history?.approvalInstances ?? []).length === 0 ? (
                  <div className="rounded-[12px] border border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs text-[var(--text-body)]">
                    <p>{t('queue.empty')}</p>
                    <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                      {isEn
                        ? 'Tip: If you have not created a custom workflow template on the right, the system automatically uses a fast 1-step approval.'
                        : 'Mẹo: Nếu chưa tạo Quy trình duyệt mẫu bên phải, hệ thống sẽ tự tạo luồng duyệt nhanh 1 bước.'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {hasPendingApproval && (
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {isEn
                          ? 'Auto-updating when approved on Web or Telegram...'
                          : 'Tự động cập nhật ngay khi duyệt trên Web hoặc Telegram...'}
                      </p>
                    )}
                    {instances.map(({ instance, steps }) => {
                      const isInstanceOpen =
                        instance.status === 'IN_PROGRESS' || instance.status === 'PENDING';
                      const submittedLabel = formatTimestamp(instance.submittedAt);
                      const completedLabel = formatTimestamp(instance.completedAt);
                      return (
                        <div
                          key={instance.id}
                          className="space-y-3 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge
                                variant={
                                  instance.status === 'APPROVED'
                                    ? 'mint'
                                    : instance.status === 'CANCELLED'
                                      ? 'outline'
                                      : 'apricot'
                                }
                              >
                                {humanizeApprovalStatus(instance.status, locale)}
                              </Badge>
                              <span className="text-[11px] text-[var(--text-muted)]">
                                {t('revisionLabel')}
                                {instance.revisionNo}
                              </span>
                              {submittedLabel && (
                                <span className="text-[11px] text-[var(--text-muted)]">
                                  · {isEn ? 'Submitted' : 'Gửi lúc'} {submittedLabel}
                                </span>
                              )}
                              {completedLabel && (
                                <span className="text-[11px] text-[var(--text-muted)]">
                                  · {isEn ? 'Completed' : 'Hoàn tất lúc'} {completedLabel}
                                </span>
                              )}
                            </div>
                            {advancedMode && (
                              <span className="font-mono text-[10px] text-[var(--text-muted)]">
                                {instance.id}
                              </span>
                            )}
                          </div>

                          {isInstanceOpen && (
                            <Input
                              value={stepComment}
                              onChange={(e) => setStepComment(e.target.value)}
                              placeholder={t('queue.commentPlaceholder')}
                              className="h-9 text-xs"
                            />
                          )}

                          <div className="space-y-2">
                            {steps.map((step) => {
                              const isPending = isInstanceOpen && step.status === 'PENDING';
                              const stepDisplayStatus =
                                instance.status === 'CANCELLED' && step.status === 'PENDING'
                                  ? 'CANCELLED'
                                  : step.status;
                              const decidedLabel = formatTimestamp(step.decidedAt);
                              return (
                                <div
                                  key={step.id}
                                  className="flex flex-col justify-between gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs sm:flex-row sm:items-center"
                                >
                                  <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="font-semibold text-[var(--text-muted)]">
                                        #{step.stepOrder}
                                      </span>
                                      <span className="font-semibold text-[var(--text-primary)]">
                                        {step.stageName}
                                      </span>
                                      <Badge variant={step.status === 'APPROVED' ? 'mint' : 'outline'}>
                                        {humanizeApprovalStatus(stepDisplayStatus, locale)}
                                      </Badge>
                                    </div>
                                    {decidedLabel && (
                                      <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                                        {step.status === 'REJECTED'
                                          ? isEn
                                            ? 'Rejected at'
                                            : 'Từ chối lúc'
                                          : isEn
                                            ? 'Approved at'
                                            : 'Duyệt lúc'}{' '}
                                        {decidedLabel}
                                      </p>
                                    )}
                                    {step.comment && (
                                      <p className="mt-1 text-[var(--text-muted)]">{step.comment}</p>
                                    )}
                                  </div>

                                {isPending && (
                                  <div className="flex shrink-0 gap-1.5">
                                    <Button
                                      type="button"
                                      variant="primary"
                                      size="sm"
                                      disabled={approveMutation.isPending}
                                      onClick={() =>
                                        approveMutation.mutate(
                                          {
                                            stepId: step.id,
                                            payload: {
                                              comment: stepComment.trim() || undefined,
                                              expectedLockVersion: step.lockVersion,
                                            },
                                          },
                                          {
                                            onSuccess: (detail) => {
                                              if (detail.instance.status === 'APPROVED') {
                                                void handleMarkReady();
                                              }
                                            },
                                          }
                                        )
                                      }
                                    >
                                      <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                                      {t('queue.approveBtn')}
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      disabled={rejectMutation.isPending}
                                      onClick={() =>
                                        rejectMutation.mutate({
                                          stepId: step.id,
                                          payload: {
                                            comment: stepComment.trim() || undefined,
                                            expectedLockVersion: step.lockVersion,
                                          },
                                        })
                                      }
                                    >
                                      <XCircle className="mr-1 h-3.5 w-3.5" />
                                      {t('queue.rejectBtn')}
                                    </Button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                    })}
                  </div>
                )}

                {activeItemId && isApproved && !isReadyToPublish && (
                  <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {isEn
                          ? 'Post approved — click to finish unlocking scheduling.'
                          : 'Bài đã được duyệt — bấm để hoàn tất mở khóa Lịch đăng bài.'}
                      </p>
                      <Button
                        type="button"
                        variant="soft"
                        size="sm"
                        disabled={markReadyMutation.isPending || recordRightsMutation.isPending}
                        onClick={() => void handleMarkReady()}
                      >
                        <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
                        {t('queue.markReadyBtn')}
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <ApprovalWorkflowsPanel scope={scope} />
        </div>
      )}

      {activeTab === 'qc' && (
        <QcScorecardPanel scope={scope} itemId={activeItemId} revisionNo={revisionNo} />
      )}

      {activeTab === 'feedback' && <FeedbackEventsPanel scope={scope} />}
    </div>
  );
}

export function ApprovalsWorkspace() {
  const { activeOrgId, activeWorkspaceId, activeBrandId } = useTenantContext();

  return (
    <BrandSelectionGuard orgId={activeOrgId} workspaceId={activeWorkspaceId} brandId={activeBrandId}>
      {(scope) => <ApprovalsContent scope={scope} />}
    </BrandSelectionGuard>
  );
}
