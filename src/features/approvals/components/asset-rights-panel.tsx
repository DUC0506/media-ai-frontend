'use client';

import * as React from 'react';
import { FileCheck2, ShieldAlert } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAssets } from '@/features/assets/hooks/use-assets';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import {
  useRecordRightsClearance,
  useRevokeRightsClearance,
  useRightsClearances,
} from '../hooks/use-approvals';
import type { AssetIntendedUsage, AssetRightsStatus } from '../types/approval.types';

function getRightsVariant(status: string): 'mint' | 'apricot' | 'outline' {
  if (status === 'CLEARED') return 'mint';
  if (status === 'PENDING' || status === 'NEEDS_REVIEW') return 'apricot';
  return 'outline';
}

export function AssetRightsPanel({
  scope,
  initialAssetId,
}: {
  scope: BrandScope;
  initialAssetId?: string | null;
}) {
  const t = useTranslations('approvals.rights');
  const assetsQuery = useAssets(scope, { page: 0, size: 50 });
  const assets = assetsQuery.data?.content ?? [];

  const [manualAssetId, setManualAssetId] = React.useState('');
  const [verNo, setVerNo] = React.useState(1);
  const [intendedUsage, setIntendedUsage] = React.useState<AssetIntendedUsage>('PAID_ADS');
  const [status, setStatus] = React.useState<AssetRightsStatus>('CLEARED');
  const [channelsInput, setChannelsInput] = React.useState('FACEBOOK, TIKTOK');
  const [evidenceNotes, setEvidenceNotes] = React.useState('');

  const activeAssetId = manualAssetId || initialAssetId || assets[0]?.id || '';
  const historyQuery = useRightsClearances(scope, activeAssetId || null, verNo);
  const recordMutation = useRecordRightsClearance(scope);
  const revokeMutation = useRevokeRightsClearance(scope);

  const handleRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAssetId) return;
    const permittedChannels = channelsInput
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);

    try {
      await recordMutation.mutateAsync({
        assetId: activeAssetId,
        verNo,
        payload: {
          intendedUsage,
          status,
          permittedChannels: permittedChannels.length > 0 ? permittedChannels : undefined,
          evidenceNotes: evidenceNotes.trim() || undefined,
        },
      });
      setEvidenceNotes('');
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const clearances = historyQuery.data ?? [];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FileCheck2 className="h-4 w-4 text-[var(--brand-accent)]" />
            {t('title')}
          </CardTitle>
          <CardDescription>{t('description')}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1 sm:col-span-2">
              <label htmlFor="rights-asset" className="text-xs font-medium text-[var(--text-primary)]">
                {t('assetLabel')}
              </label>
              {assets.length > 0 ? (
                <select
                  id="rights-asset"
                  value={activeAssetId}
                  onChange={(e) => setManualAssetId(e.target.value)}
                  className="h-10 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
                >
                  {assets.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.title} (v{a.currentVersionNo})
                    </option>
                  ))}
                </select>
              ) : (
                <Input
                  id="rights-asset"
                  value={manualAssetId}
                  onChange={(e) => setManualAssetId(e.target.value)}
                  placeholder={t('assetIdPlaceholder')}
                  className="h-10 text-xs"
                />
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="rights-ver" className="text-xs font-medium text-[var(--text-primary)]">
                {t('versionLabel')}
              </label>
              <Input
                id="rights-ver"
                type="number"
                min={1}
                value={verNo}
                onChange={(e) => setVerNo(Math.max(1, Number(e.target.value) || 1))}
                className="h-10 text-xs"
              />
            </div>
          </div>

          <form
            onSubmit={(e) => void handleRecord(e)}
            className="space-y-3 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
          >
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="space-y-1">
                <label htmlFor="rights-usage" className="text-xs font-medium text-[var(--text-primary)]">
                  {t('usageLabel')}
                </label>
                <select
                  id="rights-usage"
                  value={intendedUsage}
                  onChange={(e) => setIntendedUsage(e.target.value as AssetIntendedUsage)}
                  className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs"
                >
                  <option value="ORGANIC_SOCIAL">ORGANIC_SOCIAL</option>
                  <option value="PAID_ADS">PAID_ADS</option>
                  <option value="ECOMMERCE">ECOMMERCE</option>
                  <option value="PRINT">PRINT</option>
                  <option value="ALL_COMMERCIAL">ALL_COMMERCIAL</option>
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor="rights-status" className="text-xs font-medium text-[var(--text-primary)]">
                  {t('statusLabel')}
                </label>
                <select
                  id="rights-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as AssetRightsStatus)}
                  className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs"
                >
                  <option value="CLEARED">CLEARED</option>
                  <option value="NEEDS_REVIEW">NEEDS_REVIEW</option>
                  <option value="PENDING">PENDING</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
              </div>
            </div>

            <Input
              value={channelsInput}
              onChange={(e) => setChannelsInput(e.target.value)}
              placeholder={t('channelsPlaceholder')}
              className="h-9 text-xs"
            />
            <Input
              value={evidenceNotes}
              onChange={(e) => setEvidenceNotes(e.target.value)}
              placeholder={t('notesPlaceholder')}
              className="h-9 text-xs"
            />

            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={!activeAssetId || recordMutation.isPending}
            >
              {t('recordBtn')}
            </Button>
          </form>

          {clearances.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">{t('empty')}</p>
          ) : (
            <div className="space-y-2">
              {clearances.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-col justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={getRightsVariant(c.status)}>{c.status}</Badge>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {c.intendedUsage}
                      </Badge>
                      {c.current && <Badge variant="mint">{t('currentBadge')}</Badge>}
                    </div>
                    {c.permittedChannels.length > 0 && (
                      <p className="font-mono text-[11px] text-[var(--text-muted)]">
                        {c.permittedChannels.join(', ')}
                      </p>
                    )}
                    {c.evidenceNotes && <p className="text-[var(--text-body)]">{c.evidenceNotes}</p>}
                  </div>

                  {c.current && c.status === 'CLEARED' && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={revokeMutation.isPending}
                      onClick={() =>
                        revokeMutation.mutate({
                          assetId: c.assetId,
                          verNo: c.assetVersionNo,
                          payload: { intendedUsage: c.intendedUsage as AssetIntendedUsage },
                        })
                      }
                    >
                      <ShieldAlert className="mr-1 h-3.5 w-3.5" />
                      {t('revokeBtn')}
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
