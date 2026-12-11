'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Brain,
  CalendarDays,
  CheckCircle2,
  Circle,
  Plus,
  Sparkles,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MorningPanel } from '@/components/ui/morning-panel';
import { StepBars } from '@/components/ui/step-bars';
import { useBrandBrainVersions } from '@/features/brand-brain/hooks/use-brand-brain';
import { useCampaigns } from '@/features/campaigns/hooks/use-campaigns';
import { useEntitlements } from '@/features/subscription/hooks/use-entitlements';
import { CreateBrandDialog } from '@/features/tenant/components/create-brand-dialog';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { useAuthStore } from '@/stores/auth.store';

export default function StudioDashboardPage() {
  const t = useTranslations('studio.dashboard');
  const tCommon = useTranslations('common');
  const user = useAuthStore((s) => s.user);
  const [createBrandOpen, setCreateBrandOpen] = React.useState(false);

  const {
    activeOrgId,
    activeWorkspaceId,
    activeBrandId,
    activeOrganization,
    activeBrand,
    brands,
    isLoading: tenantLoading,
  } = useTenantContext();

  const { planName, getQuota, creditMeter, hasEntitlement, isLoading: subLoading } =
    useEntitlements(activeOrgId);

  const brandScope = React.useMemo(
    () =>
      activeOrgId && activeWorkspaceId && activeBrandId
        ? { orgId: activeOrgId, workspaceId: activeWorkspaceId, brandId: activeBrandId }
        : null,
    [activeBrandId, activeOrgId, activeWorkspaceId]
  );

  const versionsQuery = useBrandBrainVersions(brandScope);
  const campaignsQuery = useCampaigns(brandScope);

  if (tenantLoading || subLoading) {
    return <LoadingSpinner text={tCommon('loading')} />;
  }

  const brandsQuota = getQuota('MAX_BRANDS');
  const jobsQuota = getQuota('MAX_CONCURRENT_JOBS');
  const storageQuota = getQuota('MAX_STORAGE_BYTES');
  const storageUsedMb = storageQuota ? Math.round(storageQuota.usedValue / (1024 * 1024)) : 0;
  const storageLimitGb = storageQuota
    ? Math.max(1, Math.round(storageQuota.limitValue / (1024 * 1024 * 1024)))
    : 10;

  const hasBrand = brands.length > 0;
  const hasBrandBrain = (versionsQuery.data?.length ?? 0) > 0;
  const hasCampaign = (campaignsQuery.data?.content?.length ?? 0) > 0;

  return (
    <div className="space-y-6">
      {/* Compact Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {t('greeting', { name: user?.fullName || user?.email || '' })}
            </h1>
            {planName && (
              <Badge variant="mint" className="text-[11px] font-semibold">
                {planName}
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-[var(--text-body)]">
            {activeBrand
              ? t('activeContext', {
                  org: activeOrganization?.name ?? '',
                  brand: activeBrand.name,
                })
              : t('noBrandContext', { org: activeOrganization?.name ?? '' })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="soft"
            size="sm"
            onClick={() => setCreateBrandOpen(true)}
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            {t('createBrandBtn')}
          </Button>
          <Link href="/campaigns">
            <Button type="button" variant="primary" size="sm">
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              {t('newCampaignBtn')}
            </Button>
          </Link>
        </div>
      </div>

      {/* Empty Brand Onboarding Banner */}
      {brands.length === 0 && (
        <MorningPanel className="border border-[var(--border-subtle)]/70 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="space-y-2">
              <Badge variant="pill" showDiamond className="w-fit">
                {t('emptyBrandPill')}
              </Badge>
              <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                {t('emptyBrandTitle')}
              </h2>
              <p className="max-w-xl text-sm text-[var(--text-body)]">{t('emptyBrandDesc')}</p>
            </div>
            <Button type="button" variant="primary" onClick={() => setCreateBrandOpen(true)}>
              {t('emptyBrandCta')}
            </Button>
          </div>
        </MorningPanel>
      )}

      {/* 4-Step Getting Started Checklist */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{t('checklistTitle')}</CardTitle>
          <CardDescription>{t('checklistSubtitle')}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col justify-between gap-3 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                {hasBrand ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Circle className="h-4 w-4 text-[var(--text-muted)]" />
                )}
                {hasBrand && (
                  <Badge variant="mint" className="text-[10px]">
                    {t('stepDoneBadge')}
                  </Badge>
                )}
              </div>
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                {t('steps.step1Title')}
              </p>
              <p className="text-[11px] leading-relaxed text-[var(--text-body)]">
                {t('steps.step1Desc')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCreateBrandOpen(true)}
              className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-[var(--brand-accent-ink)] hover:underline cursor-pointer"
            >
              {t('steps.step1Cta')}
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                {hasBrandBrain ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Circle className="h-4 w-4 text-[var(--text-muted)]" />
                )}
                {hasBrandBrain && (
                  <Badge variant="mint" className="text-[10px]">
                    {t('stepDoneBadge')}
                  </Badge>
                )}
              </div>
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                {t('steps.step2Title')}
              </p>
              <p className="text-[11px] leading-relaxed text-[var(--text-body)]">
                {t('steps.step2Desc')}
              </p>
            </div>
            <Link
              href="/onboarding"
              className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-[var(--brand-accent-ink)] hover:underline"
            >
              {t('steps.step2Cta')}
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                {hasCampaign ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Circle className="h-4 w-4 text-[var(--text-muted)]" />
                )}
                {hasCampaign && (
                  <Badge variant="mint" className="text-[10px]">
                    {t('stepDoneBadge')}
                  </Badge>
                )}
              </div>
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                {t('steps.step3Title')}
              </p>
              <p className="text-[11px] leading-relaxed text-[var(--text-body)]">
                {t('steps.step3Desc')}
              </p>
            </div>
            <Link
              href="/campaigns"
              className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-[var(--brand-accent-ink)] hover:underline"
            >
              {t('steps.step3Cta')}
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
            <div className="space-y-1.5">
              <Circle className="h-4 w-4 text-[var(--text-muted)]" />
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                {t('steps.step4Title')}
              </p>
              <p className="text-[11px] leading-relaxed text-[var(--text-body)]">
                {t('steps.step4Desc')}
              </p>
            </div>
            <Link
              href="/approvals"
              className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-[var(--brand-accent-ink)] hover:underline"
            >
              {t('steps.step4Cta')}
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Live Quota & Credit Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">{t('cards.creditsTitle')}</CardDescription>
            <CardTitle className="font-mono text-2xl">
              {creditMeter.isUnlimited ? '∞' : creditMeter.remaining}
              {!creditMeter.isUnlimited && (
                <span className="text-sm font-normal text-[var(--text-muted)]">
                  {' '}
                  / {creditMeter.limit}
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <StepBars
              total={6}
              completed={Math.min(6, Math.round((creditMeter.percentUsed / 100) * 6))}
            />
            <p className="text-[11px] text-[var(--text-muted)]">
              {t('cards.creditsSub', { used: creditMeter.used, reserved: creditMeter.reserved })}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">{t('cards.brandsTitle')}</CardDescription>
            <CardTitle className="font-mono text-2xl">
              {brandsQuota?.usedValue ?? brands.length}
              <span className="text-sm font-normal text-[var(--text-muted)]">
                {' '}
                / {brandsQuota?.limitValue ?? 1}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-[var(--text-body)]">{t('cards.brandsSub')}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">{t('cards.storageTitle')}</CardDescription>
            <CardTitle className="font-mono text-2xl">
              {storageUsedMb} MB
              <span className="text-sm font-normal text-[var(--text-muted)]">
                {' '}
                / {storageLimitGb} GB
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-[var(--text-body)]">{t('cards.storageSub')}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="text-xs">{t('cards.jobsTitle')}</CardDescription>
            <CardTitle className="font-mono text-2xl">
              {jobsQuota?.usedValue ?? 0}
              <span className="text-sm font-normal text-[var(--text-muted)]">
                {' '}
                / {jobsQuota?.limitValue ?? 3}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-[var(--text-body)]">{t('cards.jobsSub')}</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Action Shortcuts */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <div className="mb-1 flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--brand-accent-soft)] text-[var(--brand-accent-ink)]">
              <Brain className="h-4 w-4" />
            </div>
            <CardTitle className="text-base">{t('next.wave1Title')}</CardTitle>
            <CardDescription>{t('next.wave1Desc')}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-3">
            <Link
              href="/onboarding"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] underline decoration-[var(--brand-accent)] underline-offset-4"
            >
              {t('next.wave1OnboardingCta')}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/brand-brain"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-body)] hover:text-[var(--text-primary)]"
            >
              {t('next.wave1BrainCta')}
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="mb-1 flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--surface-sage)] text-[var(--text-primary)]">
              <Sparkles className="h-4 w-4" />
            </div>
            <CardTitle className="text-base">{t('next.wave2Title')}</CardTitle>
            <CardDescription>{t('next.wave2Desc')}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-3">
            <Link
              href="/campaigns"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] underline decoration-[var(--brand-accent)] underline-offset-4"
            >
              {t('next.wave2Cta')}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/library"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-body)] hover:text-[var(--text-primary)]"
            >
              {t('next.wave2LibraryCta')}
            </Link>
            {hasEntitlement('VIDEO_STUDIO_ENABLED') && (
              <Link
                href="/video-studio"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-body)] hover:text-[var(--text-primary)]"
              >
                {t('next.wave2VideoCta')}
              </Link>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="mb-1 flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--surface-mint)] text-[#13302b]">
              <CalendarDays className="h-4 w-4" />
            </div>
            <CardTitle className="text-base">{t('next.wave3Title')}</CardTitle>
            <CardDescription>{t('next.wave3Desc')}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-3">
            <Link
              href="/approvals"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] underline decoration-[var(--brand-accent)] underline-offset-4"
            >
              {t('next.wave3ApprovalsCta')}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/calendar"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-body)] hover:text-[var(--text-primary)]"
            >
              {t('next.wave3CalendarCta')}
            </Link>
            <Link
              href="/tasks"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-body)] hover:text-[var(--text-primary)]"
            >
              {t('next.wave3TasksCta')}
            </Link>
          </CardContent>
        </Card>
      </div>

      <CreateBrandDialog
        open={createBrandOpen}
        onOpenChange={setCreateBrandOpen}
        orgId={activeOrgId}
        workspaceId={activeWorkspaceId}
      />
    </div>
  );
}
