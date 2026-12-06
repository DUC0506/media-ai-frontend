'use client';

import * as React from 'react';
import { KeyRound, Play, Plug, RefreshCw, Unplug } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  useConnections,
  useConnectors,
  useCreateConnection,
  useRevokeConnection,
  useStartOAuth,
  useSyncJobs,
  useTestConnection,
  useTriggerSyncJob,
} from '../hooks/use-integrations';
import type { ConnectionTestResult, StartOAuthView } from '../types/integration.types';

export function ConnectionsPanel({
  orgId,
  workspaceId,
  brandId,
}: {
  orgId: string;
  workspaceId: string | null;
  brandId: string | null;
}) {
  const t = useTranslations('integrations.connections');
  const connectorsQuery = useConnectors();
  const connectionsQuery = useConnections(orgId);
  const createMutation = useCreateConnection(orgId);
  const testMutation = useTestConnection(orgId);
  const revokeMutation = useRevokeConnection(orgId);
  const oauthMutation = useStartOAuth(orgId);
  const syncMutation = useTriggerSyncJob(orgId);

  const [connectorCode, setConnectorCode] = React.useState('');
  const [displayName, setDisplayName] = React.useState('');
  const [externalAccountId, setExternalAccountId] = React.useState('');
  const [selectedConnId, setSelectedConnId] = React.useState<string | null>(null);
  const [testResult, setTestResult] = React.useState<ConnectionTestResult | null>(null);
  const [oauthResult, setOauthResult] = React.useState<StartOAuthView | null>(null);

  const connectors = connectorsQuery.data ?? [];
  const connections = connectionsQuery.data?.content ?? [];
  const effectiveCode = connectorCode || connectors[0]?.code || 'META_ADS';

  const syncJobsQuery = useSyncJobs(orgId, selectedConnId);
  const syncJobs = syncJobsQuery.data?.content ?? [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    await createMutation.mutateAsync({
      workspaceId,
      brandId,
      connectorCode: effectiveCode,
      displayName: displayName.trim(),
      externalAccountId: externalAccountId.trim() || undefined,
    });
    setDisplayName('');
    setExternalAccountId('');
  };

  return (
    <div className="space-y-4">
      {connectors.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">{t('catalogTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {connectors.map((c) => (
              <Badge key={c.id} variant="outline" className="font-mono text-[11px]">
                {c.displayName} ({c.code} · {c.authType})
              </Badge>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Plug className="h-4 w-4 text-[var(--brand-accent)]" />
            {t('title')}
          </CardTitle>
          <CardDescription>{t('description')}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <form
            onSubmit={(e) => void handleCreate(e)}
            className="grid gap-2 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 sm:grid-cols-4"
          >
            <select
              value={effectiveCode}
              onChange={(e) => setConnectorCode(e.target.value)}
              aria-label={t('connectorLabel')}
              className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs"
            >
              {connectors.length > 0 ? (
                connectors.map((c) => (
                  <option key={c.id} value={c.code}>
                    {c.displayName}
                  </option>
                ))
              ) : (
                <option value="META_ADS">Meta Ads</option>
              )}
            </select>
            <Input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder={t('displayNamePlaceholder')}
              className="h-9 text-xs"
              required
            />
            <Input
              value={externalAccountId}
              onChange={(e) => setExternalAccountId(e.target.value)}
              placeholder={t('externalIdPlaceholder')}
              className="h-9 font-mono text-xs"
            />
            <Button type="submit" variant="primary" size="sm" disabled={createMutation.isPending}>
              {t('createBtn')}
            </Button>
          </form>

          {testResult && (
            <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-mint)]/40 p-3 text-xs">
              <span className="font-semibold">
                {testResult.healthy ? t('testHealthy') : t('testUnhealthy')}:
              </span>{' '}
              <span>{testResult.message}</span>
            </div>
          )}

          {oauthResult && (
            <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
              <p className="font-semibold text-[var(--text-primary)]">{t('oauthReady')}</p>
              <p className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                state: {oauthResult.state} · method: {oauthResult.codeChallengeMethod}
              </p>
            </div>
          )}

          {connections.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">{t('empty')}</p>
          ) : (
            <div className="space-y-2">
              {connections.map((conn) => (
                <div
                  key={conn.id}
                  className="flex flex-col justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-[var(--text-primary)]">
                        {conn.displayName}
                      </span>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {conn.connectorCode}
                      </Badge>
                      <Badge variant={conn.status === 'ACTIVE' ? 'mint' : 'apricot'}>
                        {conn.status}
                      </Badge>
                    </div>
                    {conn.externalAccountId && (
                      <p className="font-mono text-[11px] text-[var(--text-muted)]">
                        {conn.externalAccountId}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <Button
                      type="button"
                      variant="soft"
                      size="sm"
                      disabled={testMutation.isPending}
                      onClick={async () => {
                        const res = await testMutation.mutateAsync(conn.id);
                        setTestResult(res);
                      }}
                    >
                      <Play className="mr-1 h-3.5 w-3.5" />
                      {t('testBtn')}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={oauthMutation.isPending}
                      onClick={async () => {
                        const res = await oauthMutation.mutateAsync({
                          connectionId: conn.id,
                          redirectUri:
                            typeof window !== 'undefined'
                              ? `${window.location.origin}/settings/integrations`
                              : 'http://localhost:3000/settings/integrations',
                        });
                        setOauthResult(res);
                      }}
                    >
                      <KeyRound className="mr-1 h-3.5 w-3.5" />
                      {t('oauthBtn')}
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={syncMutation.isPending}
                      onClick={async () => {
                        setSelectedConnId(conn.id);
                        await syncMutation.mutateAsync({ connectionId: conn.id });
                      }}
                    >
                      <RefreshCw className="mr-1 h-3.5 w-3.5" />
                      {t('syncBtn')}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={revokeMutation.isPending}
                      onClick={() => void revokeMutation.mutateAsync(conn.id)}
                    >
                      <Unplug className="mr-1 h-3.5 w-3.5" />
                      {t('revokeBtn')}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {selectedConnId && syncJobs.length > 0 && (
            <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
              <p className="text-xs font-semibold text-[var(--text-primary)]">{t('syncJobsTitle')}</p>
              {syncJobs.map((job) => (
                <div
                  key={job.id}
                  className="flex items-center justify-between rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
                >
                  <span className="font-mono">{job.syncMode}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[var(--text-muted)]">
                      {job.recordsProcessed} ok / {job.recordsFailed} err
                    </span>
                    <Badge variant={job.status === 'SUCCEEDED' ? 'mint' : 'apricot'}>
                      {job.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
