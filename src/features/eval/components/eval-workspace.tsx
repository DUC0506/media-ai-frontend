'use client';

import * as React from 'react';
import { FlaskConical, GitCompare, Play, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { AI_CAPABILITIES, type AiCapability } from '@/features/settings/cost-ledger/types/cost-ledger.types';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import {
  useAddEvalCase,
  useCompareEvalRuns,
  useCreateEvalSuite,
  useEvalRuns,
  useEvalSuiteDetail,
  useEvalSuites,
  useRunEvalSuite,
} from '../hooks/use-eval';
import type {
  EvalRunComparisonView,
  EvalRunDetailView,
  EvalUseCaseType,
} from '../types/eval.types';

export function EvalWorkspace() {
  const t = useTranslations('eval');
  const { activeOrgId, activeWorkspaceId, activeBrandId } = useTenantContext();

  const [pickedSuiteId, setPickedSuiteId] = React.useState<string | null>(null);

  const [suiteCode, setSuiteCode] = React.useState('');
  const [suiteName, setSuiteName] = React.useState('');
  const [useCaseType, setUseCaseType] = React.useState<EvalUseCaseType>('VIETNAMESE');
  const [capability, setCapability] = React.useState<AiCapability>('LLM');

  const [caseKey, setCaseKey] = React.useState('');
  const [caseTitle, setCaseTitle] = React.useState('');
  const [inputPrompt, setInputPrompt] = React.useState('');
  const [expectedFactsRaw, setExpectedFactsRaw] = React.useState('');
  const [prohibitedRaw, setProhibitedRaw] = React.useState('');
  const [viChecks, setViChecks] = React.useState(true);

  const [promptVersion, setPromptVersion] = React.useState('v1');
  const [providerCode, setProviderCode] = React.useState('');
  const [modelCode, setModelCode] = React.useState('');
  const [latestRunDetail, setLatestRunDetail] = React.useState<EvalRunDetailView | null>(null);

  const [baselineRunId, setBaselineRunId] = React.useState('');
  const [candidateRunId, setCandidateRunId] = React.useState('');
  const [comparison, setComparison] = React.useState<EvalRunComparisonView | null>(null);

  const suitesQuery = useEvalSuites(activeOrgId);
  const suites = suitesQuery.data ?? [];
  const selectedSuiteId = pickedSuiteId ?? suites[0]?.id ?? null;

  const detailQuery = useEvalSuiteDetail(activeOrgId, selectedSuiteId);
  const runsQuery = useEvalRuns(activeOrgId, selectedSuiteId);

  const createSuiteMutation = useCreateEvalSuite(activeOrgId);
  const addCaseMutation = useAddEvalCase(activeOrgId, selectedSuiteId);
  const runSuiteMutation = useRunEvalSuite(activeOrgId, selectedSuiteId);
  const compareMutation = useCompareEvalRuns(activeOrgId);

  if (!activeOrgId) {
    return (
      <Card>
        <CardContent className="py-8 text-sm text-[var(--text-muted)]">
          {t('noOrgSelected')}
        </CardContent>
      </Card>
    );
  }

  const cases = detailQuery.data?.cases ?? [];
  const runs = runsQuery.data?.content ?? [];
  const effectiveBaselineId = baselineRunId || runs[1]?.id || runs[0]?.id || '';
  const effectiveCandidateId = candidateRunId || runs[0]?.id || '';

  const handleCreateSuite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!suiteCode.trim() || !suiteName.trim()) return;
    const created = await createSuiteMutation.mutateAsync({
      code: suiteCode.trim(),
      name: suiteName.trim(),
      useCaseType,
      capability,
    });
    setPickedSuiteId(created.id);
    setSuiteCode('');
    setSuiteName('');
  };

  const handleAddCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSuiteId || !caseKey.trim() || !caseTitle.trim() || !inputPrompt.trim()) return;
    await addCaseMutation.mutateAsync({
      caseKey: caseKey.trim(),
      title: caseTitle.trim(),
      inputPrompt: inputPrompt.trim(),
      expectedFacts: expectedFactsRaw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      prohibitedTerms: prohibitedRaw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      vietnameseChecksEnabled: viChecks,
    });
    setCaseKey('');
    setCaseTitle('');
    setInputPrompt('');
    setExpectedFactsRaw('');
    setProhibitedRaw('');
  };

  const handleRunSuite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSuiteId) return;
    const detail = await runSuiteMutation.mutateAsync({
      promptVersion: promptVersion.trim() || 'v1',
      preferredProviderCode: providerCode.trim() || undefined,
      preferredModelCode: modelCode.trim() || undefined,
      workspaceId: activeWorkspaceId ?? undefined,
      brandId: activeBrandId ?? undefined,
    });
    setLatestRunDetail(detail);
  };

  const handleCompare = async () => {
    if (!effectiveBaselineId || !effectiveCandidateId) return;
    const res = await compareMutation.mutateAsync({
      baselineRunId: effectiveBaselineId,
      candidateRunId: effectiveCandidateId,
    });
    setComparison(res);
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <FlaskConical className="h-5 w-5 text-[var(--brand-accent)]" />
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {t('title')}
          </h1>
        </div>
        <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('suites.createTitle')}</CardTitle>
              <CardDescription>{t('suites.createDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateSuite} className="space-y-3">
                <Input
                  value={suiteCode}
                  onChange={(e) => setSuiteCode(e.target.value)}
                  placeholder={t('suites.codePlaceholder')}
                />
                <Input
                  value={suiteName}
                  onChange={(e) => setSuiteName(e.target.value)}
                  placeholder={t('suites.namePlaceholder')}
                />
                <select
                  aria-label={t('suites.useCaseAria')}
                  value={useCaseType}
                  onChange={(e) => setUseCaseType(e.target.value as EvalUseCaseType)}
                  className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                >
                  <option value="VIETNAMESE">VIETNAMESE</option>
                  <option value="TEXT">TEXT</option>
                  <option value="IMAGE">IMAGE</option>
                  <option value="VIDEO">VIDEO</option>
                </select>
                <select
                  aria-label={t('suites.capabilityAria')}
                  value={capability}
                  onChange={(e) => setCapability(e.target.value as AiCapability)}
                  className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                >
                  {AI_CAPABILITIES.map((cap) => (
                    <option key={cap} value={cap}>
                      {cap}
                    </option>
                  ))}
                </select>
                <Button
                  type="submit"
                  size="sm"
                  disabled={createSuiteMutation.isPending || !suiteCode.trim() || !suiteName.trim()}
                >
                  <Plus className="mr-1.5 h-3.5 w-3.5" />
                  {t('suites.createBtn')}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('suites.listTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {suites.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)]">{t('suites.empty')}</p>
              ) : (
                suites.map((suite) => (
                  <button
                    key={suite.id}
                    type="button"
                    onClick={() => setPickedSuiteId(suite.id)}
                    className={`w-full cursor-pointer rounded-[12px] border p-3 text-left transition-colors ${
                      selectedSuiteId === suite.id
                        ? 'border-[var(--brand-accent)] bg-[var(--brand-accent-soft)]/35'
                        : 'border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--text-primary)]">
                        {suite.name}
                      </span>
                      <Badge variant="mint">{suite.useCaseType}</Badge>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                      {suite.code} · {suite.capability}
                    </p>
                  </button>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          {!selectedSuiteId ? (
            <Card>
              <CardContent className="py-8 text-sm text-[var(--text-muted)]">
                {t('suites.selectPrompt')}
              </CardContent>
            </Card>
          ) : (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Play className="h-4 w-4 text-[var(--brand-accent)]" />
                    {detailQuery.data?.suite.name ?? t('run.title')}
                  </CardTitle>
                  <CardDescription>{t('run.description')}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <form onSubmit={handleRunSuite} className="flex flex-wrap gap-2">
                    <Input
                      value={promptVersion}
                      onChange={(e) => setPromptVersion(e.target.value)}
                      placeholder={t('run.promptVersionPlaceholder')}
                      className="w-28 text-xs"
                    />
                    <Input
                      value={providerCode}
                      onChange={(e) => setProviderCode(e.target.value)}
                      placeholder={t('run.providerPlaceholder')}
                      className="w-40 text-xs"
                    />
                    <Input
                      value={modelCode}
                      onChange={(e) => setModelCode(e.target.value)}
                      placeholder={t('run.modelPlaceholder')}
                      className="flex-1 text-xs"
                    />
                    <Button type="submit" size="sm" disabled={runSuiteMutation.isPending}>
                      <Play className="mr-1.5 h-3.5 w-3.5" />
                      {t('run.submitBtn')}
                    </Button>
                  </form>

                  {latestRunDetail && (
                    <div className="rounded-[12px] border border-[var(--surface-mint-deep)]/40 bg-[var(--surface-mint)]/35 p-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {latestRunDetail.run.modelCode} ({latestRunDetail.run.promptVersion})
                        </span>
                        <Badge variant="mint">
                          {latestRunDetail.run.passedCases}/{latestRunDetail.run.totalCases} passed ·{' '}
                          {Math.round(latestRunDetail.run.avgScore * 100)}%
                        </Badge>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    {t('cases.title')} ({cases.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <form onSubmit={handleAddCase} className="space-y-2.5">
                    <div className="grid gap-2 sm:grid-cols-2">
                      <Input
                        value={caseKey}
                        onChange={(e) => setCaseKey(e.target.value)}
                        placeholder={t('cases.keyPlaceholder')}
                      />
                      <Input
                        value={caseTitle}
                        onChange={(e) => setCaseTitle(e.target.value)}
                        placeholder={t('cases.titlePlaceholder')}
                      />
                    </div>
                    <textarea
                      value={inputPrompt}
                      onChange={(e) => setInputPrompt(e.target.value)}
                      rows={2}
                      placeholder={t('cases.promptPlaceholder')}
                      className="w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-sm text-[var(--text-primary)]"
                    />
                    <div className="grid gap-2 sm:grid-cols-2">
                      <Input
                        value={expectedFactsRaw}
                        onChange={(e) => setExpectedFactsRaw(e.target.value)}
                        placeholder={t('cases.factsPlaceholder')}
                      />
                      <Input
                        value={prohibitedRaw}
                        onChange={(e) => setProhibitedRaw(e.target.value)}
                        placeholder={t('cases.prohibitedPlaceholder')}
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="flex items-center gap-2 text-xs text-[var(--text-body)]">
                        <input
                          type="checkbox"
                          checked={viChecks}
                          onChange={(e) => setViChecks(e.target.checked)}
                        />
                        {t('cases.viChecksLabel')}
                      </label>
                      <Button
                        type="submit"
                        size="sm"
                        variant="outline"
                        disabled={
                          addCaseMutation.isPending ||
                          !caseKey.trim() ||
                          !caseTitle.trim() ||
                          !inputPrompt.trim()
                        }
                      >
                        {t('cases.addBtn')}
                      </Button>
                    </div>
                  </form>

                  <div className="space-y-2">
                    {cases.length === 0 ? (
                      <p className="text-sm text-[var(--text-muted)]">{t('cases.empty')}</p>
                    ) : (
                      cases.map((c) => (
                        <div
                          key={c.id}
                          className="rounded-[10px] border border-[var(--border-subtle)] p-2.5 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-[var(--text-primary)]">
                              {c.title}
                            </span>
                            {c.vietnameseChecksEnabled && (
                              <Badge variant="apricot">{t('cases.viBadge')}</Badge>
                            )}
                          </div>
                          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                            {c.caseKey} · facts={c.expectedFacts.length} · blocked=
                            {c.prohibitedTerms.length}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <GitCompare className="h-4 w-4 text-[var(--brand-accent)]" />
                    {t('compare.title')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {runs.length === 0 ? (
                    <p className="text-sm text-[var(--text-muted)]">{t('compare.runsEmpty')}</p>
                  ) : (
                    <>
                      <div className="space-y-2">
                        {runs.map((run) => (
                          <div
                            key={run.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[var(--border-subtle)] p-2.5 text-xs"
                          >
                            <div>
                              <span className="font-semibold text-[var(--text-primary)]">
                                {run.promptVersion} · {run.providerCode}/{run.modelCode}
                              </span>
                              <p className="font-mono text-[11px] text-[var(--text-muted)]">
                                {run.passedCases}/{run.totalCases} · score{' '}
                                {Math.round(run.avgScore * 100)}% · viSpellErr{' '}
                                {Math.round(run.spellingErrorRate * 100)}%
                              </p>
                            </div>
                            <Badge variant="mint">{run.status}</Badge>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-2">
                        <select
                          aria-label={t('compare.baselineAria')}
                          value={effectiveBaselineId}
                          onChange={(e) => setBaselineRunId(e.target.value)}
                          className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
                        >
                          {runs.map((r) => (
                            <option key={r.id} value={r.id}>
                              Baseline: {r.promptVersion} ({r.id})
                            </option>
                          ))}
                        </select>
                        <select
                          aria-label={t('compare.candidateAria')}
                          value={effectiveCandidateId}
                          onChange={(e) => setCandidateRunId(e.target.value)}
                          className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
                        >
                          {runs.map((r) => (
                            <option key={r.id} value={r.id}>
                              Candidate: {r.promptVersion} ({r.id})
                            </option>
                          ))}
                        </select>
                        <Button
                          type="button"
                          size="sm"
                          disabled={
                            compareMutation.isPending ||
                            !effectiveBaselineId ||
                            !effectiveCandidateId
                          }
                          onClick={() => void handleCompare()}
                        >
                          {t('compare.submitBtn')}
                        </Button>
                      </div>

                      {comparison && (
                        <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-[var(--text-primary)]">
                              avgScoreDelta: {comparison.avgScoreDelta >= 0 ? '+' : ''}
                              {comparison.avgScoreDelta.toFixed(2)} · passRateDelta:{' '}
                              {comparison.passRateDelta >= 0 ? '+' : ''}
                              {comparison.passRateDelta.toFixed(2)}
                            </span>
                            <Badge variant={comparison.regressionDetected ? 'danger' : 'mint'}>
                              {comparison.regressionDetected
                                ? t('compare.regressionBadge')
                                : t('compare.noRegressionBadge')}
                            </Badge>
                          </div>
                          <p className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                            improved={comparison.improvedCaseIds.length} · regressed=
                            {comparison.regressedCaseIds.length}
                          </p>
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
