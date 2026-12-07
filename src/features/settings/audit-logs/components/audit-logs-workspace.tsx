'use client';

import * as React from 'react';
import { FileSearch } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { OrgSettingsNav } from '@/features/settings/components/org-settings-nav';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { useAuditLogs } from '../hooks/use-audit-logs';

export function AuditLogsWorkspace() {
  const t = useTranslations('auditLogs');
  const { activeOrgId } = useTenantContext();

  const [actionFilter, setActionFilter] = React.useState('');
  const [resourceFilter, setResourceFilter] = React.useState('');
  const [page, setPage] = React.useState(0);

  const logsQuery = useAuditLogs(
    activeOrgId,
    {
      action: actionFilter,
      resourceType: resourceFilter,
    },
    page
  );

  if (!activeOrgId) {
    return (
      <div className="space-y-5">
        <OrgSettingsNav />
        <Card>
          <CardContent className="py-8 text-sm text-[var(--text-muted)]">
            {t('noOrgSelected')}
          </CardContent>
        </Card>
      </div>
    );
  }

  const pageData = logsQuery.data;
  const logs = pageData?.content ?? [];

  return (
    <div className="space-y-5">
      <OrgSettingsNav />

      <div>
        <div className="flex items-center gap-2">
          <FileSearch className="h-5 w-5 text-[var(--brand-accent)]" />
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {t('title')}
          </h1>
        </div>
        <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <CardTitle className="text-base">{t('listTitle')}</CardTitle>
            <div className="flex flex-wrap gap-2">
              <Input
                value={actionFilter}
                onChange={(e) => {
                  setActionFilter(e.target.value);
                  setPage(0);
                }}
                placeholder={t('actionPlaceholder')}
                className="h-9 w-44 text-xs"
              />
              <Input
                value={resourceFilter}
                onChange={(e) => {
                  setResourceFilter(e.target.value);
                  setPage(0);
                }}
                placeholder={t('resourcePlaceholder')}
                className="h-9 w-44 text-xs"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {logs.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">{t('empty')}</p>
          ) : (
            logs.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col justify-between gap-2 rounded-[10px] border border-[var(--border-subtle)] p-3 text-xs sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      {entry.action}
                    </span>
                    <Badge variant="outline">
                      {entry.resourceType}
                      {entry.resourceId ? `:${entry.resourceId}` : ''}
                    </Badge>
                    <Badge variant={entry.outcome === 'SUCCESS' ? 'mint' : 'danger'}>
                      {entry.outcome}
                    </Badge>
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                    {entry.actorType} · actor={entry.actorUserId ?? 'system'} · trace=
                    {entry.traceId ?? 'n/a'}
                  </p>
                </div>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  {entry.createdAt}
                </span>
              </div>
            ))
          )}

          {pageData && pageData.totalPages > 1 && (
            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={pageData.first}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                {t('prevBtn')}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={pageData.last}
                onClick={() => setPage((p) => p + 1)}
              >
                {t('nextBtn')}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
