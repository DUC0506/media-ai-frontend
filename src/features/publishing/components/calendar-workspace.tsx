'use client';

import * as React from 'react';
import { CalendarDays, CheckCheck, XCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { BrandSelectionGuard } from '@/features/brand-brain/components/provenance-badge';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import {
  useCancelSchedule,
  usePublishingCalendar,
  useReconcileSchedule,
} from '../hooks/use-publishing';
import { SchedulePublishForm } from './schedule-publish-form';

function CalendarContent({ scope }: { scope: BrandScope }) {
  const t = useTranslations('calendar');
  const [daysRange, setDaysRange] = React.useState<7 | 30>(30);
  const [channelFilter, setChannelFilter] = React.useState('');

  const { fromIso, toIso } = React.useMemo(() => {
    const now = new Date();
    const from = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
    const to = new Date(now.getTime() + daysRange * 24 * 60 * 60 * 1000).toISOString();
    return { fromIso: from, toIso: to };
  }, [daysRange]);

  const calendarQuery = usePublishingCalendar(scope, fromIso, toIso);
  const reconcileMutation = useReconcileSchedule(scope);
  const cancelMutation = useCancelSchedule(scope);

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
                <option value="FACEBOOK">FACEBOOK</option>
                <option value="TIKTOK">TIKTOK</option>
                <option value="INSTAGRAM">INSTAGRAM</option>
                <option value="ZALO_OA">ZALO_OA</option>
              </select>
            </CardContent>
          </Card>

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
              {entries.map((item) => (
                <Card key={item.id}>
                  <CardContent className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="outline" className="font-mono text-[10px]">
                          {item.channel}
                        </Badge>
                        <Badge variant={item.status === 'PUBLISHED' ? 'mint' : 'apricot'}>
                          {item.status}
                        </Badge>
                        <Badge variant="outline" className="font-mono text-[10px]">
                          {item.checkpointStage}
                        </Badge>
                      </div>
                      <p className="font-mono text-xs text-[var(--text-primary)]">
                        {item.creativeItemId} · rev #{item.revisionNo}
                      </p>
                      {item.scheduledAt && (
                        <p className="font-mono text-[11px] text-[var(--text-muted)]">
                          {new Date(item.scheduledAt).toLocaleString()}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-1.5">
                      {item.status !== 'CANCELLED' && item.status !== 'PUBLISHED' && (
                        <>
                          <Button
                            type="button"
                            variant="soft"
                            size="sm"
                            disabled={reconcileMutation.isPending}
                            onClick={() =>
                              void reconcileMutation.mutateAsync({
                                scheduleId: item.id,
                                payload: { action: 'CONFIRM_PUBLISHED' },
                              })
                            }
                          >
                            <CheckCheck className="mr-1 h-3.5 w-3.5" />
                            {t('reconcileBtn')}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={cancelMutation.isPending}
                            onClick={() => void cancelMutation.mutateAsync(item.id)}
                          >
                            <XCircle className="mr-1 h-3.5 w-3.5" />
                            {t('cancelBtn')}
                          </Button>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <SchedulePublishForm scope={scope} />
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
