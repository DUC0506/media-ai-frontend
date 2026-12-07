'use client';

import * as React from 'react';
import { Coins, Receipt, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { OrgSettingsNav } from '@/features/settings/components/org-settings-nav';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import {
  useAssetCostTrace,
  useCostLedgerEntries,
  useCostLedgerSummary,
} from '../hooks/use-cost-ledger';
import { AI_CAPABILITIES, type AiCapability } from '../types/cost-ledger.types';

function formatUsdFromMicros(microUsd: number): string {
  return `$${(microUsd / 1_000_000).toFixed(4)}`;
}

export function CostLedgerWorkspace() {
  const t = useTranslations('costLedger');
  const { activeOrgId, activeWorkspaceId, activeBrandId } = useTenantContext();

  const [capabilityFilter, setCapabilityFilter] = React.useState<AiCapability | ''>('');
  const [providerFilter, setProviderFilter] = React.useState('');
  const [assetInput, setAssetInput] = React.useState('');
  const [trackedAssetId, setTrackedAssetId] = React.useState<string | null>(null);

  const summaryQuery = useCostLedgerSummary(activeOrgId, activeWorkspaceId, activeBrandId);
  const entriesQuery = useCostLedgerEntries(activeOrgId, {
    capability: capabilityFilter,
    providerCode: providerFilter,
  });
  const assetTraceQuery = useAssetCostTrace(activeOrgId, trackedAssetId);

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

  const summary = summaryQuery.data;
  const entries = entriesQuery.data?.content ?? [];
  const trace = assetTraceQuery.data;

  const handleTraceAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetInput.trim()) return;
    setTrackedAssetId(assetInput.trim());
  };

  return (
    <div className="space-y-5">
      <OrgSettingsNav />

      <div>
        <div className="flex items-center gap-2">
          <Receipt className="h-5 w-5 text-[var(--brand-accent)]" />
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {t('title')}
          </h1>
        </div>
        <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
      </div>

      {summary && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-[var(--text-muted)]">{t('kpis.totalCostUsd')}</p>
              <p className="mt-1 font-mono text-xl font-semibold text-[var(--text-primary)]">
                {formatUsdFromMicros(summary.totals.totalCostMicroUsd)}
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                {summary.totals.totalCalls} calls
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-[var(--text-muted)]">{t('kpis.totalCredits')}</p>
              <p className="mt-1 font-mono text-xl font-semibold text-[var(--text-primary)]">
                {summary.totals.totalCreditsCharged}
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                {summary.totals.succeededCalls} OK / {summary.totals.failedCalls} failed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <p className="text-xs text-[var(--text-muted)]">{t('kpis.approvedAssets')}</p>
              <p className="mt-1 font-mono text-xl font-semibold text-[var(--text-primary)]">
                {summary.approvedAssetCount}
              </p>
            </CardContent>
          </Card>

          <Card className="border-[var(--surface-mint-deep)]/50 bg-[var(--surface-mint)]/35">
            <CardContent className="p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  {t('kpis.costPerApprovedAsset')}
                </p>
                <Coins className="h-4 w-4 text-[var(--brand-accent)]" />
              </div>
              <p className="mt-1 font-mono text-xl font-semibold text-[var(--text-primary)]">
                {formatUsdFromMicros(summary.costPerApprovedAssetMicroUsd)}
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-body)]">
                {summary.creditsPerApprovedAsset.toFixed(2)} cr / asset
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {summary && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('breakdown.byCapability')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {summary.byCapability.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)]">{t('breakdown.empty')}</p>
              ) : (
                summary.byCapability.map((row) => (
                  <div
                    key={row.groupKey}
                    className="flex items-center justify-between rounded-[10px] border border-[var(--border-subtle)] p-2.5 text-xs"
                  >
                    <span className="font-semibold text-[var(--text-primary)]">{row.groupKey}</span>
                    <span className="font-mono text-[var(--text-body)]">
                      {row.callCount} calls · {formatUsdFromMicros(row.totalCostMicroUsd)} ·{' '}
                      {row.totalCreditsCharged} cr
                    </span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('breakdown.byProvider')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {summary.byProvider.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)]">{t('breakdown.empty')}</p>
              ) : (
                summary.byProvider.map((row) => (
                  <div
                    key={row.groupKey}
                    className="flex items-center justify-between rounded-[10px] border border-[var(--border-subtle)] p-2.5 text-xs"
                  >
                    <span className="font-semibold text-[var(--text-primary)]">{row.groupKey}</span>
                    <span className="font-mono text-[var(--text-body)]">
                      {row.callCount} calls · {formatUsdFromMicros(row.totalCostMicroUsd)} ·{' '}
                      {row.totalCreditsCharged} cr
                    </span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Search className="h-4 w-4 text-[var(--brand-accent)]" />
            {t('assetTrace.title')}
          </CardTitle>
          <CardDescription>{t('assetTrace.description')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <form onSubmit={handleTraceAsset} className="flex flex-wrap gap-2">
            <Input
              value={assetInput}
              onChange={(e) => setAssetInput(e.target.value)}
              placeholder={t('assetTrace.placeholder')}
              className="max-w-sm"
            />
            <Button type="submit" size="sm" disabled={!assetInput.trim()}>
              {t('assetTrace.submitBtn')}
            </Button>
          </form>

          {trace && (
            <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-semibold text-[var(--text-primary)]">
                  asset: {trace.assetId}
                </span>
                <Badge variant="mint">
                  {trace.totals.totalCalls} calls · {formatUsdFromMicros(trace.totals.totalCostMicroUsd)} ·{' '}
                  {trace.totals.totalCreditsCharged} cr
                </Badge>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <CardTitle className="text-base">{t('entriesTitle')}</CardTitle>
            <div className="flex flex-wrap gap-2">
              <select
                aria-label={t('filterCapabilityAria')}
                value={capabilityFilter}
                onChange={(e) => setCapabilityFilter(e.target.value as AiCapability | '')}
                className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
              >
                <option value="">{t('allCapabilities')}</option>
                {AI_CAPABILITIES.map((cap) => (
                  <option key={cap} value={cap}>
                    {cap}
                  </option>
                ))}
              </select>
              <Input
                value={providerFilter}
                onChange={(e) => setProviderFilter(e.target.value)}
                placeholder={t('providerPlaceholder')}
                className="h-9 w-44 text-xs"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {entries.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">{t('entriesEmpty')}</p>
          ) : (
            entries.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col justify-between gap-2 rounded-[10px] border border-[var(--border-subtle)] p-3 text-xs sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[var(--text-primary)]">
                      {entry.providerCode}/{entry.modelCode}
                    </span>
                    <Badge variant="outline">{entry.capability}</Badge>
                    <Badge variant={entry.status === 'SUCCEEDED' ? 'mint' : 'danger'}>
                      {entry.status}
                    </Badge>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                    in={entry.inputTokens} out={entry.outputTokens} · {entry.latencyMs}ms
                  </p>
                </div>
                <span className="font-mono font-semibold text-[var(--text-primary)]">
                  {formatUsdFromMicros(entry.costMicroUsd)} ({entry.creditsCharged} cr)
                </span>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
