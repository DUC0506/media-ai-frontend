'use client';

import * as React from 'react';
import { BarChart3, CheckCircle2, Flame, FileText } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MorningPanel } from '@/components/ui/morning-panel';
import { BrandSelectionGuard } from '@/features/brand-brain/components/provenance-badge';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useCampaigns } from '@/features/campaigns/hooks/use-campaigns';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { humanizeReportType } from '@/lib/i18n/human-labels';
import {
  useApproveWeeklyDigest,
  useGenerateOpsReport,
  useOpsReports,
  useWeeklyDigest,
  useWeeklyStreak,
} from '../hooks/use-ops';
import type { OpsReportType } from '../types/ops.types';

function OpsReportsContent({ scope }: { scope: BrandScope }) {
  const t = useTranslations('ops');
  const locale = useLocale();
  const campaignsQuery = useCampaigns(scope);
  const campaigns = campaignsQuery.data?.content ?? [];

  const digestQuery = useWeeklyDigest(scope);
  const streakQuery = useWeeklyStreak(scope);
  const reportsQuery = useOpsReports(scope, 0);
  const approveDigestMutation = useApproveWeeklyDigest(scope);
  const generateReportMutation = useGenerateOpsReport(scope);

  const [reportType, setReportType] = React.useState<OpsReportType>('WEEKLY_OPS');
  const [campaignId, setCampaignId] = React.useState('');

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();
    const periodEnd = now.toISOString();
    const periodStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
    generateReportMutation.mutate({
      reportType,
      campaignId: campaignId || undefined,
      periodStart,
      periodEnd,
    });
  };

  const digest = digestQuery.data;
  const streak = streakQuery.data;
  const reports = reportsQuery.data?.content ?? [];

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-[var(--brand-accent)]" />
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {t('title')}
          </h1>
        </div>
        <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
      </div>

      {/* Weekly Plan Digest & Approval Streak */}
      <MorningPanel className="border border-[var(--border-subtle)] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="pill" showDiamond>
                {t('digest.badge')}
              </Badge>
              {digest && (
                <Badge variant={digest.status === 'APPROVED' ? 'mint' : 'apricot'}>
                  {digest.status}
                </Badge>
              )}
              {streak && (
                <Badge variant="mint" className="gap-1 font-mono">
                  <Flame className="h-3 w-3" />
                  {t('digest.streak', {
                    current: streak.currentStreak,
                    longest: streak.longestStreak,
                  })}
                </Badge>
              )}
            </div>
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">
              {digest
                ? t('digest.weekTitle', { week: digest.weekStartDate })
                : t('digest.loadingTitle')}
            </h2>
            {digest && (
              <pre className="max-h-40 overflow-auto rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 p-3 font-mono text-[11px] text-[var(--text-body)]">
                {JSON.stringify(digest.digestJson, null, 2)}
              </pre>
            )}
          </div>

          {digest && digest.status !== 'APPROVED' && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={approveDigestMutation.isPending}
              onClick={() => approveDigestMutation.mutate(digest.id)}
              className="shrink-0"
            >
              <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
              {t('digest.approveBtn')}
            </Button>
          )}
        </div>
      </MorningPanel>

      {/* Generate Ops Report */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('generate.title')}</CardTitle>
          <CardDescription>{t('generate.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={(e) => void handleGenerate(e)} className="grid gap-2 sm:grid-cols-3">
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value as OpsReportType)}
              aria-label={t('generate.typeLabel')}
              className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
            >
              <option value="DAILY_STANDUP">{humanizeReportType('DAILY_STANDUP', locale)}</option>
              <option value="WEEKLY_OPS">{humanizeReportType('WEEKLY_OPS', locale)}</option>
              <option value="CAMPAIGN_SUMMARY">
                {humanizeReportType('CAMPAIGN_SUMMARY', locale)}
              </option>
              <option value="EXECUTIVE_DIGEST">
                {humanizeReportType('EXECUTIVE_DIGEST', locale)}
              </option>
            </select>

            <select
              value={campaignId}
              onChange={(e) => setCampaignId(e.target.value)}
              aria-label={t('generate.campaignLabel')}
              className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
            >
              <option value="">{t('generate.allCampaigns')}</option>
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <Button type="submit" variant="primary" size="sm" disabled={generateReportMutation.isPending}>
              <FileText className="mr-1.5 h-3.5 w-3.5" />
              {t('generate.submitBtn')}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Reports List */}
      {reportsQuery.isLoading ? (
        <LoadingSpinner text={t('loading')} />
      ) : reports.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-xs text-[var(--text-muted)]">
            {t('empty')}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {reports.map((rep) => (
            <Card key={rep.id}>
              <CardHeader className="pb-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="mint">{rep.reportType}</Badge>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {new Date(rep.periodStart).toLocaleDateString()} &rarr;{' '}
                      {new Date(rep.periodEnd).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <p className="whitespace-pre-wrap text-[var(--text-primary)]">
                  {rep.summaryMarkdown}
                </p>
                {Object.keys(rep.metricsJson).length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(rep.metricsJson).map(([k, v]) => (
                      <Badge key={k} variant="outline" className="font-mono text-[10px]">
                        {k}: {String(v)}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export function OpsReportsWorkspace() {
  const { activeOrgId, activeWorkspaceId, activeBrandId } = useTenantContext();

  return (
    <BrandSelectionGuard orgId={activeOrgId} workspaceId={activeWorkspaceId} brandId={activeBrandId}>
      {(scope) => <OpsReportsContent scope={scope} />}
    </BrandSelectionGuard>
  );
}
