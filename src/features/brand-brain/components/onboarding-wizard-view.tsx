'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle2,
  Edit3,
  FileUp,
  Globe,
  Loader2,
  Plus,
  RefreshCw,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { ErrorBoundaryView } from '@/components/shared/error-boundary-view';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { StepBars } from '@/components/ui/step-bars';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { ApiError } from '@/lib/api/api-error';
import { humanizeOnboardingStatus, humanizeSourceType } from '@/lib/i18n/human-labels';
import { notify } from '@/stores/notification.store';
import { useUiStore } from '@/stores/ui.store';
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
import { ManualBrandSetupForm } from './manual-brand-setup-form';
import { BrandSelectionGuard } from './provenance-badge';
import { SampleDocsHelper } from './sample-docs-helper';

function subscribeNoop() {
  return () => {};
}

function getUrlModeSnapshot(): 'manual' | 'sources' | null {
  if (typeof window === 'undefined') return null;
  const param = new URLSearchParams(window.location.search).get('mode');
  return param === 'manual' || param === 'sources' ? param : null;
}

function OnboardingSessionWorkspace({
  scope,
  brandName,
  brandIndustry,
  defaultWebsiteUrl,
}: {
  scope: BrandScope;
  brandName: string;
  brandIndustry?: string | null;
  defaultWebsiteUrl: string | null;
}) {
  const router = useRouter();
  const t = useTranslations('brandBrain.onboarding');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const advancedMode = useUiStore((s) => s.advancedMode);

  const [userMode, setUserMode] = React.useState<'manual' | 'sources' | null>(null);
  const urlMode = React.useSyncExternalStore(subscribeNoop, getUrlModeSnapshot, () => null);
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

  const mode: 'manual' | 'sources' =
    userMode ?? urlMode ?? (defaultWebsiteUrl || sessions.length > 0 ? 'sources' : 'manual');

  const activeSessionId = selectedSessionId ?? sessions[0]?.id ?? null;
  const detailQuery = useOnboardingSessionDetail(scope, activeSessionId);

  const createSession = useCreateOnboardingSession(scope);
  const addSource = useAddOnboardingSource(scope, activeSessionId);
  const uploadFile = useUploadOnboardingFile(scope, activeSessionId);
  const skipSource = useSkipOnboardingSource(scope, activeSessionId);
  const retrySource = useRetryOnboardingSource(scope, activeSessionId);
  const triggerAnalysis = useTriggerAnalysis(scope, activeSessionId);

  const ensureSession = async (initialUrl?: string): Promise<string> => {
    if (activeSessionId) return activeSessionId;
    const created = await createSession.mutateAsync(initialUrl);
    setSelectedSessionId(created.session.id);
    return created.session.id;
  };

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
      if (!activeSessionId) {
        const created = await createSession.mutateAsync(trimmed);
        setSelectedSessionId(created.session.id);
      } else {
        await addSource.mutateAsync({ url: trimmed });
      }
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
      await ensureSession();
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
    const label = humanizeOnboardingStatus(status, locale);
    if (status === 'SUCCEEDED' || status === 'COMPLETED') {
      return <Badge variant="mint">{label}</Badge>;
    }
    if (status === 'FAILED') {
      return <Badge variant="danger">{label}</Badge>;
    }
    if (status === 'SKIPPED') {
      return <Badge variant="outline">{label}</Badge>;
    }
    return <Badge variant="apricot">{label}</Badge>;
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
          {advancedMode && sessions.length > 1 && mode === 'sources' && (
            <select
              aria-label={t('selectSession')}
              value={activeSessionId ?? ''}
              onChange={(e) => setSelectedSessionId(e.target.value)}
              className="h-[38px] rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)]"
            >
              {sessions.map((s, idx) => (
                <option key={s.id} value={s.id}>
                  #{sessions.length - idx} · {humanizeOnboardingStatus(s.status, locale)}
                </option>
              ))}
            </select>
          )}
          <Link href="/brand-brain">
            <Button type="button" variant="outline" size="sm">
              {t('backToBrandBrain')}
            </Button>
          </Link>
          {advancedMode && session && mode === 'sources' && (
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
          )}
        </div>
      </div>

      {/* 2-Path Selector: Quick Manual Form (No Website) vs AI Source Reader */}
      <div className="grid gap-3 md:grid-cols-2">
        <button
          type="button"
          onClick={() => setUserMode('manual')}
          className={`flex flex-col items-start gap-1.5 rounded-[18px] border p-4 text-left transition-all cursor-pointer ${
            mode === 'manual'
              ? 'border-[var(--brand-accent)] bg-[var(--brand-accent-soft)]/50 shadow-sm'
              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)]'
          }`}
        >
          <div className="flex w-full items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Edit3 className="h-4 w-4 text-[var(--brand-accent)]" />
              {t('modeManualTitle')}
            </span>
            <Badge variant="mint" className="text-[10px]">
              {t('modeManualBadge')}
            </Badge>
          </div>
          <span className="text-xs text-[var(--text-body)]">{t('modeManualDesc')}</span>
        </button>

        <button
          type="button"
          onClick={() => setUserMode('sources')}
          className={`flex flex-col items-start gap-1.5 rounded-[18px] border p-4 text-left transition-all cursor-pointer ${
            mode === 'sources'
              ? 'border-[var(--brand-accent)] bg-[var(--brand-accent-soft)]/50 shadow-sm'
              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)]'
          }`}
        >
          <div className="flex w-full items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
              <Globe className="h-4 w-4 text-[var(--brand-accent)]" />
              {t('modeSourcesTitle')}
            </span>
            <Badge variant="outline" className="text-[10px]">
              {t('modeSourcesBadge')}
            </Badge>
          </div>
          <span className="text-xs text-[var(--text-body)]">{t('modeSourcesDesc')}</span>
        </button>
      </div>

      {mode === 'manual' ? (
        <ManualBrandSetupForm
          scope={scope}
          brandName={brandName}
          brandIndustry={brandIndustry}
          onCompleted={() => router.push('/brand-brain')}
        />
      ) : (
        <>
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

          {/* Source Intake Row (Always visible even before session exists) */}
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
                disabled={addSource.isPending || createSession.isPending || !urlInput.trim()}
                className="h-[46px] shrink-0"
              >
                {(addSource.isPending || createSession.isPending) && (
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                )}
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
          <CardContent className="space-y-4">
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
                  disabled={uploadFile.isPending || createSession.isPending || !selectedFile}
                >
                  {(uploadFile.isPending || createSession.isPending) && (
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  )}
                  {t('uploadBtn')}
                </Button>
              </div>
            </form>
            <SampleDocsHelper brandName={brandName} />
          </CardContent>
        </Card>
      </div>

      {/* Sources List + Analyze Action */}
      <Card>
        <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <CardTitle className="text-base">{t('sourcesListTitle')}</CardTitle>
            {session && (
              <CardDescription className="text-xs">
                {t('sourcesCount', {
                  total: session.totalSources,
                  succeeded: session.succeededSources,
                  failed: session.failedSources,
                })}
              </CardDescription>
            )}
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
                    <Badge variant="outline" className="text-[11px]">
                      {humanizeSourceType(src.sourceType, locale)}
                    </Badge>
                    {advancedMode && (
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {src.capabilityTier}
                      </Badge>
                    )}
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
                      onClick={() => retrySource.mutate(src.id)}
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
                      onClick={() => skipSource.mutate({ sourceId: src.id })}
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
          brandIndustry={activeBrand?.industry ?? null}
          defaultWebsiteUrl={activeBrand?.websiteUrl ?? null}
        />
      )}
    </BrandSelectionGuard>
  );
}
