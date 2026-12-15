'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CalendarDays, CheckCheck, ExternalLink, Workflow, XCircle } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { BrandSelectionGuard } from '@/features/brand-brain/components/provenance-badge';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useBrandCreativeItems } from '@/features/campaigns/hooks/use-campaigns';
import { formatVariantLabel } from '@/features/campaigns/lib/studio-item-helpers';
import type { CreativeItem } from '@/features/campaigns/types/campaign.types';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { useWorkflowDefinitions } from '@/features/workflows/hooks/use-workflows';
import {
  humanizeChannel,
  humanizePublishStatus,
} from '@/lib/i18n/human-labels';
import { useStudioItemsStore } from '@/stores/studio-items.store';
import { useUiStore } from '@/stores/ui.store';
import {
  useCancelSchedule,
  usePublishingCalendar,
  useReconcileSchedule,
} from '../hooks/use-publishing';
import { SchedulePublishForm } from './schedule-publish-form';

function CalendarContent({ scope }: { scope: BrandScope }) {
  const t = useTranslations('calendar');
  const locale = useLocale();
  const searchParams = useSearchParams();
  const initialItemId = searchParams.get('itemId');
  const initialScheduledAt = searchParams.get('scheduledAt');
  const initialChannel = searchParams.get('channel');
  const advancedMode = useUiStore((s) => s.advancedMode);
  const [daysRange, setDaysRange] = React.useState<7 | 30>(30);
  const [channelFilter, setChannelFilter] = React.useState('');

  const hydrate = useStudioItemsStore((s) => s.hydrate);
  const itemsByCampaign = useStudioItemsStore((s) => s.itemsByCampaign);

  React.useEffect(() => {
    hydrate();
  }, [hydrate]);

  const brandItemsQuery = useBrandCreativeItems(scope);
  const itemLookup = React.useMemo(() => {
    const map = new Map<string, CreativeItem>();
    for (const item of Object.values(itemsByCampaign).flat()) {
      if (item.brandId === scope.brandId) {
        map.set(item.id, item);
      }
    }
    for (const item of brandItemsQuery.data?.content ?? []) {
      map.set(item.id, item);
    }
    return map;
  }, [brandItemsQuery.data?.content, itemsByCampaign, scope.brandId]);

  const { fromIso, toIso } = React.useMemo(() => {
    const now = new Date();
    const from = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
    const to = new Date(now.getTime() + daysRange * 24 * 60 * 60 * 1000).toISOString();
    return { fromIso: from, toIso: to };
  }, [daysRange]);

  const calendarQuery = usePublishingCalendar(scope, fromIso, toIso);
  const workflowsQuery = useWorkflowDefinitions(scope);
  const reconcileMutation = useReconcileSchedule(scope);
  const cancelMutation = useCancelSchedule(scope);

  const upcomingWorkflows = (workflowsQuery.data?.items ?? []).filter(
    (d) => d.active && d.triggerType === 'SCHEDULED' && d.nextTriggerAt
  );

  const entries = (calendarQuery.data ?? []).filter(
    (entry) => !channelFilter || entry.channel === channelFilter
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-[var(--brand-accent)]" />
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {t('title')}
            </h1>
          </div>
          <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant={daysRange === 7 ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setDaysRange(7)}
          >
            {t('range7d')}
          </Button>
          <Button
            type="button"
            variant={daysRange === 30 ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setDaysRange(30)}
          >
            {t('range30d')}
          </Button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <Card>
            <CardContent className="flex items-center justify-between gap-3 p-3">
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                {t('railTitle')} ({entries.length})
              </span>
              <select
                value={channelFilter}
                onChange={(e) => setChannelFilter(e.target.value)}
                aria-label={t('channelFilterLabel')}
                className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
              >
                <option value="">{t('allChannels')}</option>
                <option value="FACEBOOK">{humanizeChannel('FACEBOOK', locale)}</option>
                <option value="TIKTOK">{humanizeChannel('TIKTOK', locale)}</option>
                <option value="INSTAGRAM">{humanizeChannel('INSTAGRAM', locale)}</option>
                <option value="YOUTUBE">{humanizeChannel('YOUTUBE', locale)}</option>
                <option value="ZALO_OA">{humanizeChannel('ZALO_OA', locale)}</option>
              </select>
            </CardContent>
          </Card>

          {upcomingWorkflows.length > 0 && (
            <Card className="border-[var(--brand-accent)]/40 bg-[var(--bg-surface)]">
              <CardContent className="flex flex-col gap-2.5 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                    <Workflow className="h-4 w-4 text-[var(--brand-accent)]" />
                    <span>
                      {locale === 'en'
                        ? 'Upcoming Scheduled AI Automations'
                        : 'Lịch Tự động hóa AI sắp chạy'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {upcomingWorkflows.map((wf) => (
                      <Badge key={wf.id} variant="outline" className="text-[11px]">
                        {wf.name} · {new Date(wf.nextTriggerAt!).toLocaleString(locale)}
                      </Badge>
                    ))}
                  </div>
                </div>
                <Link href="/workflows">
                  <Button type="button" size="sm" variant="soft">
                    {locale === 'en' ? 'Manage Automations' : 'Quản lý tự động hóa'}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {calendarQuery.isLoading ? (
            <LoadingSpinner text={t('loading')} />
          ) : entries.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-xs text-[var(--text-muted)]">
                {t('empty')}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {entries.map((item) => {
                const matched = itemLookup.get(item.creativeItemId);
                const allItems = Array.from(itemLookup.values());
                const friendlyTitle = matched
                  ? `${humanizeChannel(matched.channel, locale)} · ${formatVariantLabel(matched, allItems, [], locale)}`
                  : t('scheduledItemFallback');

                return (
                  <Card key={item.id}>
                    <CardContent className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="outline" className="text-[11px]">
                            {humanizeChannel(item.channel, locale)}
                          </Badge>
                          <Badge variant={item.status === 'PUBLISHED' ? 'mint' : 'apricot'}>
                            {humanizePublishStatus(item.status, locale)}
                          </Badge>
                          {advancedMode && (
                            <Badge variant="outline" className="font-mono text-[10px]">
                              {item.checkpointStage}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm font-semibold text-[var(--text-primary)]">
                          {friendlyTitle}
                        </p>
                        {item.scheduledAt && (
                          <p className="text-xs text-[var(--text-muted)]">
                            {new Date(item.scheduledAt).toLocaleString()}
                          </p>
                        )}
                        {(item.status === 'FAILED_RETRYABLE' ||
                          item.status === 'FAILED_PERMANENT' ||
                          item.status === 'RECONCILIATION_REQUIRED') &&
                          (item.lastErrorMessage || item.lastErrorCode) && (
                            <p className="text-xs text-[var(--danger)]">
                              {item.lastErrorCode === 'MEDIA_ASSET_REQUIRED'
                                ? locale === 'en'
                                  ? item.lastErrorMessage || item.lastErrorCode
                                  : 'TikTok yêu cầu bài đăng có đính kèm Video hoặc Ảnh — không hỗ trợ bài chỉ có chữ.'
                                : item.lastErrorMessage || item.lastErrorCode}
                            </p>
                          )}
                      </div>

                      <div className="flex shrink-0 flex-wrap gap-1.5">
                        {item.status === 'PUBLISHED' && item.externalPostUrl && (
                          <a
                            href={item.externalPostUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-8 items-center gap-1 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-mint)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:opacity-90"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            {t('viewPostBtn')}
                          </a>
                        )}
                        {item.status !== 'CANCELLED' && item.status !== 'PUBLISHED' && (
                          <>
                            {item.status === 'RECONCILIATION_REQUIRED' && (
                              <Button
                                type="button"
                                variant="soft"
                                size="sm"
                                disabled={reconcileMutation.isPending}
                                onClick={() =>
                                  reconcileMutation.mutate({
                                    scheduleId: item.id,
                                    payload: { action: 'CONFIRM_PUBLISHED' },
                                  })
                                }
                              >
                                <CheckCheck className="mr-1 h-3.5 w-3.5" />
                                {t('reconcileBtn')}
                              </Button>
                            )}
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={cancelMutation.isPending}
                              onClick={() => cancelMutation.mutate(item.id)}
                            >
                              <XCircle className="mr-1 h-3.5 w-3.5" />
                              {t('cancelBtn')}
                            </Button>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        <SchedulePublishForm
          scope={scope}
          initialItemId={initialItemId}
          initialScheduledAt={initialScheduledAt}
          initialChannel={initialChannel}
        />
      </div>
    </div>
  );
}

export function CalendarWorkspace() {
  const { activeOrgId, activeWorkspaceId, activeBrandId } = useTenantContext();

  return (
    <BrandSelectionGuard orgId={activeOrgId} workspaceId={activeWorkspaceId} brandId={activeBrandId}>
      {(scope) => <CalendarContent scope={scope} />}
    </BrandSelectionGuard>
  );
}
