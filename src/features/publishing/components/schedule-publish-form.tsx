'use client';

import * as React from 'react';
import { CalendarPlus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useConnections } from '@/features/integrations/hooks/use-integrations';
import { useStudioItemsStore } from '@/stores/studio-items.store';
import { useSchedulePublish } from '../hooks/use-publishing';

export function SchedulePublishForm({ scope }: { scope: BrandScope }) {
  const t = useTranslations('calendar.form');
  const hydrate = useStudioItemsStore((s) => s.hydrate);
  const itemsByCampaign = useStudioItemsStore((s) => s.itemsByCampaign);

  React.useEffect(() => {
    hydrate();
  }, [hydrate]);

  const studioItems = React.useMemo(
    () => Object.values(itemsByCampaign).flat(),
    [itemsByCampaign]
  );

  const connectionsQuery = useConnections(scope.orgId);
  const connections = connectionsQuery.data?.content ?? [];
  const scheduleMutation = useSchedulePublish(scope);

  const [creativeItemId, setCreativeItemId] = React.useState('');
  const [revisionNo, setRevisionNo] = React.useState(1);
  const [channel, setChannel] = React.useState('FACEBOOK');
  const [connectionId, setConnectionId] = React.useState('');
  const [scheduledLocal, setScheduledLocal] = React.useState('');

  const effectiveItemId = creativeItemId || studioItems[0]?.id || '';
  const effectiveConnId = connectionId || connections[0]?.id || '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveItemId || !effectiveConnId) return;
    await scheduleMutation.mutateAsync({
      creativeItemId: effectiveItemId,
      revisionNo,
      channel,
      integrationConnectionId: effectiveConnId,
      scheduledAt: scheduledLocal ? new Date(scheduledLocal).toISOString() : undefined,
      timezone: 'Asia/Ho_Chi_Minh',
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <CalendarPlus className="h-4 w-4 text-[var(--brand-accent)]" />
          {t('title')}
        </CardTitle>
        <CardDescription>{t('description')}</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3">
          <div className="space-y-1">
            <label htmlFor="pub-item" className="text-xs font-medium text-[var(--text-primary)]">
              {t('itemLabel')}
            </label>
            {studioItems.length > 0 ? (
              <select
                id="pub-item"
                value={effectiveItemId}
                onChange={(e) => setCreativeItemId(e.target.value)}
                className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
              >
                {studioItems.map((it) => (
                  <option key={it.id} value={it.id}>
                    {it.channel} · {it.formatType} ({it.id})
                  </option>
                ))}
              </select>
            ) : (
              <Input
                id="pub-item"
                value={creativeItemId}
                onChange={(e) => setCreativeItemId(e.target.value)}
                placeholder={t('itemPlaceholder')}
                className="h-9 font-mono text-xs"
                required
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label htmlFor="pub-rev" className="text-xs font-medium text-[var(--text-primary)]">
                {t('revisionLabel')}
              </label>
              <Input
                id="pub-rev"
                type="number"
                min={1}
                value={revisionNo}
                onChange={(e) => setRevisionNo(Math.max(1, Number(e.target.value) || 1))}
                className="h-9 text-xs"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="pub-channel" className="text-xs font-medium text-[var(--text-primary)]">
                {t('channelLabel')}
              </label>
              <select
                id="pub-channel"
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
              >
                <option value="FACEBOOK">FACEBOOK</option>
                <option value="TIKTOK">TIKTOK</option>
                <option value="INSTAGRAM">INSTAGRAM</option>
                <option value="ZALO_OA">ZALO_OA</option>
                <option value="YOUTUBE">YOUTUBE</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="pub-conn" className="text-xs font-medium text-[var(--text-primary)]">
              {t('connectionLabel')}
            </label>
            {connections.length > 0 ? (
              <select
                id="pub-conn"
                value={effectiveConnId}
                onChange={(e) => setConnectionId(e.target.value)}
                className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
              >
                {connections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.displayName} ({c.connectorCode})
                  </option>
                ))}
              </select>
            ) : (
              <Input
                id="pub-conn"
                value={connectionId}
                onChange={(e) => setConnectionId(e.target.value)}
                placeholder={t('connectionPlaceholder')}
                className="h-9 font-mono text-xs"
                required
              />
            )}
          </div>

          <div className="space-y-1">
            <label htmlFor="pub-time" className="text-xs font-medium text-[var(--text-primary)]">
              {t('scheduledAtLabel')}
            </label>
            <Input
              id="pub-time"
              type="datetime-local"
              value={scheduledLocal}
              onChange={(e) => setScheduledLocal(e.target.value)}
              className="h-9 text-xs"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={!effectiveItemId || !effectiveConnId || scheduleMutation.isPending}
            className="w-full"
          >
            {t('submitBtn')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
