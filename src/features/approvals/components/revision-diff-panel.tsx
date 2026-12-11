'use client';

import * as React from 'react';
import { ArrowLeftRight, GitCommitHorizontal, RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import {
  useCompareRevisions,
  useReopenItem,
  useRequestRevisionChanges,
} from '../hooks/use-approvals';

export function RevisionDiffPanel({
  scope,
  itemId,
  currentRevisionNo,
}: {
  scope: BrandScope;
  itemId: string;
  currentRevisionNo: number;
}) {
  const t = useTranslations('approvals.diff');
  const [fromRev, setFromRev] = React.useState(Math.max(1, currentRevisionNo - 1));
  const [toRev, setToRev] = React.useState(Math.max(1, currentRevisionNo));
  const [compareActive, setCompareActive] = React.useState(false);

  const [changeReason, setChangeReason] = React.useState('');
  const [reopenReason, setReopenReason] = React.useState('');
  const [statusBanner, setStatusBanner] = React.useState<string | null>(null);

  const compareQuery = useCompareRevisions(scope, itemId || null, fromRev, toRev, compareActive);
  const requestChangesMutation = useRequestRevisionChanges(scope);
  const reopenMutation = useReopenItem(scope);

  const handleRequestChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemId || !changeReason.trim()) return;
    try {
      await requestChangesMutation.mutateAsync({
        itemId,
        revNo: currentRevisionNo,
        payload: { reason: changeReason.trim() },
      });
      setChangeReason('');
      setStatusBanner(t('changesRequestedMsg'));
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handleReopen = async () => {
    if (!itemId) return;
    try {
      await reopenMutation.mutateAsync({
        itemId,
        reason: reopenReason.trim() || undefined,
      });
      setReopenReason('');
      setStatusBanner(t('reopenedMsg'));
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const diff = compareQuery.data;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ArrowLeftRight className="h-4 w-4 text-[var(--brand-accent)]" />
            {t('title')}
          </CardTitle>
          <CardDescription>{t('description')}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1">
              <label htmlFor="diff-from" className="text-xs font-medium text-[var(--text-primary)]">
                {t('fromRevLabel')}
              </label>
              <Input
                id="diff-from"
                type="number"
                min={1}
                value={fromRev}
                onChange={(e) => setFromRev(Math.max(1, Number(e.target.value) || 1))}
                className="h-9 w-24 text-xs"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="diff-to" className="text-xs font-medium text-[var(--text-primary)]">
                {t('toRevLabel')}
              </label>
              <Input
                id="diff-to"
                type="number"
                min={1}
                value={toRev}
                onChange={(e) => setToRev(Math.max(1, Number(e.target.value) || 1))}
                className="h-9 w-24 text-xs"
              />
            </div>

            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={!itemId}
              onClick={() => {
                setCompareActive(true);
                void compareQuery.refetch();
              }}
            >
              {t('compareBtn')}
            </Button>
          </div>

          {diff && (
            <div className="space-y-3 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="font-mono">
                  v{diff.fromRevisionNo} &rarr; v{diff.toRevisionNo}
                </Badge>
                {diff.assetChanged && <Badge variant="apricot">{t('assetChanged')}</Badge>}
                {diff.overlayChanged && <Badge variant="apricot">{t('overlayChanged')}</Badge>}
                {diff.toChangeSummary && (
                  <span className="text-[var(--text-body)]">{diff.toChangeSummary}</span>
                )}
              </div>

              {Object.keys(diff.textPayloadChanges).length === 0 ? (
                <p className="text-[var(--text-muted)]">{t('noTextDiff')}</p>
              ) : (
                <div className="space-y-2">
                  {Object.entries(diff.textPayloadChanges).map(([field, change]) => (
                    <div
                      key={field}
                      className="grid gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 sm:grid-cols-2"
                    >
                      <div>
                        <p className="font-mono text-[10px] uppercase text-[var(--text-muted)]">
                          {field} ({t('before')})
                        </p>
                        <p className="mt-1 text-rose-700 dark:text-rose-300">
                          {String(change.before ?? '—')}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-[10px] uppercase text-[var(--text-muted)]">
                          {field} ({t('after')})
                        </p>
                        <p className="mt-1 text-emerald-700 dark:text-emerald-300">
                          {String(change.after ?? '—')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {statusBanner && (
        <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-mint)]/40 px-3 py-2 text-xs text-[var(--text-primary)]">
          {statusBanner}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <GitCommitHorizontal className="h-4 w-4 text-[var(--brand-accent)]" />
              {t('requestChangesTitle')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => void handleRequestChanges(e)} className="space-y-2.5">
              <textarea
                rows={3}
                value={changeReason}
                onChange={(e) => setChangeReason(e.target.value)}
                placeholder={t('requestChangesPlaceholder')}
                required
                className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs text-[var(--text-primary)]"
              />
              <Button
                type="submit"
                variant="soft"
                size="sm"
                disabled={!itemId || !changeReason.trim() || requestChangesMutation.isPending}
              >
                {t('requestChangesBtn')}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <RotateCcw className="h-4 w-4 text-[var(--brand-accent)]" />
              {t('reopenTitle')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            <Input
              value={reopenReason}
              onChange={(e) => setReopenReason(e.target.value)}
              placeholder={t('reopenPlaceholder')}
              className="h-9 text-xs"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!itemId || reopenMutation.isPending}
              onClick={() => void handleReopen()}
            >
              {t('reopenBtn')}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
