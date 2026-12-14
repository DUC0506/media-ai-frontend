'use client';

import * as React from 'react';
import { ShieldCheck, Sparkles } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import {
  humanizeChannel,
  humanizeCreativeFormat,
  humanizeGovernanceSeverity,
  humanizeQcCheckType,
  humanizeQcMode,
  humanizeQcStatus,
} from '@/lib/i18n/human-labels';
import {
  useChannelSpecs,
  useQcRunDetail,
  useQcRuns,
  useStartQcRun,
} from '../hooks/use-approvals';
import type { QcCheckType, QcExecutionMode, QcRunDetailView } from '../types/approval.types';

const ALL_CHECK_TYPES: QcCheckType[] = [
  'VIETNAMESE_COPY',
  'CHANNEL_SPEC',
  'BRAND_GOVERNANCE',
  'PRODUCT_FACT',
  'SAFE_ZONE',
  'ACCESSIBILITY',
  'VISUAL_QUALITY',
];

function getOutcomeVariant(outcome: string): 'mint' | 'apricot' | 'outline' {
  if (outcome === 'PASS' || outcome === 'PASSED') return 'mint';
  if (outcome === 'WARN' || outcome === 'WARNING') return 'apricot';
  return 'outline';
}

export function QcScorecardPanel({
  scope,
  itemId,
  revisionNo,
}: {
  scope: BrandScope;
  itemId: string;
  revisionNo: number;
}) {
  const t = useTranslations('approvals.qc');
  const locale = useLocale();
  const [executionMode, setExecutionMode] = React.useState<QcExecutionMode>('DETERMINISTIC_ONLY');
  const [selectedChecks, setSelectedChecks] = React.useState<QcCheckType[]>([
    'VIETNAMESE_COPY',
    'CHANNEL_SPEC',
    'BRAND_GOVERNANCE',
  ]);
  const [selectedRunId, setSelectedRunId] = React.useState<string | null>(null);
  const [latestDetail, setLatestDetail] = React.useState<QcRunDetailView | null>(null);

  const runsQuery = useQcRuns(scope, itemId || null, revisionNo);
  const detailQuery = useQcRunDetail(scope, selectedRunId);
  const channelSpecsQuery = useChannelSpecs(scope.orgId);
  const startMutation = useStartQcRun(scope);

  const toggleCheck = (check: QcCheckType) => {
    setSelectedChecks((prev) =>
      prev.includes(check) ? prev.filter((c) => c !== check) : [...prev, check]
    );
  };

  const handleRunQc = async () => {
    if (!itemId) return;
    try {
      const res = await startMutation.mutateAsync({
        itemId,
        revNo: revisionNo,
        payload: {
          executionMode,
          checkTypes: selectedChecks.length > 0 ? selectedChecks : undefined,
        },
      });
      setLatestDetail(res);
      setSelectedRunId(res.run.id);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const activeDetail = detailQuery.data ?? latestDetail;
  const runs = runsQuery.data ?? [];
  const specs = channelSpecsQuery.data ?? [];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-4 w-4 text-[var(--brand-accent)]" />
                {t('title')}
              </CardTitle>
              <CardDescription>{t('description')}</CardDescription>
            </div>
            <Badge variant="outline" className="font-mono text-xs">
              rev #{revisionNo}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="qc-mode" className="text-xs font-medium text-[var(--text-primary)]">
                {t('modeLabel')}
              </label>
              <select
                id="qc-mode"
                value={executionMode}
                onChange={(e) => setExecutionMode(e.target.value as QcExecutionMode)}
                className="h-10 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)]"
              >
                <option value="DETERMINISTIC_ONLY">
                  {humanizeQcMode('DETERMINISTIC_ONLY', locale)}
                </option>
                <option value="HYBRID">{humanizeQcMode('HYBRID', locale)}</option>
              </select>
            </div>

            <div className="flex items-end">
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={!itemId || startMutation.isPending}
                onClick={() => void handleRunQc()}
              >
                <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                {t('runBtn')}
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {ALL_CHECK_TYPES.map((check) => {
              const active = selectedChecks.includes(check);
              return (
                <button
                  key={check}
                  type="button"
                  onClick={() => toggleCheck(check)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-body)]'
                  }`}
                >
                  {humanizeQcCheckType(check, locale)}
                </button>
              );
            })}
          </div>

          {runs.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[var(--text-muted)]">{t('historyLabel')}</p>
              <div className="flex flex-wrap gap-2">
                {runs.map((run) => (
                  <button
                    key={run.id}
                    type="button"
                    onClick={() => setSelectedRunId(run.id)}
                    className={`rounded-[10px] border px-2.5 py-1.5 text-[11px] font-medium cursor-pointer ${
                      (selectedRunId ?? activeDetail?.run.id) === run.id
                        ? 'border-[var(--brand-accent)] bg-[var(--brand-accent-soft)]/40'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                    }`}
                  >
                    {humanizeQcMode(run.executionMode, locale)} · {humanizeQcStatus(run.status, locale)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeDetail && (
            <div className="space-y-2 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <Badge variant={activeDetail.run.status === 'PASSED' ? 'mint' : 'apricot'}>
                    {humanizeQcStatus(activeDetail.run.status, locale)}
                  </Badge>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {humanizeQcMode(activeDetail.run.executionMode, locale)}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  {t('creditsLabel')}: {activeDetail.run.reservedCredits}
                </span>
              </div>

              {activeDetail.findings.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">{t('noFindings')}</p>
              ) : (
                <div className="space-y-2">
                  {activeDetail.findings.map((f) => (
                    <div
                      key={f.id}
                      className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className="text-[10px]">
                          {humanizeQcCheckType(f.checkType, locale)}
                        </Badge>
                        <Badge variant={getOutcomeVariant(f.outcome)}>
                          {humanizeQcStatus(f.outcome, locale)}
                        </Badge>
                        <Badge variant="outline">
                          {humanizeGovernanceSeverity(f.severity, locale)}
                        </Badge>
                      </div>
                      <p className="mt-1.5 text-[var(--text-primary)]">{f.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {specs.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">{t('channelSpecsTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {specs.map((sp) => (
              <Badge key={sp.id} variant="outline" className="text-[11px]">
                {humanizeChannel(sp.channel, locale)} · {humanizeCreativeFormat(sp.formatType, locale)} (v
                {sp.versionNo})
              </Badge>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
