'use client';

import * as React from 'react';
import { Check, CheckCircle2, Globe, Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { notify } from '@/stores/notification.store';
import { useConnectionTargets, useSelectConnectionTarget } from '../hooks/use-integrations';
import type { ConnectionView, SocialPublishTarget } from '../types/integration.types';

export interface TargetPickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orgId: string;
  connection: ConnectionView | null;
}

export function TargetPickerDialog({
  open,
  onOpenChange,
  orgId,
  connection,
}: TargetPickerDialogProps) {
  const t = useTranslations('integrations.targetPicker');
  const tCommon = useTranslations('common');

  const targetsQuery = useConnectionTargets(orgId, connection?.id ?? null, open);
  const selectMutation = useSelectConnectionTarget(orgId);

  const targets = targetsQuery.data ?? [];

  const handleSelect = async (target: SocialPublishTarget) => {
    if (!connection) return;
    try {
      await selectMutation.mutateAsync({
        connectionId: connection.id,
        payload: {
          targetId: target.targetId,
          displayName: target.name,
        },
      });
      notify.success(t('selectedToast', { name: target.name }));
      onOpenChange(false);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader>
        <DialogTitle>{t('title')}</DialogTitle>
        <DialogDescription>
          {connection ? t('description', { channel: connection.displayName }) : t('descriptionFallback')}
        </DialogDescription>
      </DialogHeader>

      <div className="my-4 space-y-2.5">
        {targetsQuery.isLoading ? (
          <div className="flex items-center justify-center gap-2 py-8 text-xs text-[var(--text-muted)]">
            <Loader2 className="h-4 w-4 animate-spin text-[var(--brand-accent)]" />
            <span>{t('loading')}</span>
          </div>
        ) : targetsQuery.isError ? (
          <div className="rounded-[12px] border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
            <p className="font-semibold">{t('errorTitle')}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => void targetsQuery.refetch()}
            >
              {tCommon('retry')}
            </Button>
          </div>
        ) : targets.length === 0 ? (
          <div className="rounded-[12px] border border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-center text-xs text-[var(--text-muted)]">
            {t('empty')}
          </div>
        ) : (
          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {targets.map((target) => {
              const isSelected = connection?.externalAccountId === target.targetId;
              return (
                <button
                  key={target.targetId}
                  type="button"
                  disabled={selectMutation.isPending}
                  onClick={() => void handleSelect(target)}
                  className={`flex w-full items-center justify-between gap-3 rounded-[14px] border p-3 text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[var(--brand-primary)] bg-[var(--surface-mint)]/35'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--text-muted)]/50 hover:bg-[var(--bg-surface)]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {target.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={target.avatarUrl}
                        alt={target.name}
                        className="h-9 w-9 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--surface-sage)] text-[var(--text-primary)]">
                        <Globe className="h-4 w-4" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {target.name}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                        {target.category && <span>{target.category}</span>}
                        <span className="font-mono">· {target.targetId}</span>
                      </div>
                    </div>
                  </div>

                  {isSelected ? (
                    <Badge variant="mint" className="shrink-0">
                      <CheckCircle2 className="mr-1 h-3 w-3" />
                      {t('currentBadge')}
                    </Badge>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]">
                      <Check className="h-3 w-3" />
                      {t('chooseBtn')}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
          {tCommon('close')}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
