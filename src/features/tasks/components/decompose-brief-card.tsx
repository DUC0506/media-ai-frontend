'use client';

import * as React from 'react';
import { Sparkles } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { StepBars } from '@/components/ui/step-bars';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useCampaigns } from '@/features/campaigns/hooks/use-campaigns';
import { humanizeTaskStatus } from '@/lib/i18n/human-labels';
import { useCampaignProgress, useDecomposeBrief } from '../hooks/use-tasks';
import type { BriefDecompositionView } from '../types/task.types';

export function DecomposeBriefCard({
  scope,
  selectedCampaignId,
  onSelectCampaign,
}: {
  scope: BrandScope;
  selectedCampaignId: string;
  onSelectCampaign: (campaignId: string) => void;
}) {
  const t = useTranslations('tasks.pm');
  const locale = useLocale();
  const campaignsQuery = useCampaigns(scope);
  const campaigns = campaignsQuery.data?.content ?? [];
  const effectiveCampaignId = selectedCampaignId || campaigns[0]?.id || '';

  const progressQuery = useCampaignProgress(scope, effectiveCampaignId || null);
  const decomposeMutation = useDecomposeBrief(scope);

  const [briefText, setBriefText] = React.useState('');
  const [lastResult, setLastResult] = React.useState<BriefDecompositionView | null>(null);

  const handleDecompose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveCampaignId || !briefText.trim()) return;
    try {
      const res = await decomposeMutation.mutateAsync({
        campaignId: effectiveCampaignId,
        briefText: briefText.trim(),
      });
      setLastResult(res);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const report = progressQuery.data;
  const completedBars =
    report && report.totalTasks > 0
      ? Math.min(6, Math.round((report.doneCount / report.totalTasks) * 6))
      : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="h-4 w-4 text-[var(--brand-accent)]" />
          {t('title')}
        </CardTitle>
        <CardDescription>{t('description')}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <form onSubmit={(e) => void handleDecompose(e)} className="space-y-3">
          <div className="space-y-1">
            <label htmlFor="pm-campaign" className="text-xs font-medium text-[var(--text-primary)]">
              {t('campaignLabel')}
            </label>
            <select
              id="pm-campaign"
              value={effectiveCampaignId}
              onChange={(e) => onSelectCampaign(e.target.value)}
              className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
            >
              {campaigns.length === 0 ? (
                <option value="">{t('noCampaigns')}</option>
              ) : (
                campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <textarea
            rows={3}
            value={briefText}
            onChange={(e) => setBriefText(e.target.value)}
            placeholder={t('briefPlaceholder')}
            className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs text-[var(--text-primary)]"
          />

          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={!effectiveCampaignId || !briefText.trim() || decomposeMutation.isPending}
          >
            <Sparkles className="mr-1.5 h-3.5 w-3.5" />
            {t('decomposeBtn')}
          </Button>
        </form>

        {lastResult && (
          <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-mint)]/40 p-3 text-xs">
            <p className="font-semibold text-[var(--text-primary)]">
              {t('decomposedMsg', { count: lastResult.createdTasks.length })}
            </p>
            {lastResult.warnings.length > 0 && (
              <p className="mt-1 text-amber-700 dark:text-amber-300">
                {lastResult.warnings.join(' · ')}
              </p>
            )}
          </div>
        )}

        {report && (
          <div className="space-y-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[var(--text-primary)]">{t('progressTitle')}</span>
              <span className="text-[var(--text-muted)]">
                {report.doneCount}/{report.totalTasks} {humanizeTaskStatus('DONE', locale)}
              </span>
            </div>
            <StepBars total={6} completed={completedBars} />
            <div className="flex flex-wrap gap-1.5 pt-1">
              <Badge variant="outline">
                {humanizeTaskStatus('TODO', locale)}: {report.todoCount}
              </Badge>
              <Badge variant="apricot">
                {humanizeTaskStatus('IN_PROGRESS', locale)}: {report.inProgressCount}
              </Badge>
              <Badge variant="outline">
                {humanizeTaskStatus('BLOCKED', locale)}: {report.blockedCount}
              </Badge>
              <Badge variant="mint">
                {humanizeTaskStatus('DONE', locale)}: {report.doneCount}
              </Badge>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
