'use client';

import * as React from 'react';
import { ShieldOff } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { humanizeGovernanceTargetType } from '@/lib/i18n/human-labels';
import {
  useGovernanceExceptions,
  useGrantGovernanceException,
  useRevokeGovernanceException,
} from '../hooks/use-governance';
import type { GovernanceExceptionTargetType } from '../types/governance.types';

export function GovernanceExceptionsPanel({ scope }: { scope: BrandScope }) {
  const t = useTranslations('governance.exceptions');
  const locale = useLocale();
  const exceptionsQuery = useGovernanceExceptions(scope);
  const grantMutation = useGrantGovernanceException(scope);
  const revokeMutation = useRevokeGovernanceException(scope);

  const [ruleVersionId, setRuleVersionId] = React.useState('');
  const [targetType, setTargetType] =
    React.useState<GovernanceExceptionTargetType>('CREATIVE_REVISION');
  const [targetId, setTargetId] = React.useState('');
  const [reason, setReason] = React.useState('');

  const handleGrant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleVersionId.trim() || !targetId.trim() || !reason.trim()) return;
    try {
      await grantMutation.mutateAsync({
        ruleVersionId: ruleVersionId.trim(),
        targetType,
        targetId: targetId.trim(),
        reason: reason.trim(),
      });
      setTargetId('');
      setReason('');
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const exceptions = exceptionsQuery.data ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t('title')}</CardTitle>
        <CardDescription>{t('description')}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <form
          onSubmit={(e) => void handleGrant(e)}
          className="space-y-2.5 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
        >
          <div className="grid gap-2 sm:grid-cols-3">
            <Input
              value={ruleVersionId}
              onChange={(e) => setRuleVersionId(e.target.value)}
              placeholder={t('ruleVersionIdPlaceholder')}
              className="h-9 font-mono text-xs"
              required
            />
            <select
              value={targetType}
              onChange={(e) => setTargetType(e.target.value as GovernanceExceptionTargetType)}
              aria-label={t('targetTypeLabel')}
              className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs"
            >
              <option value="CREATIVE_REVISION">
                {humanizeGovernanceTargetType('CREATIVE_REVISION', locale)}
              </option>
              <option value="ASSET_VERSION">
                {humanizeGovernanceTargetType('ASSET_VERSION', locale)}
              </option>
            </select>
            <Input
              value={targetId}
              onChange={(e) => setTargetId(e.target.value)}
              placeholder={t('targetIdPlaceholder')}
              className="h-9 font-mono text-xs"
              required
            />
          </div>

          <Input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={t('reasonPlaceholder')}
            className="h-9 text-xs"
            required
          />

          <Button type="submit" variant="primary" size="sm" disabled={grantMutation.isPending}>
            {t('grantBtn')}
          </Button>
        </form>

        {exceptions.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">{t('empty')}</p>
        ) : (
          <div className="space-y-2">
            {exceptions.map((ex) => (
              <div
                key={ex.id}
                className="flex flex-col justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="outline">{ex.targetType}</Badge>
                    <span className="font-mono font-semibold">{ex.targetId}</span>
                    {ex.revokedAt && <Badge variant="apricot">{t('revokedBadge')}</Badge>}
                  </div>
                  <p className="text-[var(--text-body)]">{ex.reason}</p>
                </div>

                {!ex.revokedAt && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={revokeMutation.isPending}
                    onClick={() => revokeMutation.mutate(ex.id)}
                  >
                    <ShieldOff className="mr-1 h-3.5 w-3.5" />
                    {t('revokeBtn')}
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
