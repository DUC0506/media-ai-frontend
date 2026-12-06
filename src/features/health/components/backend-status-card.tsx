'use client';

import { Activity, RefreshCw, Server } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { envConfig } from '@/config/env.config';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import { formatDateTime } from '@/lib/utils';
import { useI18n } from '@/providers/i18n-provider';
import { useHealthCheck } from '../hooks/use-health-check';

export function BackendStatusCard() {
  const t = useTranslations('health');
  const { locale } = useI18n();
  const { data, isLoading, isError, isFetching, refetch } = useHealthCheck();

  const endpointUrl = `${envConfig.apiOrigin}${API_ENDPOINTS.HEALTH}`;

  return (
    <Card className="border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[var(--surface-mint)] text-[var(--text-primary)]">
            <Server className="h-4 w-4" />
          </span>
          <div>
            <CardTitle className="text-base">{t('title')}</CardTitle>
            <p className="font-mono text-xs text-[var(--text-muted)]">
              {t('endpointLabel')}: {endpointUrl}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isLoading ? (
            <Badge variant="warning">{t('statusChecking')}</Badge>
          ) : isError ? (
            <Badge variant="danger">{t('statusOffline')}</Badge>
          ) : (
            <Badge variant="success">
              <Activity className="h-3 w-3" />
              {t('statusOnline')}
            </Badge>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            disabled={isFetching}
          >
            <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            {t('refresh')}
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {data ? (
          <div className="grid gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 sm:grid-cols-3">
            <div>
              <p className="text-xs text-[var(--text-muted)]">{t('serviceLabel')}</p>
              <p className="mt-0.5 font-mono text-sm font-semibold">{data.service}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-muted)]">Status</p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-emerald-500">
                {data.status}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--text-muted)]">{t('timestampLabel')}</p>
              <p className="mt-0.5 font-mono text-xs text-[var(--text-primary)]">
                {formatDateTime(data.timestamp, locale)}
              </p>
            </div>
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 px-4 py-3 text-xs text-[var(--text-muted)]">
            {isLoading ? t('statusChecking') : t('offlineHint', { origin: envConfig.apiOrigin })}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
