'use client';

import * as React from 'react';
import {
  BarChart3,
  FileSpreadsheet,
  Globe,
  KeyRound,
  LayoutGrid,
  Megaphone,
  MessageCircle,
  Play,
  Plug,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Unplug,
  Webhook,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { MorningPanel } from '@/components/ui/morning-panel';
import { envConfig } from '@/config/env.config';
import { useUiStore } from '@/stores/ui.store';
import {
  FALLBACK_CONNECTORS,
  getAuthModeKey,
  getChannelMeta,
  getConnectionStatusMeta,
  isSocialPublishingConnector,
  type ChannelCategoryGroup,
  type ChannelIconKey,
} from '../data/channel-catalog';
import {
  useConnections,
  useConnectors,
  useRevokeConnection,
  useStartOAuth,
  useSyncJobs,
  useTestConnection,
  useTriggerSyncJob,
} from '../hooks/use-integrations';
import type {
  ConnectionTestResult,
  ConnectionView,
  ConnectorDefinition,
  StartOAuthView,
} from '../types/integration.types';
import { ChannelSetupDialog } from './channel-setup-dialog';
import { TargetPickerDialog } from './target-picker-dialog';

function subscribeSelectTargetLocation(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('popstate', callback);
  return () => window.removeEventListener('popstate', callback);
}

function getSelectTargetSnapshot(): string | null {
  if (typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get('selectTarget');
}

function getSelectTargetServerSnapshot(): string | null {
  return null;
}

function renderChannelIcon(iconKey: ChannelIconKey, className = 'h-4 w-4') {
  switch (iconKey) {
    case 'megaphone':
      return <Megaphone className={className} />;
    case 'globe':
      return <Globe className={className} />;
    case 'shopping':
      return <ShoppingBag className={className} />;
    case 'message':
      return <MessageCircle className={className} />;
    case 'webhook':
      return <Webhook className={className} />;
    case 'chart':
      return <BarChart3 className={className} />;
    case 'file':
      return <FileSpreadsheet className={className} />;
    default:
      return <Plug className={className} />;
  }
}

function getToneSurfaceClass(tone: 'mint' | 'apricot' | 'sage' | 'ink'): string {
  switch (tone) {
    case 'mint':
      return 'bg-[var(--surface-mint)] text-[var(--text-primary)]';
    case 'apricot':
      return 'bg-[var(--surface-apricot)] text-[var(--brand-accent-ink)]';
    case 'ink':
      return 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]';
    default:
      return 'bg-[var(--surface-sage)] text-[var(--text-primary)]';
  }
}

export function ConnectionsPanel({
  orgId,
  workspaceId,
  brandId,
  brandName,
}: {
  orgId: string;
  workspaceId: string | null;
  brandId: string | null;
  brandName?: string | null;
}) {
  const t = useTranslations('integrations.connections');
  const advancedMode = useUiStore((s) => s.advancedMode);

  const connectorsQuery = useConnectors();
  const connectionsQuery = useConnections(orgId);
  const testMutation = useTestConnection(orgId);
  const revokeMutation = useRevokeConnection(orgId);
  const oauthMutation = useStartOAuth(orgId);
  const syncMutation = useTriggerSyncJob(orgId);

  const [categoryFilter, setCategoryFilter] = React.useState<ChannelCategoryGroup>('all');
  const [searchQuery, setSearchQuery] = React.useState('');

  const [wizardOpen, setWizardOpen] = React.useState(false);
  const [wizardConnector, setWizardConnector] = React.useState<ConnectorDefinition | null>(null);
  const [wizardConnection, setWizardConnection] = React.useState<ConnectionView | null>(null);

  const urlSelectTarget = React.useSyncExternalStore(
    subscribeSelectTargetLocation,
    getSelectTargetSnapshot,
    getSelectTargetServerSnapshot
  );
  const [manualTargetConnId, setManualTargetConnId] = React.useState<string | null>(null);
  const [dismissedUrlTarget, setDismissedUrlTarget] = React.useState<string | null>(null);

  const [selectedConnId, setSelectedConnId] = React.useState<string | null>(null);
  const [testResultsById, setTestResultsById] = React.useState<Record<string, ConnectionTestResult>>(
    {}
  );
  const [oauthResultsById, setOauthResultsById] = React.useState<Record<string, StartOAuthView>>(
    {}
  );

  const rawConnectors = connectorsQuery.data ?? [];
  const catalogConnectors = rawConnectors.length > 0 ? rawConnectors : FALLBACK_CONNECTORS;
  const connections = connectionsQuery.data?.content ?? [];

  const activeTargetConnId =
    manualTargetConnId ??
    (urlSelectTarget && urlSelectTarget !== dismissedUrlTarget ? urlSelectTarget : null);
  const targetPickerConnection =
    connections.find((c) => c.id === activeTargetConnId) ?? null;

  const connectorByCode = React.useMemo(() => {
    const map = new Map<string, ConnectorDefinition>();
    for (const item of catalogConnectors) {
      map.set(item.code, item);
    }
    return map;
  }, [catalogConnectors]);

  const filteredCatalog = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalogConnectors.filter((item) => {
      if (!item.active) return false;
      const meta = getChannelMeta(item);
      if (categoryFilter !== 'all' && meta.group !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.displayName.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        t(`catalogDescriptions.${meta.descriptionKey}`).toLowerCase().includes(q)
      );
    });
  }, [catalogConnectors, categoryFilter, searchQuery, t]);

  const syncJobsQuery = useSyncJobs(orgId, selectedConnId);
  const syncJobs = syncJobsQuery.data?.content ?? [];

  const openNewWizard = (connector: ConnectorDefinition) => {
    setWizardConnector(connector);
    setWizardConnection(null);
    setWizardOpen(true);
  };

  const openResumeAuthWizard = (conn: ConnectionView) => {
    const matched = connectorByCode.get(conn.connectorCode) ?? null;
    setWizardConnector(matched);
    setWizardConnection(conn);
    setWizardOpen(true);
  };

  const categories: ChannelCategoryGroup[] = ['all', 'social', 'commerce', 'data'];

  return (
    <div className="space-y-6">
      {/* Connected Channels Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Plug className="h-4 w-4 text-[var(--brand-accent)]" />
            {t('title')}
          </CardTitle>
          <CardDescription>{t('description')}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-3">
          {connections.length === 0 ? (
            <MorningPanel className="p-6 sm:p-7">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <p className="text-base font-semibold text-[var(--text-primary)]">
                    {t('emptyTitle')}
                  </p>
                  <p className="text-sm text-[var(--text-body)]">{t('empty')}</p>
                </div>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    const first = filteredCatalog[0] ?? catalogConnectors[0];
                    if (first) openNewWizard(first);
                  }}
                >
                  <Plus className="mr-1.5 h-4 w-4" />
                  {t('startFirstBtn')}
                </Button>
              </div>
            </MorningPanel>
          ) : (
            <div className="space-y-3">
              {connections.map((conn) => {
                const connector = connectorByCode.get(conn.connectorCode);
                const meta = getChannelMeta({
                  code: conn.connectorCode,
                  category: connector?.category ?? 'DATA',
                  authType: connector?.authType ?? 'API_KEY',
                });
                const statusMeta = getConnectionStatusMeta(conn, connector?.authType);
                const isOAuth = connector?.authType.toUpperCase() === 'OAUTH2';
                const connTestResult = testResultsById[conn.id];
                const connOauthResult = oauthResultsById[conn.id];
                const isShowingSync = selectedConnId === conn.id;

                return (
                  <div
                    key={conn.id}
                    className="space-y-3 rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 transition-colors"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="flex items-start gap-3">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] ${getToneSurfaceClass(
                            meta.accentTone
                          )}`}
                        >
                          {renderChannelIcon(meta.iconKey, 'h-4 w-4')}
                        </span>

                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-[var(--text-primary)]">
                              {conn.displayName}
                            </span>
                            <Badge variant={statusMeta.badgeVariant}>
                              {t(`statuses.${statusMeta.statusKey}`)}
                            </Badge>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                            <span>{connector?.displayName ?? conn.connectorCode}</span>
                            {advancedMode && (
                              <span className="font-mono text-[11px]">({conn.connectorCode})</span>
                            )}
                            {conn.externalAccountId && (
                              <span className="font-mono text-[11px]">
                                · ID: {conn.externalAccountId}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {statusMeta.statusKey === 'needs_auth' && (
                          <Button
                            type="button"
                            variant="accent"
                            size="sm"
                            onClick={() => openResumeAuthWizard(conn)}
                          >
                            <KeyRound className="mr-1 h-3.5 w-3.5" />
                            {t('completeAuthBtn')}
                          </Button>
                        )}

                        {isSocialPublishingConnector(conn.connectorCode) &&
                          statusMeta.statusKey !== 'revoked' && (
                            <Button
                              type="button"
                              variant="soft"
                              size="sm"
                              onClick={() => setManualTargetConnId(conn.id)}
                            >
                              <LayoutGrid className="mr-1 h-3.5 w-3.5" />
                              {t('selectTargetBtn')}
                            </Button>
                          )}

                        <Button
                          type="button"
                          variant="soft"
                          size="sm"
                          disabled={testMutation.isPending}
                          onClick={async () => {
                            try {
                              const res = await testMutation.mutateAsync(conn.id);
                              setTestResultsById((prev) => ({ ...prev, [conn.id]: res }));
                            } catch {
                              // Handled globally via QueryProvider MutationCache
                            }
                          }}
                        >
                          <Play className="mr-1 h-3.5 w-3.5" />
                          {t('testBtn')}
                        </Button>

                        {(isOAuth || advancedMode) && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={oauthMutation.isPending}
                            onClick={async () => {
                              try {
                                const res = await oauthMutation.mutateAsync({
                                  connectionId: conn.id,
                                  redirectUri:
                                    typeof window !== 'undefined'
                                      ? `${window.location.origin}/channels/oauth/callback`
                                      : `${envConfig.appUrl}/channels/oauth/callback`,
                                });
                                if (res.authorizationUrl && typeof window !== 'undefined') {
                                  try {
                                    window.location.assign(res.authorizationUrl);
                                    return;
                                  } catch {
                                    // Fallback to displaying state details
                                  }
                                }
                                setOauthResultsById((prev) => ({ ...prev, [conn.id]: res }));
                              } catch {
                                // Handled globally via QueryProvider MutationCache
                              }
                            }}
                          >
                            <KeyRound className="mr-1 h-3.5 w-3.5" />
                            {t('oauthBtn')}
                          </Button>
                        )}

                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          disabled={syncMutation.isPending || statusMeta.statusKey === 'revoked'}
                          onClick={() => {
                            setSelectedConnId(conn.id);
                            syncMutation.mutate({ connectionId: conn.id });
                          }}
                        >
                          <RefreshCw className="mr-1 h-3.5 w-3.5" />
                          {t('syncBtn')}
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={
                            revokeMutation.isPending || statusMeta.statusKey === 'revoked'
                          }
                          onClick={() => revokeMutation.mutate(conn.id)}
                        >
                          <Unplug className="mr-1 h-3.5 w-3.5" />
                          {t('revokeBtn')}
                        </Button>
                      </div>
                    </div>

                    {connTestResult && (
                      <div
                        className={`rounded-[12px] border px-3 py-2 text-xs ${
                          connTestResult.healthy
                            ? 'border-[var(--surface-mint-deep)]/40 bg-[var(--surface-mint)]/40 text-[var(--text-primary)]'
                            : 'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        <span className="font-semibold">
                          {connTestResult.healthy ? t('testHealthy') : t('testUnhealthy')}:
                        </span>{' '}
                        <span>{connTestResult.message}</span>
                      </div>
                    )}

                    {connOauthResult && (
                      <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs">
                        <p className="font-semibold text-[var(--text-primary)]">{t('oauthReady')}</p>
                        <p className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                          state: {connOauthResult.state} · method:{' '}
                          {connOauthResult.codeChallengeMethod}
                        </p>
                      </div>
                    )}

                    {isShowingSync && syncJobs.length > 0 && (
                      <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-2.5">
                        <p className="text-xs font-semibold text-[var(--text-primary)]">
                          {t('syncJobsTitle')}
                        </p>
                        {syncJobs.map((job) => (
                          <div
                            key={job.id}
                            className="flex items-center justify-between rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                          >
                            <span className="font-mono text-[11px]">{job.syncMode}</span>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[11px] text-[var(--text-muted)]">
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
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Channel Marketplace Section */}
      <Card>
        <CardHeader>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <CardTitle className="text-base">{t('catalogTitle')}</CardTitle>
              <CardDescription>{t('catalogSubtitle')}</CardDescription>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchPlaceholder')}
                aria-label={t('searchPlaceholder')}
                className="h-9 pl-8 text-xs"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-2">
            {categories.map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-body)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  {t(`categories.${cat}`)}
                </button>
              );
            })}
          </div>
        </CardHeader>

        <CardContent>
          {filteredCatalog.length === 0 ? (
            <p className="py-6 text-center text-xs text-[var(--text-muted)]">
              {t('noCatalogMatch')}
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCatalog.map((connector) => {
                const meta = getChannelMeta(connector);
                const authMode = getAuthModeKey(connector.authType);
                return (
                  <div
                    key={connector.id}
                    className="flex flex-col justify-between gap-3 rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 transition-all hover:border-[var(--text-muted)]/50 hover:bg-[var(--bg-surface)]"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] ${getToneSurfaceClass(
                            meta.accentTone
                          )}`}
                        >
                          {renderChannelIcon(meta.iconKey, 'h-4 w-4')}
                        </span>
                        <Badge variant="outline" className="text-[11px]">
                          {t(`authModes.${authMode}`)}
                        </Badge>
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-[var(--text-primary)]">
                          {connector.displayName}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                          {t(`catalogDescriptions.${meta.descriptionKey}`)}
                        </p>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="soft"
                      size="sm"
                      className="w-full"
                      onClick={() => openNewWizard(connector)}
                    >
                      <Plus className="mr-1.5 h-3.5 w-3.5" />
                      {t('connectBtn')}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <ChannelSetupDialog
        open={wizardOpen}
        onOpenChange={setWizardOpen}
        orgId={orgId}
        workspaceId={workspaceId}
        brandId={brandId}
        brandName={brandName}
        connector={wizardConnector}
        initialConnection={wizardConnection}
      />

      <TargetPickerDialog
        open={Boolean(targetPickerConnection)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setManualTargetConnId(null);
            if (urlSelectTarget) {
              setDismissedUrlTarget(urlSelectTarget);
            }
          }
        }}
        orgId={orgId}
        connection={targetPickerConnection}
      />
    </div>
  );
}
