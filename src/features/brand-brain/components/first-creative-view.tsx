'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, ExternalLink, Loader2, Sparkles } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { ReadableJson } from '@/components/shared/readable-json';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MorningPanel } from '@/components/ui/morning-panel';
import { StepBars } from '@/components/ui/step-bars';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { ApiError } from '@/lib/api/api-error';
import { humanizeChannel, humanizeCreativeFormat } from '@/lib/i18n/human-labels';
import { notify } from '@/stores/notification.store';
import {
  useConfirmFirstCreativePreview,
  useCreateFirstCreative,
  useCurrentApprovedBrandBrain,
  useFirstCreativeProposal,
  useFirstCreativeProposals,
} from '../hooks/use-brand-brain';
import { brandBrainService } from '../services/brand-brain.service';
import type { BrandScope } from '../types/brand-brain.types';
import { BrandSelectionGuard } from './provenance-badge';

const CHANNELS = ['FACEBOOK', 'TIKTOK', 'SHOPEE', 'ZALO_OA', 'INSTAGRAM'] as const;
const CREATIVE_TYPES = ['SOCIAL_POST', 'PROMO_BANNER', 'SHORT_SCRIPT'] as const;

function humanizeProposalType(type: string, locale: string): string {
  if (type === 'PROMO_BANNER') return locale === 'en' ? 'Promo Banner' : 'Ảnh khuyến mãi';
  if (type === 'SHORT_SCRIPT') return locale === 'en' ? 'Short Video Script' : 'Kịch bản video ngắn';
  return humanizeCreativeFormat(type, locale);
}

function humanizeProposalStatus(status: string, locale: string): string {
  if (status === 'READY') return locale === 'en' ? 'Ready' : 'Đã xong';
  if (status === 'TEXT_READY') return locale === 'en' ? 'Text Ready' : 'Đã có bài viết';
  if (status === 'PREVIEW_GENERATING') return locale === 'en' ? 'Creating Image...' : 'Đang tạo ảnh...';
  if (status === 'DRAFT_GENERATING') return locale === 'en' ? 'Writing...' : 'Đang viết...';
  return status.replace(/_/g, ' ');
}

function FirstCreativeWorkspace({
  scope,
  brandName,
}: {
  scope: BrandScope;
  brandName: string;
}) {
  const t = useTranslations('brandBrain.firstCreative');
  const tCommon = useTranslations('common');
  const locale = useLocale();

  const [targetChannel, setTargetChannel] = React.useState<string>('FACEBOOK');
  const [creativeType, setCreativeType] = React.useState<string>('SOCIAL_POST');
  const [focusProductId, setFocusProductId] = React.useState<string>('');
  const [objective, setObjective] = React.useState<string>('');
  const [selectedProposalId, setSelectedProposalId] = React.useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);

  const approvedQuery = useCurrentApprovedBrandBrain(scope);
  const proposalsQuery = useFirstCreativeProposals(scope);
  const proposals = React.useMemo(
    () => proposalsQuery.data?.content ?? [],
    [proposalsQuery.data?.content]
  );

  const activeProposalId = selectedProposalId ?? proposals[0]?.id ?? null;
  const detailQuery = useFirstCreativeProposal(scope, activeProposalId);

  const createProposal = useCreateFirstCreative(scope);
  const confirmPreview = useConfirmFirstCreativePreview(scope);

  const activeProposal = detailQuery.data ?? proposals[0] ?? null;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await createProposal.mutateAsync({
        targetChannel,
        creativeType,
        objective: objective.trim() || undefined,
        focusProductId: focusProductId || undefined,
      });
      setSelectedProposalId(res.proposal.id);
      setPreviewUrl(null);
      notify.success(t('queuedTitle'), t('queuedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleConfirmPreview = async () => {
    if (!activeProposal) return;
    try {
      await confirmPreview.mutateAsync(activeProposal.id);
      notify.success(t('previewQueuedTitle'), t('previewQueuedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleLoadPreviewAsset = async () => {
    if (!activeProposal?.previewAssetId) return;
    try {
      const res = await brandBrainService.getAssetDownloadUrl(scope, activeProposal.previewAssetId);
      setPreviewUrl(res.downloadUrl);
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  if (approvedQuery.isLoading || proposalsQuery.isLoading) {
    return <LoadingSpinner text={tCommon('loading')} />;
  }

  if (approvedQuery.isError || !approvedQuery.data) {
    return (
      <MorningPanel className="border border-[var(--border-subtle)]/70 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <Badge variant="pill" showDiamond className="w-fit">
              {brandName}
            </Badge>
            <h1 className="text-xl font-semibold text-[var(--text-primary)]">
              {t('needApprovalTitle')}
            </h1>
            <p className="max-w-xl text-sm text-[var(--text-body)]">{t('needApprovalDesc')}</p>
          </div>
          <Link href="/brand-brain">
            <Button type="button" variant="primary">
              {t('goBrandBrain')}
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </MorningPanel>
    );
  }

  const snapshot = approvedQuery.data;
  const statusSteps =
    activeProposal?.status === 'READY'
      ? 3
      : activeProposal?.status === 'PREVIEW_GENERATING' || activeProposal?.status === 'TEXT_READY'
        ? 2
        : activeProposal?.status === 'DRAFT_GENERATING'
          ? 1
          : 0;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {t('title', { brand: brandName })}
          </h1>
          <Badge variant="mint" className="text-[11px]">
            Brand Brain v{snapshot.versionNo}
          </Badge>
        </div>
        <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Creation Form */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-base">{t('formTitle')}</CardTitle>
            <CardDescription>{t('formDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => void handleGenerate(e)} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[var(--text-primary)]">
                    {t('channelLabel')}
                  </label>
                  <select
                    value={targetChannel}
                    onChange={(e) => setTargetChannel(e.target.value)}
                    className="flex h-[42px] w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold"
                  >
                    {CHANNELS.map((ch) => (
                      <option key={ch} value={ch}>
                        {humanizeChannel(ch, locale)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[var(--text-primary)]">
                    {t('typeLabel')}
                  </label>
                  <select
                    value={creativeType}
                    onChange={(e) => setCreativeType(e.target.value)}
                    className="flex h-[42px] w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold"
                  >
                    {CREATIVE_TYPES.map((ct) => (
                      <option key={ct} value={ct}>
                        {humanizeProposalType(ct, locale)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {snapshot.activeProducts.length > 0 && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[var(--text-primary)]">
                    {t('productLabel')}
                  </label>
                  <select
                    value={focusProductId}
                    onChange={(e) => setFocusProductId(e.target.value)}
                    className="flex h-[42px] w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs"
                  >
                    <option value="">{t('anyProduct')}</option>
                    {snapshot.activeProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[var(--text-primary)]">
                  {t('objectiveLabel')}
                </label>
                <textarea
                  rows={3}
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  placeholder={t('objectivePlaceholder')}
                  className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full"
                disabled={createProposal.isPending}
              >
                {createProposal.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                {t('generateBtn')}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Right Proposal Detail */}
        <div className="space-y-4 lg:col-span-7">
          {proposals.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {proposals.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedProposalId(p.id);
                    setPreviewUrl(null);
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    activeProposal?.id === p.id
                      ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-body)]'
                  }`}
                >
                  #{proposals.length - idx} · {humanizeChannel(p.targetChannel, locale)} (
                  {humanizeProposalStatus(p.status, locale)})
                </button>
              ))}
            </div>
          )}

          {!activeProposal ? (
            <Card>
              <CardContent className="py-12 text-center text-sm text-[var(--text-muted)]">
                {t('noProposals')}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="apricot">
                      {humanizeChannel(activeProposal.targetChannel, locale)}
                    </Badge>
                    <Badge variant="outline" className="text-[11px]">
                      {humanizeProposalType(activeProposal.creativeType, locale)}
                    </Badge>
                    <Badge variant={activeProposal.status === 'READY' ? 'mint' : 'default'}>
                      {humanizeProposalStatus(activeProposal.status, locale)}
                    </Badge>
                  </div>
                  <span className="text-[11px] font-medium text-[var(--text-muted)]">
                    {activeProposal.actualCredits ?? activeProposal.reservedCredits} credits
                  </span>
                </div>
                <StepBars total={3} completed={statusSteps} />
              </CardHeader>

              <CardContent className="space-y-4">
                {activeProposal.errorMessage && (
                  <p className="rounded-[12px] bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-300">
                    {activeProposal.errorMessage}
                  </p>
                )}

                {activeProposal.proposalsJson && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      {t('proposalOutputTitle')}
                    </p>
                    <div className="max-h-72 overflow-auto rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                      <ReadableJson data={activeProposal.proposalsJson} />
                    </div>
                  </div>
                )}

                {activeProposal.status === 'TEXT_READY' && (
                  <Button
                    type="button"
                    variant="accent"
                    onClick={() => void handleConfirmPreview()}
                    disabled={confirmPreview.isPending}
                    className="w-full"
                  >
                    {confirmPreview.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    {t('confirmPreviewBtn')}
                  </Button>
                )}

                {activeProposal.status === 'READY' && activeProposal.previewAssetId && (
                  <div className="space-y-3 rounded-[14px] bg-[var(--surface-mint)]/55 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[var(--text-primary)]">
                        {t('previewReadyTitle')}
                      </p>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => void handleLoadPreviewAsset()}
                      >
                        <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                        {t('loadPreviewBtn')}
                      </Button>
                    </div>
                    {previewUrl && (
                      <a
                        href={previewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block truncate text-xs text-[var(--brand-accent-ink)] underline"
                      >
                        {previewUrl}
                      </a>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export function FirstCreativeView() {
  const { activeOrgId, activeWorkspaceId, activeBrandId, activeBrand } = useTenantContext();

  return (
    <BrandSelectionGuard orgId={activeOrgId} workspaceId={activeWorkspaceId} brandId={activeBrandId}>
      {(scope) => (
        <FirstCreativeWorkspace
          key={scope.brandId}
          scope={scope}
          brandName={activeBrand?.name ?? ''}
        />
      )}
    </BrandSelectionGuard>
  );
}
