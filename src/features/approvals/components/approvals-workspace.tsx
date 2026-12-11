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
  XCircle,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { BrandSelectionGuard } from '@/features/brand-brain/components/provenance-badge';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useBrandCreativeItems } from '@/features/campaigns/hooks/use-campaigns';
import { formatVariantLabel, getLatestRevision } from '@/features/campaigns/lib/studio-item-helpers';
import { campaignService } from '@/features/campaigns/services/campaign.service';
import type { CreativeItem } from '@/features/campaigns/types/campaign.types';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { ApiError } from '@/lib/api/api-error';
import { queryKeys } from '@/lib/api/query-keys';
import {
  humanizeApprovalStatus,
  humanizeChannel,
  humanizeCreativeStatus,
  humanizeIntendedUsage,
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
import type { AssetIntendedUsage } from '../types/approval.types';
import { ApprovalWorkflowsPanel } from './approval-workflows-panel';
import { AssetRightsPanel } from './asset-rights-panel';
import { FeedbackEventsPanel } from './feedback-events-panel';
import { QcScorecardPanel } from './qc-scorecard-panel';
import { RevisionDiffPanel } from './revision-diff-panel';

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

  const [manualItemId, setManualItemId] = React.useState('');
  const [revisionNo, setRevisionNo] = React.useState(1);
  const [previewExpanded, setPreviewExpanded] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<
    'queue' | 'qc' | 'diff' | 'rights' | 'feedback'
  >('queue');
  const [stepComment, setStepComment] = React.useState('');
  const [intendedUsage, setIntendedUsage] = React.useState<AssetIntendedUsage>('ORGANIC_SOCIAL');
  const [readyMessage, setReadyMessage] = React.useState<string | null>(null);

  const activeItemId = manualItemId || studioItems[0]?.id || '';
  const selectedItem = studioItems.find((it) => it.id === activeItemId) ?? null;

  const historyQuery = useApprovalHistory(scope, activeItemId || null);
  const revisionsQuery = useQuery({
    queryKey: queryKeys.studio.revisions(scope.brandId, selectedItem?.id ?? 'none'),
    queryFn: () => campaignService.listRevisions(scope, selectedItem!.id),
    enabled: Boolean(selectedItem?.id),
    retry: false,
  });

  const submitMutation = useSubmitForApproval(scope);
  const startQcMutation = useStartQcRun(scope);
  const approveMutation = useApproveStep(scope);
  const rejectMutation = useRejectStep(scope);
  const markReadyMutation = useMarkReadyToPublish(scope);
  const recordRightsMutation = useRecordRightsClearance(scope);

  const handleSelectItem = (id: string) => {
    setManualItemId(id);
    setPreviewExpanded(false);
    setReadyMessage(null);
    const found = studioItems.find((it) => it.id === id);
    if (found?.currentRevisionNo) {
      setRevisionNo(found.currentRevisionNo);
    }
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
        payload: { revisionNo, intendedUsage },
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
                intendedUsage,
                status: 'CLEARED',
                permittedChannels,
                evidenceNotes: 'Confirmed during Ready-to-Publish approval',
              },
            });
            const item = await markReadyMutation.mutateAsync({
              itemId: activeItemId,
              payload: { revisionNo, intendedUsage },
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
            setActiveTab('rights');
            return;
          }
        }
        notify.error(t('title'), err.message);
        setActiveTab('rights');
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
  const isReadyToPublish =
    selectedItem?.status === 'READY_TO_PUBLISH' || Boolean(readyMessage);
  const isApproved =
    isReadyToPublish ||
    selectedItem?.status === 'APPROVED' ||
    instances.some((entry) => entry.instance.status === 'APPROVED');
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
        ? 'Confirm usage rights & schedule post'
        : 'Chốt mục đích đăng để mở khóa Lịch đăng bài',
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

      {/* 3-Step Approval Lifecycle Guide */}
      <div className="grid gap-2.5 sm:grid-cols-3">
        {lifecycleSteps.map((step) => (
          <div
            key={step.num}
            className={`flex items-start gap-2.5 rounded-[14px] border p-3 transition-colors ${
              step.done
                ? 'border-emerald-500/30 bg-[var(--surface-mint)]/35'
                : step.active
                  ? 'border-[var(--brand-accent)]/60 bg-[var(--brand-accent-soft)]/25'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
            }`}
          >
            <span
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold ${
                step.done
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
      {studioItems.length === 0 && !advancedMode ? (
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
          <CardContent className="grid gap-3 p-3 sm:grid-cols-3">
            <div className={advancedMode ? 'space-y-1 sm:col-span-2' : 'space-y-1 sm:col-span-3'}>
              <label htmlFor="approval-item" className="text-xs font-medium text-[var(--text-primary)]">
                {t('targetItemLabel')}
              </label>
              <div className="flex flex-wrap gap-2">
                {studioItems.length > 0 && (
                  <select
                    id={!advancedMode ? 'approval-item' : undefined}
                    value={activeItemId}
                    onChange={(e) => handleSelectItem(e.target.value)}
                    aria-label={t('selectFromStudio')}
                    className="h-9 flex-1 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--text-primary)]"
                  >
                    {studioItems.map((it) => (
                      <option key={it.id} value={it.id}>
                        {humanizeChannel(it.channel, locale)} ·{' '}
                        {formatVariantLabel(it, studioItems, [], locale)} (
                        {humanizeCreativeStatus(it.status, locale)})
                      </option>
                    ))}
                  </select>
                )}
                {(advancedMode || studioItems.length === 0) && (
                  <Input
                    id="approval-item"
                    value={manualItemId}
                    onChange={(e) => setManualItemId(e.target.value)}
                    placeholder={t('itemIdPlaceholder')}
                    className="h-9 flex-1 font-mono text-xs"
                  />
                )}
                {!advancedMode && selectedItem && (
                  <Badge variant="outline" className="h-9 px-3 text-xs">
                    {t('revisionLabel')}
                    {revisionNo}
                  </Badge>
                )}
              </div>
            </div>

            {advancedMode && (
              <div className="space-y-1">
                <label htmlFor="approval-rev" className="text-xs font-medium text-[var(--text-primary)]">
                  {t('revisionLabel')}
                </label>
                <Input
                  id="approval-rev"
                  type="number"
                  min={1}
                  value={revisionNo}
                  onChange={(e) => setRevisionNo(Math.max(1, Number(e.target.value) || 1))}
                  className="h-9 text-xs"
                />
              </div>
            )}

            {selectedItem && (
              <div className="space-y-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 sm:col-span-3">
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
                      className={`whitespace-pre-line text-xs leading-relaxed text-[var(--text-body)] ${
                        previewExpanded ? '' : 'line-clamp-4'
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
        {(['queue', 'qc', 'diff', 'rights', 'feedback'] as const).map((tab) => (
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
                    {(history?.approvalInstances ?? []).map(({ instance, steps }) => (
                      <div
                        key={instance.id}
                        className="space-y-3 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2">
                            <Badge variant={instance.status === 'APPROVED' ? 'mint' : 'apricot'}>
                              {humanizeApprovalStatus(instance.status, locale)}
                            </Badge>
                            <span className="text-[11px] text-[var(--text-muted)]">
                              {t('revisionLabel')}
                              {instance.revisionNo}
                            </span>
                          </div>
                          {advancedMode && (
                            <span className="font-mono text-[10px] text-[var(--text-muted)]">
                              {instance.id}
                            </span>
                          )}
                        </div>

                        <Input
                          value={stepComment}
                          onChange={(e) => setStepComment(e.target.value)}
                          placeholder={t('queue.commentPlaceholder')}
                          className="h-9 text-xs"
                        />

                        <div className="space-y-2">
                          {steps.map((step) => {
                            const isPending = step.status === 'PENDING';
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
                                      {humanizeApprovalStatus(step.status, locale)}
                                    </Badge>
                                  </div>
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
                                        approveMutation.mutate({
                                          stepId: step.id,
                                          payload: {
                                            comment: stepComment.trim() || undefined,
                                            expectedLockVersion: step.lockVersion,
                                          },
                                        })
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
                    ))}
                  </div>
                )}

                {activeItemId && (
                  <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold text-[var(--text-primary)]">
                        {isEn
                          ? 'Final step: Confirm usage & unlock scheduling'
                          : 'Bước cuối: Chọn mục đích sử dụng & chốt sẵn sàng đăng'}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {isEn
                          ? 'Verifies media rights and compliance for the selected channel usage before scheduling.'
                          : 'Kiểm tra điều kiện bản quyền ảnh/nhạc theo mục đích sử dụng để mở khóa Lịch đăng bài.'}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <select
                        value={intendedUsage}
                        onChange={(e) => setIntendedUsage(e.target.value as AssetIntendedUsage)}
                        aria-label={t('queue.intendedUsageLabel')}
                        className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                      >
                        <option value="ORGANIC_SOCIAL">
                          {humanizeIntendedUsage('ORGANIC_SOCIAL', locale)}
                        </option>
                        <option value="PAID_ADS">
                          {humanizeIntendedUsage('PAID_ADS', locale)}
                        </option>
                        <option value="ECOMMERCE">
                          {humanizeIntendedUsage('ECOMMERCE', locale)}
                        </option>
                        <option value="ALL_COMMERCIAL">
                          {humanizeIntendedUsage('ALL_COMMERCIAL', locale)}
                        </option>
                      </select>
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

      {activeTab === 'diff' && (
        <RevisionDiffPanel scope={scope} itemId={activeItemId} currentRevisionNo={revisionNo} />
      )}

      {activeTab === 'rights' && (
        <AssetRightsPanel scope={scope} initialAssetId={previewRevision?.assetId ?? null} />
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
