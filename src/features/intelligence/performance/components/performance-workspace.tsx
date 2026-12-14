'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FlaskConical,
  LineChart,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { BrandSelectionGuard } from '@/features/brand-brain/components/provenance-badge';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import {
  humanizeExperimentType,
  humanizePerformancePlatform,
  humanizeReportType,
} from '@/lib/i18n/human-labels';
import {
  useAcceptRecommendation,
  useAcknowledgeAlert,
  useAcknowledgeAnomaly,
  useAlerts,
  useAnomalies,
  useConfigureSource,
  useCreateAlertRule,
  useCreateExperiment,
  useDismissRecommendation,
  useEvaluateExperiment,
  useExperiments,
  useFatigueSignals,
  useGeneratePerformanceReport,
  useGenerateRecommendations,
  useMetricDefinitions,
  useObservations,
  usePerformanceReports,
  useRecommendations,
  useReconciliations,
  useRecordManualExecution,
  useRedactPerformanceReport,
  useSignalsReliability,
  useSourcesHealth,
  useTransitionExperiment,
  useTriggerSourceSync,
  useVideoRetention,
} from '../hooks/use-performance';
import type {
  ExperimentEvaluation,
  ExperimentStatus,
  ExperimentType,
  PerformanceReportType,
  SourcePlatform,
} from '../types/performance.types';

function nextTransitionTarget(status: ExperimentStatus): ExperimentStatus | null {
  switch (status) {
    case 'DRAFT':
      return 'READY';
    case 'READY':
      return 'RUNNING';
    case 'RUNNING':
      return 'COMPLETED';
    case 'PAUSED':
      return 'RUNNING';
    case 'COMPLETED':
      return 'ANALYZED';
    default:
      return null;
  }
}

function PerformanceContent({ scope }: { scope: BrandScope }) {
  const t = useTranslations('performance');
  const locale = useLocale();
  const [activeTab, setActiveTab] = React.useState<
    'sources' | 'signals' | 'experiments' | 'recommendations'
  >('sources');

  const [connId, setConnId] = React.useState('conn-meta-1');
  const [platform, setPlatform] = React.useState<SourcePlatform>('META_ADS');
  const [slaMinutes, setSlaMinutes] = React.useState('60');
  const [queuedMsg, setQueuedMsg] = React.useState<string | null>(null);

  const [ruleName, setRuleName] = React.useState('');
  const [ruleMetric, setRuleMetric] = React.useState('CTR');
  const [ruleThreshold, setRuleThreshold] = React.useState('0.01');

  const [expTitle, setExpTitle] = React.useState('');
  const [expHypothesis, setExpHypothesis] = React.useState('');
  const [expType, setExpType] = React.useState<ExperimentType>('HOOK_VARIATION');
  const [expMetric, setExpMetric] = React.useState('CTR');
  const [latestEvaluation, setLatestEvaluation] = React.useState<ExperimentEvaluation | null>(null);

  const [reportType, setReportType] = React.useState<PerformanceReportType>('WEEKLY_SUMMARY');
  const [reportTitle, setReportTitle] = React.useState('');

  const sourcesQuery = useSourcesHealth(scope);
  const metricsQuery = useMetricDefinitions(scope);
  const observationsQuery = useObservations(scope);
  const reconciliationsQuery = useReconciliations(scope);

  const reliabilityQuery = useSignalsReliability(scope);
  const fatigueQuery = useFatigueSignals(scope);
  const retentionQuery = useVideoRetention(scope);
  const anomaliesQuery = useAnomalies(scope);
  const alertsQuery = useAlerts(scope);

  const experimentsQuery = useExperiments(scope);
  const recommendationsQuery = useRecommendations(scope);
  const reportsQuery = usePerformanceReports(scope);

  const configureSourceMutation = useConfigureSource(scope);
  const syncMutation = useTriggerSourceSync(scope);
  const ackAnomalyMutation = useAcknowledgeAnomaly(scope);
  const ackAlertMutation = useAcknowledgeAlert(scope);
  const createRuleMutation = useCreateAlertRule(scope);
  const createExpMutation = useCreateExperiment(scope);
  const transitionExpMutation = useTransitionExperiment(scope);
  const evaluateExpMutation = useEvaluateExperiment(scope);
  const generateRecsMutation = useGenerateRecommendations(scope);
  const acceptRecMutation = useAcceptRecommendation(scope);
  const manualExecRecMutation = useRecordManualExecution(scope);
  const dismissRecMutation = useDismissRecommendation(scope);
  const generateReportMutation = useGeneratePerformanceReport(scope);
  const redactReportMutation = useRedactPerformanceReport(scope);

  const sources = sourcesQuery.data?.content ?? [];
  const metrics = metricsQuery.data ?? [];
  const observations = observationsQuery.data?.content ?? [];
  const reconciliations = reconciliationsQuery.data?.content ?? [];
  const reliabilitySignals = reliabilityQuery.data ?? [];
  const fatigueSignals = fatigueQuery.data ?? [];
  const retentionSnapshots = retentionQuery.data ?? [];
  const anomalies = anomaliesQuery.data?.content ?? [];
  const alerts = alertsQuery.data?.content ?? [];
  const experiments = experimentsQuery.data?.content ?? [];
  const recommendations = recommendationsQuery.data?.content ?? [];
  const reports = reportsQuery.data?.content ?? [];

  const handleConfigureSource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!connId.trim()) return;
    configureSourceMutation.mutate({
      connectionId: connId.trim(),
      sourcePlatform: platform,
      freshnessSlaMinutes: Number(slaMinutes) || 60,
      lookbackRestatementDays: 7,
    });
  };

  const handleSyncSource = async (connectionId: string) => {
    try {
      const job = await syncMutation.mutateAsync(connectionId);
      setQueuedMsg(t('sources.syncQueuedMsg', { jobId: job.jobId }));
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleName.trim() || !ruleMetric.trim()) return;
    try {
      await createRuleMutation.mutateAsync({
        name: ruleName.trim(),
        metricCode: ruleMetric.trim(),
        thresholdOperator: 'LT',
        thresholdValue: Number(ruleThreshold) || 0.01,
        severity: 'HIGH',
      });
      setRuleName('');
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handleCreateExperiment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expTitle.trim() || !expHypothesis.trim()) return;
    try {
      await createExpMutation.mutateAsync({
        title: expTitle.trim(),
        hypothesis: expHypothesis.trim(),
        experimentType: expType,
        primaryMetricCode: expMetric.trim() || 'CTR',
        currencyCode: 'VND',
        resultTier: 'FIRST_PARTY_OBSERVED',
      });
      setExpTitle('');
      setExpHypothesis('');
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handleEvaluateExperiment = async (experimentId: string) => {
    try {
      const evalResult = await evaluateExpMutation.mutateAsync({ experimentId });
      setLatestEvaluation(evalResult);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handleGenerateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTitle.trim()) return;
    try {
      await generateReportMutation.mutateAsync({
        reportType,
        title: reportTitle.trim(),
        currencyCode: 'VND',
        resultTier: 'FIRST_PARTY_OBSERVED',
      });
      setReportTitle('');
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/intelligence"
            className="mb-1 inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t('backToHub')}
          </Link>
          <div className="flex items-center gap-2">
            <LineChart className="h-5 w-5 text-[var(--brand-accent)]" />
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {t('title')}
            </h1>
          </div>
          <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
        </div>

        <Button
          type="button"
          variant="soft"
          size="sm"
          disabled={generateRecsMutation.isPending}
          onClick={() => generateRecsMutation.mutate(undefined)}
        >
          <Sparkles className="mr-1.5 h-3.5 w-3.5" />
          {t('generateRecsBtn')}
        </Button>
      </div>

      {queuedMsg && (
        <div className="rounded-[12px] border border-[var(--surface-mint-deep)]/40 bg-[var(--surface-mint)]/50 px-4 py-2.5 text-xs font-medium text-[var(--text-primary)]">
          {queuedMsg}
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-2">
        {(['sources', 'signals', 'experiments', 'recommendations'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`cursor-pointer rounded-[10px] px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === tab
                ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                : 'text-[var(--text-body)] hover:bg-[var(--bg-elevated)]'
            }`}
          >
            {t(`tabs.${tab}`)}
          </button>
        ))}
      </div>

      {activeTab === 'sources' && (
        <div className="space-y-5">
          <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('sources.configureTitle')}</CardTitle>
                <CardDescription>{t('sources.configureDesc')}</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleConfigureSource} className="space-y-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="perf-conn-id"
                      className="text-xs font-medium text-[var(--text-body)]"
                    >
                      {t('sources.connectionIdLabel')}
                    </label>
                    <Input
                      id="perf-conn-id"
                      value={connId}
                      onChange={(e) => setConnId(e.target.value)}
                      placeholder="conn-meta-1"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="perf-platform"
                      className="text-xs font-medium text-[var(--text-body)]"
                    >
                      {t('sources.platformLabel')}
                    </label>
                    <select
                      id="perf-platform"
                      value={platform}
                      onChange={(e) => setPlatform(e.target.value as SourcePlatform)}
                      className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                    >
                      <option value="META_ADS">
                        {humanizePerformancePlatform('META_ADS', locale)}
                      </option>
                      <option value="TIKTOK_ADS">
                        {humanizePerformancePlatform('TIKTOK_ADS', locale)}
                      </option>
                      <option value="YOUTUBE_ANALYTICS">
                        {humanizePerformancePlatform('YOUTUBE_ANALYTICS', locale)}
                      </option>
                      <option value="GOOGLE_ANALYTICS">
                        {humanizePerformancePlatform('GOOGLE_ANALYTICS', locale)}
                      </option>
                      <option value="COMMERCE_ORDERS">
                        {humanizePerformancePlatform('COMMERCE_ORDERS', locale)}
                      </option>
                      <option value="MANUAL_ENTRY">
                        {humanizePerformancePlatform('MANUAL_ENTRY', locale)}
                      </option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="perf-sla"
                      className="text-xs font-medium text-[var(--text-body)]"
                    >
                      {t('sources.slaLabel')}
                    </label>
                    <Input
                      id="perf-sla"
                      type="number"
                      value={slaMinutes}
                      onChange={(e) => setSlaMinutes(e.target.value)}
                    />
                  </div>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={configureSourceMutation.isPending || !connId.trim()}
                  >
                    {t('sources.saveBtn')}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('sources.healthTitle')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {sources.length === 0 ? (
                  <p className="text-sm text-[var(--text-muted)]">{t('sources.healthEmpty')}</p>
                ) : (
                  sources.map((src) => (
                    <div
                      key={src.connectionId}
                      className="flex flex-col justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] p-3 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-[var(--text-primary)]">
                            {src.sourcePlatform}
                          </span>
                          <Badge
                            variant={
                              src.healthStatus === 'HEALTHY'
                                ? 'mint'
                                : src.healthStatus === 'STALE'
                                  ? 'warning'
                                  : 'outline'
                            }
                          >
                            {src.healthStatus}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-[var(--text-muted)]">
                          {src.connectionId} · lag {src.freshnessLagMinutes}m / SLA{' '}
                          {src.freshnessSlaMinutes}m
                        </p>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={syncMutation.isPending}
                        onClick={() => void handleSyncSource(src.connectionId)}
                      >
                        <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                        {t('sources.syncBtn')}
                      </Button>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('sources.observationsTitle')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {observations.length === 0 ? (
                  <p className="text-sm text-[var(--text-muted)]">
                    {t('sources.observationsEmpty')} ({metrics.length} metrics)
                  </p>
                ) : (
                  observations.map((obs) => (
                    <div
                      key={obs.id}
                      className="flex items-center justify-between rounded-[10px] border border-[var(--border-subtle)] p-2.5 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-[var(--text-primary)]">
                          {obs.metricCode}
                        </span>{' '}
                        <span className="text-[var(--text-muted)]">· {obs.resultTier}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-[var(--text-primary)]">
                          {obs.valueNumeric} {obs.currencyCode}
                        </span>
                        <Badge variant="outline">{obs.dataQualityStatus}</Badge>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('sources.reconciliationsTitle')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {reconciliations.length === 0 ? (
                  <p className="text-sm text-[var(--text-muted)]">
                    {t('sources.reconciliationsEmpty')}
                  </p>
                ) : (
                  reconciliations.map((rec) => (
                    <div
                      key={rec.id}
                      className="flex items-center justify-between rounded-[10px] border border-[var(--border-subtle)] p-2.5 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-[var(--text-primary)]">
                          {rec.metricCode}
                        </span>
                        <p className="text-[var(--text-muted)]">
                          {rec.primaryTier} vs {rec.secondaryTier}
                        </p>
                      </div>
                      <Badge
                        variant={
                          rec.status === 'MATCHED'
                            ? 'mint'
                            : rec.status === 'DISCREPANCY_HIGH'
                              ? 'danger'
                              : 'warning'
                        }
                      >
                        {rec.status}
                      </Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'signals' && (
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('signals.reliabilityTitle')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {reliabilitySignals.length === 0 ? (
                  <p className="text-sm text-[var(--text-muted)]">
                    {t('signals.reliabilityEmpty')}
                  </p>
                ) : (
                  reliabilitySignals.map((sig) => (
                    <div
                      key={sig.signalClass}
                      className="rounded-[10px] border border-[var(--border-subtle)] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[var(--text-primary)]">
                          {sig.signalClass}
                        </span>
                        <Badge variant={sig.usableForCausalPerformanceClaim ? 'mint' : 'apricot'}>
                          {sig.usableForCausalPerformanceClaim
                            ? t('signals.causalOk')
                            : t('signals.preferenceOnly')}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-body)]">{sig.guidance}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('signals.fatigueTitle')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {fatigueSignals.length === 0 && retentionSnapshots.length === 0 ? (
                  <p className="text-sm text-[var(--text-muted)]">{t('signals.fatigueEmpty')}</p>
                ) : (
                  <>
                    {fatigueSignals.map((fat) => (
                      <div
                        key={fat.id}
                        className="flex items-center justify-between rounded-[10px] border border-[var(--border-subtle)] p-2.5 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-[var(--text-primary)]">
                            {fat.externalCreativeId}
                          </span>
                          <p className="text-[var(--text-muted)]">
                            {fat.sourcePlatform} · {fat.impressionsAnalyzed} imp
                          </p>
                        </div>
                        <Badge
                          variant={
                            fat.fatigueStatus === 'CONFIRMED'
                              ? 'danger'
                              : fat.fatigueStatus === 'EMERGING'
                                ? 'warning'
                                : 'mint'
                          }
                        >
                          {fat.fatigueStatus}
                        </Badge>
                      </div>
                    ))}
                    {retentionSnapshots.map((ret) => (
                      <div
                        key={ret.id}
                        className="rounded-[10px] border border-[var(--border-subtle)] p-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-[var(--text-primary)]">
                            {ret.externalCreativeId}
                          </span>
                          <Badge variant="outline">p3s {ret.p3sRate}%</Badge>
                        </div>
                        <p className="mt-1 text-[var(--text-muted)]">
                          p25: {ret.p25Rate}% · p50: {ret.p50Rate}% · avg {ret.avgWatchTimeSeconds}s
                        </p>
                      </div>
                    ))}
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <AlertTriangle className="h-4 w-4 text-[var(--brand-accent)]" />
                  {t('signals.anomaliesTitle')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {anomalies.length === 0 ? (
                  <p className="text-sm text-[var(--text-muted)]">{t('signals.anomaliesEmpty')}</p>
                ) : (
                  anomalies.map((anom) => (
                    <div
                      key={anom.id}
                      className="flex items-center justify-between gap-2 rounded-[10px] border border-[var(--border-subtle)] p-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-[var(--text-primary)]">
                            {anom.anomalyClass} ({anom.metricCode})
                          </span>
                          <Badge variant={anom.severity === 'CRITICAL' ? 'danger' : 'warning'}>
                            {anom.severity}
                          </Badge>
                          {anom.acknowledged && (
                            <Badge variant="mint">{t('signals.acknowledgedBadge')}</Badge>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[var(--text-muted)]">
                          obs {anom.observedValue} vs median {anom.baselineMedian} (z=
                          {anom.robustZScore})
                        </p>
                      </div>
                      {!anom.acknowledged && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={ackAnomalyMutation.isPending}
                          onClick={() => ackAnomalyMutation.mutate(anom.id)}
                        >
                          {t('signals.ackAnomalyBtn')}
                        </Button>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <ShieldAlert className="h-4 w-4 text-[var(--brand-accent)]" />
                  {t('signals.alertsTitle')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <form onSubmit={handleCreateRule} className="flex flex-wrap gap-2">
                  <Input
                    value={ruleName}
                    onChange={(e) => setRuleName(e.target.value)}
                    placeholder={t('signals.ruleNamePlaceholder')}
                    className="flex-1"
                  />
                  <Input
                    value={ruleMetric}
                    onChange={(e) => setRuleMetric(e.target.value)}
                    className="w-24"
                  />
                  <Input
                    value={ruleThreshold}
                    onChange={(e) => setRuleThreshold(e.target.value)}
                    className="w-20"
                  />
                  <Button type="submit" size="sm" disabled={createRuleMutation.isPending}>
                    {t('signals.createRuleBtn')}
                  </Button>
                </form>

                {alerts.length === 0 ? (
                  <p className="text-sm text-[var(--text-muted)]">{t('signals.alertsEmpty')}</p>
                ) : (
                  alerts.map((al) => (
                    <div
                      key={al.id}
                      className="flex items-center justify-between gap-2 rounded-[10px] border border-[var(--border-subtle)] p-2.5 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-[var(--text-primary)]">{al.title}</span>
                        <p className="text-[var(--text-muted)]">{al.body}</p>
                      </div>
                      {al.acknowledged ? (
                        <Badge variant="mint">{t('signals.acknowledgedBadge')}</Badge>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => ackAlertMutation.mutate(al.id)}
                        >
                          {t('signals.ackAlertBtn')}
                        </Button>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'experiments' && (
        <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FlaskConical className="h-4 w-4 text-[var(--brand-accent)]" />
                {t('experiments.createTitle')}
              </CardTitle>
              <CardDescription>{t('experiments.createDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateExperiment} className="space-y-3">
                <Input
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  placeholder={t('experiments.titlePlaceholder')}
                />
                <textarea
                  value={expHypothesis}
                  onChange={(e) => setExpHypothesis(e.target.value)}
                  rows={3}
                  placeholder={t('experiments.hypothesisPlaceholder')}
                  className="w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                />
                <select
                  value={expType}
                  onChange={(e) => setExpType(e.target.value as ExperimentType)}
                  className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                >
                  <option value="HOOK_VARIATION">
                    {humanizeExperimentType('HOOK_VARIATION', locale)}
                  </option>
                  <option value="CREATIVE_VARIATION">
                    {humanizeExperimentType('CREATIVE_VARIATION', locale)}
                  </option>
                  <option value="CTA_VARIATION">
                    {humanizeExperimentType('CTA_VARIATION', locale)}
                  </option>
                  <option value="FORMAT_EXPERIMENT">
                    {humanizeExperimentType('FORMAT_EXPERIMENT', locale)}
                  </option>
                  <option value="AUDIENCE_EXPERIMENT">
                    {humanizeExperimentType('AUDIENCE_EXPERIMENT', locale)}
                  </option>
                </select>
                <Input
                  value={expMetric}
                  onChange={(e) => setExpMetric(e.target.value)}
                  placeholder="CTR"
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={createExpMutation.isPending || !expTitle.trim() || !expHypothesis.trim()}
                >
                  {t('experiments.createBtn')}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-3">
            {latestEvaluation && (
              <Card className="border-[var(--brand-accent)]/40 bg-[var(--brand-accent-soft)]/30">
                <CardContent className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {t('experiments.latestEvalTitle')} · {latestEvaluation.methodUsed}
                    </span>
                    <Badge variant="mint">{latestEvaluation.outcome}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-body)]">
                    p={latestEvaluation.pValue ?? 'n/a'} · effect={latestEvaluation.effectSize ?? 'n/a'} ·{' '}
                    SRM={latestEvaluation.srmDetected ? 'YES' : 'NO'} · Mature=
                    {latestEvaluation.attributionMature ? 'YES' : 'NO'}
                  </p>
                </CardContent>
              </Card>
            )}

            {experiments.length === 0 ? (
              <Card>
                <CardContent className="py-6 text-sm text-[var(--text-muted)]">
                  {t('experiments.empty')}
                </CardContent>
              </Card>
            ) : (
              experiments.map((exp) => {
                const nextStatus = nextTransitionTarget(exp.status);
                return (
                  <Card key={exp.id}>
                    <CardContent className="p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-[var(--text-primary)]">
                              {exp.title}
                            </span>
                            <Badge variant="mint">{exp.status}</Badge>
                            <Badge variant="apricot">{t('experiments.noAutoExecBadge')}</Badge>
                          </div>
                          <p className="text-xs text-[var(--text-body)]">{exp.hypothesis}</p>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {exp.experimentType} · {exp.primaryMetricCode} ({exp.resultTier})
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {nextStatus && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={transitionExpMutation.isPending}
                              onClick={() =>
                                transitionExpMutation.mutate({
                                  experimentId: exp.id,
                                  targetStatus: nextStatus,
                                })
                              }
                            >
                              {t('experiments.transitionBtn', { status: nextStatus })}
                            </Button>
                          )}
                          <Button
                            type="button"
                            size="sm"
                            disabled={evaluateExpMutation.isPending}
                            onClick={() => void handleEvaluateExperiment(exp.id)}
                          >
                            <Activity className="mr-1.5 h-3.5 w-3.5" />
                            {t('experiments.evaluateBtn')}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      )}

      {activeTab === 'recommendations' && (
        <div className="space-y-5">
          <div className="space-y-3">
            {recommendations.length === 0 ? (
              <Card>
                <CardContent className="py-6 text-sm text-[var(--text-muted)]">
                  {t('recommendations.empty')}
                </CardContent>
              </Card>
            ) : (
              recommendations.map((rec) => (
                <Card key={rec.id}>
                  <CardContent className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[var(--text-primary)]">
                          {rec.title}
                        </span>
                        <Badge variant="mint">{rec.status}</Badge>
                        <Badge variant="apricot">{rec.evidenceClassification}</Badge>
                      </div>
                      <p className="text-xs text-[var(--text-body)]">{rec.summary}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {rec.status === 'PROPOSED' && (
                        <>
                          <Button
                            type="button"
                            size="sm"
                            disabled={acceptRecMutation.isPending}
                            onClick={() => acceptRecMutation.mutate(rec.id)}
                          >
                            {t('recommendations.acceptBtn')}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={dismissRecMutation.isPending}
                            onClick={() =>
                              dismissRecMutation.mutate({ recommendationId: rec.id })
                            }
                          >
                            {t('recommendations.dismissBtn')}
                          </Button>
                        </>
                      )}
                      {rec.status === 'ACCEPTED' && (
                        <Button
                          type="button"
                          size="sm"
                          variant="soft"
                          disabled={manualExecRecMutation.isPending}
                          onClick={() =>
                            manualExecRecMutation.mutate({
                              recommendationId: rec.id,
                              notes: 'Executed manually in Ads Manager',
                            })
                          }
                        >
                          <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                          {t('recommendations.manualExecBtn')}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('reports.title')}</CardTitle>
              <CardDescription>{t('reports.description')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleGenerateReport} className="flex flex-wrap gap-2">
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value as PerformanceReportType)}
                  className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                >
                  <option value="WEEKLY_SUMMARY">
                    {humanizeReportType('WEEKLY_SUMMARY', locale)}
                  </option>
                  <option value="EXECUTIVE_DIGEST">
                    {humanizeReportType('EXECUTIVE_DIGEST', locale)}
                  </option>
                  <option value="EXPERIMENT_READOUT">
                    {humanizeReportType('EXPERIMENT_READOUT', locale)}
                  </option>
                  <option value="RECONCILIATION_AUDIT">
                    {humanizeReportType('RECONCILIATION_AUDIT', locale)}
                  </option>
                </select>
                <Input
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                  placeholder={t('reports.titlePlaceholder')}
                  className="flex-1"
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={generateReportMutation.isPending || !reportTitle.trim()}
                >
                  {t('reports.generateBtn')}
                </Button>
              </form>

              {reports.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)]">{t('reports.empty')}</p>
              ) : (
                <div className="space-y-2">
                  {reports.map((rep) => (
                    <div
                      key={rep.id}
                      className="flex items-center justify-between gap-2 rounded-[10px] border border-[var(--border-subtle)] p-3 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[var(--text-primary)]">
                            {rep.title}
                          </span>
                          <Badge variant="outline">{rep.reportType}</Badge>
                          {rep.redactedAt && (
                            <Badge variant="warning">{t('reports.redactedBadge')}</Badge>
                          )}
                        </div>
                        <p className="mt-0.5 text-[var(--text-muted)]">
                          Zero-PII: {rep.zeroPiiVerified ? 'VERIFIED' : 'PENDING'}
                        </p>
                      </div>
                      {!rep.redactedAt && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={redactReportMutation.isPending}
                          onClick={() =>
                            redactReportMutation.mutate({
                              snapshotId: rep.id,
                              reason: 'Privacy redaction requested',
                            })
                          }
                        >
                          {t('reports.redactBtn')}
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

export function PerformanceWorkspace() {
  const { activeOrgId, activeWorkspaceId, activeBrandId } = useTenantContext();

  return (
    <BrandSelectionGuard
      orgId={activeOrgId}
      workspaceId={activeWorkspaceId}
      brandId={activeBrandId}
    >
      {(scope) => <PerformanceContent scope={scope} />}
    </BrandSelectionGuard>
  );
}
