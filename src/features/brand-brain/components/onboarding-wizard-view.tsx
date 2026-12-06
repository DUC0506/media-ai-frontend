'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  FileUp,
  Globe,
  Loader2,
  Plus,
  RefreshCw,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { ErrorBoundaryView } from '@/components/shared/error-boundary-view';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { MorningPanel } from '@/components/ui/morning-panel';
import { StepBars } from '@/components/ui/step-bars';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { ApiError } from '@/lib/api/api-error';
import { notify } from '@/stores/notification.store';
import {
  useAddOnboardingSource,
  useCreateOnboardingSession,
  useOnboardingSessionDetail,
  useOnboardingSessions,
  useRetryOnboardingSource,
  useSkipOnboardingSource,
  useTriggerAnalysis,
  useUploadOnboardingFile,
} from '../hooks/use-brand-brain';
import type { BrandScope, OnboardingSourceView } from '../types/brand-brain.types';
import { BrandSelectionGuard } from './provenance-badge';

function OnboardingSessionWorkspace({
  scope,
  brandName,
  defaultWebsiteUrl,
}: {
  scope: BrandScope;
  brandName: string;
  defaultWebsiteUrl: string | null;
}) {
  const t = useTranslations('brandBrain.onboarding');
  const tCommon = useTranslations('common');

  const [selectedSessionId, setSelectedSessionId] = React.useState<string | null>(null);
  const [urlInput, setUrlInput] = React.useState(defaultWebsiteUrl ?? '');
  const [fileTitle, setFileTitle] = React.useState('');
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const sessionsQuery = useOnboardingSessions(scope);
  const sessions = React.useMemo(
    () => sessionsQuery.data?.content ?? [],
    [sessionsQuery.data?.content]
  );

  const activeSessionId = selectedSessionId ?? sessions[0]?.id ?? null;
  const detailQuery = useOnboardingSessionDetail(scope, activeSessionId);

  const createSession = useCreateOnboardingSession(scope);
  const addSource = useAddOnboardingSource(scope, activeSessionId);
  const uploadFile = useUploadOnboardingFile(scope, activeSessionId);
  const skipSource = useSkipOnboardingSource(scope, activeSessionId);
  const retrySource = useRetryOnboardingSource(scope, activeSessionId);
  const triggerAnalysis = useTriggerAnalysis(scope, activeSessionId);

  const handleStartSession = async () => {
    try {
      const created = await createSession.mutateAsync(urlInput.trim() || undefined);
      setSelectedSessionId(created.session.id);
      notify.success(t('sessionCreatedTitle'), t('sessionCreatedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleAddUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    try {
      await addSource.mutateAsync({ url: trimmed });
      setUrlInput('');
      notify.success(t('sourceAddedTitle'), t('sourceAddedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleUploadFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;
    try {
      await uploadFile.mutateAsync({ file: selectedFile, title: fileTitle.trim() || undefined });
      setSelectedFile(null);
      setFileTitle('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      notify.success(t('fileUploadedTitle'), t('fileUploadedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleAnalyze = async () => {
    try {
      await triggerAnalysis.mutateAsync();
      notify.success(t('analyzeQueuedTitle'), t('analyzeQueuedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  if (sessionsQuery.isLoading) {
    return <LoadingSpinner text={tCommon('loading')} />;
  }

  if (sessionsQuery.isError) {
    return (
      <ErrorBoundaryView
        message={sessionsQuery.error instanceof ApiError ? sessionsQuery.error.message : undefined}
        reset={() => void sessionsQuery.refetch()}
      />
    );
  }

  const detail = detailQuery.data;
  const session = detail?.session;
  const sources = detail?.sources ?? [];

  const isAnalyzing = session?.status === 'ANALYZING';
  const isReady =
    session?.status === 'DRAFT_READY' ||
    session?.status === 'PARTIAL_READY' ||
    session?.status === 'CONFIRMED';

  const completedSteps = !session ? 0 : isReady ? 3 : isAnalyzing ? 2 : sources.length > 0 ? 1 : 0;

  const renderSourceBadge = (source: OnboardingSourceView) => {
    const status = source.healthStatus;
    if (status === 'SUCCEEDED' || status === 'COMPLETED') {
      return <Badge variant="mint">{status}</Badge>;
    }
    if (status === 'FAILED') {
      return <Badge variant="danger">{status}</Badge>;
    }
    if (status === 'SKIPPED') {
      return <Badge variant="outline">{status}</Badge>;
    }
    return <Badge variant="apricot">{status}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Header + Step Progress */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Badge variant="pill" showDiamond className="mb-2 w-fit">
            {brandName}
          </Badge>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {t('title')}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {sessions.length > 1 && (
            <select
              aria-label={t('selectSession')}
              value={activeSessionId ?? ''}
              onChange={(e) => setSelectedSessionId(e.target.value)}
              className="h-[38px] rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)]"
            >
              {sessions.map((s, idx) => (
                <option key={s.id} value={s.id}>
                  Session #{sessions.length - idx} · {s.status}
                </option>
              ))}
            </select>
          )}
          <Button
            type="button"
            variant="soft"
            size="sm"
            onClick={() => void handleStartSession()}
            disabled={createSession.isPending}
          >
            {createSession.isPending ? (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
            ) : (
              <Plus className="mr-1.5 h-3.5 w-3.5" />
            )}
            {t('newSessionBtn')}
          </Button>
        </div>
      </div>

      {/* 3-Step Bar */}
      <Card>
        <CardContent className="pt-6">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[var(--text-primary)]">
            <span>{t('stepProgressLabel')}</span>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              {completedSteps} / 3
            </span>
          </div>
          <StepBars total={3} completed={completedSteps} ariaLabel={t('stepProgressLabel')} />
          <div className="mt-3 grid gap-2 text-xs text-[var(--text-muted)] sm:grid-cols-3">
            <span>1. {t('step1')}</span>
            <span>2. {t('step2')}</span>
            <span>3. {t('step3')}</span>
          </div>
        </CardContent>
      </Card>

      {!session ? (
        <MorningPanel className="border border-[var(--border-subtle)]/70 p-6 sm:p-8">
          <div className="max-w-xl space-y-4">
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">
              {t('emptySessionTitle')}
            </h2>
            <p className="text-sm text-[var(--text-body)]">{t('emptySessionDesc')}</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://thuonghieu.vn"
              />
              <Button
                type="button"
                variant="primary"
                onClick={() => void handleStartSession()}
                disabled={createSession.isPending}
                className="shrink-0"
              >
                {createSession.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t('startSessionCta')}
              </Button>
            </div>
          </div>
        </MorningPanel>
      ) : (
        <>
          {/* Source Intake Row */}
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Globe className="h-4 w-4 text-[var(--brand-accent)]" />
                  {t('addUrlTitle')}
                </CardTitle>
                <CardDescription>{t('addUrlDesc')}</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={(e) => void handleAddUrl(e)} className="flex gap-2">
                  <Input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://thuonghieu.vn"
                    aria-label={t('addUrlTitle')}
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={addSource.isPending || !urlInput.trim()}
                    className="h-[46px] shrink-0"
                  >
                    {addSource.isPending && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
                    {t('addUrlBtn')}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <FileUp className="h-4 w-4 text-[var(--brand-accent)]" />
                  {t('uploadFileTitle')}
                </CardTitle>
                <CardDescription>{t('uploadFileDesc')}</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={(e) => void handleUploadFile(e)} className="space-y-3">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Input
                      type="text"
                      value={fileTitle}
                      onChange={(e) => setFileTitle(e.target.value)}
                      placeholder={t('fileTitlePlaceholder')}
                    />
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.xlsx,.xls,.csv,.txt"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                      className="flex h-[46px] w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-xs text-[var(--text-body)] file:mr-2 file:rounded-[8px] file:border-0 file:bg-[var(--bg-elevated)] file:px-2.5 file:py-1 file:text-xs file:font-semibold"
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      variant="soft"
                      size="sm"
                      disabled={uploadFile.isPending || !selectedFile}
                    >
                      {uploadFile.isPending && (
                        <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                      )}
                      {t('uploadBtn')}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Sources List + Analyze Action */}
          <Card>
            <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <CardTitle className="text-base">{t('sourcesListTitle')}</CardTitle>
                <CardDescription className="font-mono text-xs">
                  {t('sourcesCount', {
                    total: session.totalSources,
                    succeeded: session.succeededSources,
                    failed: session.failedSources,
                  })}
                </CardDescription>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {isReady && (
                  <Link href="/brand-brain">
                    <Button type="button" variant="accent" size="sm">
                      {t('reviewBrainBtn')}
                      <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                    </Button>
                  </Link>
                )}

                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => void handleAnalyze()}
                  disabled={triggerAnalysis.isPending || isAnalyzing || sources.length === 0}
                >
                  {isAnalyzing || triggerAnalysis.isPending ? (
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                  )}
                  {isAnalyzing ? t('analyzingBtn') : t('analyzeBtn')}
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-3">
              {sources.length === 0 ? (
                <p className="rounded-[12px] border border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-6 text-center text-sm text-[var(--text-muted)]">
                  {t('noSourcesYet')}
                </p>
              ) : (
                sources.map((src) => (
                  <div
                    key={src.id}
                    className="flex flex-col justify-between gap-3 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className="font-mono text-[10px]">
                          {src.sourceType}
                        </Badge>
                        <Badge variant="outline" className="font-mono text-[10px]">
                          {src.capabilityTier}
                        </Badge>
                        {renderSourceBadge(src)}
                      </div>
                      <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {src.rawLocator || src.normalizedLocator || src.detectedDomain || src.id}
                      </p>
                      {(src.guidanceNote || src.errorMessage) && (
                        <p className="text-xs text-[var(--text-body)]">
                          {src.errorMessage || src.guidanceNote}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {src.healthStatus === 'FAILED' && (
                        <Button
                          type="button"
                          variant="soft"
                          size="sm"
                          onClick={() => void retrySource.mutateAsync(src.id)}
                          disabled={retrySource.isPending}
                        >
                          <RefreshCw className="mr-1 h-3.5 w-3.5" />
                          {t('retrySource')}
                        </Button>
                      )}
                      {src.healthStatus !== 'SKIPPED' && src.healthStatus !== 'SUCCEEDED' && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => void skipSource.mutateAsync({ sourceId: src.id })}
                          disabled={skipSource.isPending}
                        >
                          <SkipForward className="mr-1 h-3.5 w-3.5" />
                          {t('skipSource')}
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}

              {isReady && (
                <div className="flex items-center justify-between gap-3 rounded-[14px] bg-[var(--surface-mint)] px-4 py-3 text-[#13302b]">
                  <div className="flex items-center gap-2.5 text-sm font-semibold">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{t('readyBanner')}</span>
                  </div>
                  <Link href="/brand-brain" className="text-xs font-bold underline underline-offset-4">
                    {t('reviewBrainBtn')}
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

export function OnboardingWizardView() {
  const { activeOrgId, activeWorkspaceId, activeBrandId, activeBrand } = useTenantContext();

  return (
    <BrandSelectionGuard orgId={activeOrgId} workspaceId={activeWorkspaceId} brandId={activeBrandId}>
      {(scope) => (
        <OnboardingSessionWorkspace
          key={scope.brandId}
          scope={scope}
          brandName={activeBrand?.name ?? ''}
          defaultWebsiteUrl={activeBrand?.websiteUrl ?? null}
        />
      )}
    </BrandSelectionGuard>
  );
}
