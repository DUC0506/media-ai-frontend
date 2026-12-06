'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, CalendarDays, Loader2, Plus, Sparkles } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { ErrorBoundaryView } from '@/components/shared/error-boundary-view';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { MorningPanel } from '@/components/ui/morning-panel';
import { StepBars } from '@/components/ui/step-bars';
import { BrandSelectionGuard } from '@/features/brand-brain/components/provenance-badge';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { ApiError } from '@/lib/api/api-error';
import { notify } from '@/stores/notification.store';
import {
  useCampaigns,
  useCreateCampaign,
  useSeasonalSuggestions,
} from '../hooks/use-campaigns';

function CampaignsListWorkspace({
  scope,
  brandName,
}: {
  scope: BrandScope;
  brandName: string;
}) {
  const t = useTranslations('campaigns.list');
  const tSeas = useTranslations('campaigns.seasonal');
  const tCommon = useTranslations('common');

  const [createOpen, setCreateOpen] = React.useState(false);
  const [nameInput, setNameInput] = React.useState('');
  const [capInput, setCapInput] = React.useState('');

  const campaignsQuery = useCampaigns(scope);
  const seasonalQuery = useSeasonalSuggestions(scope.orgId);
  const createCampaign = useCreateCampaign(scope);

  const openCreateWithPreset = (presetName = '') => {
    setNameInput(presetName);
    setCapInput('');
    setCreateOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    const capNum = capInput.trim() ? Number(capInput.trim()) : undefined;

    try {
      await createCampaign.mutateAsync({
        name: trimmed,
        campaignCreditCap: Number.isFinite(capNum) ? capNum : undefined,
      });
      setCreateOpen(false);
      setNameInput('');
      setCapInput('');
      notify.success(t('createdTitle'), t('createdMsg', { name: trimmed }));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  if (campaignsQuery.isLoading) {
    return <LoadingSpinner text={tCommon('loading')} />;
  }

  if (campaignsQuery.isError) {
    return (
      <ErrorBoundaryView
        message={campaignsQuery.error instanceof ApiError ? campaignsQuery.error.message : undefined}
        reset={() => void campaignsQuery.refetch()}
      />
    );
  }

  const campaigns = campaignsQuery.data?.content ?? [];
  const seasonal = seasonalQuery.data ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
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

        <Button type="button" variant="primary" size="sm" onClick={() => openCreateWithPreset()}>
          <Plus className="mr-1.5 h-3.5 w-3.5" />
          {t('newBtn')}
        </Button>
      </div>

      {/* Vietnamese Seasonal Calendar Suggestions */}
      {seasonal.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarDays className="h-4 w-4 text-[var(--brand-accent)]" />
              {tSeas('title')}
            </CardTitle>
            <CardDescription>{tSeas('subtitle')}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-3">
              {seasonal.slice(0, 3).map((item) => (
                <div
                  key={item.code}
                  className="flex flex-col justify-between rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={item.inPlanningWindow ? 'apricot' : 'mint'}>
                        {item.eventDate}
                      </Badge>
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">
                        {tSeas('daysLeft', { days: item.daysUntilEvent })}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{item.name}</p>
                    <p className="text-xs leading-relaxed text-[var(--text-body)]">
                      {item.creativeAngleHint}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="soft"
                    size="sm"
                    onClick={() => openCreateWithPreset(item.name)}
                    className="mt-3 w-full"
                  >
                    {tSeas('useBtn')}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Campaigns Grid */}
      {campaigns.length === 0 ? (
        <MorningPanel className="border border-[var(--border-subtle)]/70 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-2">
              <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                {t('emptyTitle')}
              </h2>
              <p className="max-w-xl text-sm text-[var(--text-body)]">{t('emptyDesc')}</p>
            </div>
            <Button type="button" variant="primary" onClick={() => openCreateWithPreset()}>
              <Plus className="mr-1.5 h-4 w-4" />
              {t('newBtn')}
            </Button>
          </div>
        </MorningPanel>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((camp) => {
            const cap = camp.campaignCreditCap ?? 0;
            const consumed = camp.spentCredits + camp.reservedCredits;
            const bars = cap > 0 ? Math.min(5, Math.round((consumed / cap) * 5)) : 1;

            return (
              <Card key={camp.id} className="flex flex-col justify-between">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={camp.status === 'ACTIVE' ? 'mint' : 'default'}>
                      {camp.status}
                    </Badge>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {camp.spentCredits}
                      {cap > 0 ? ` / ${cap}` : ''} cr
                    </span>
                  </div>
                  <CardTitle className="pt-1 text-base">{camp.name}</CardTitle>
                </CardHeader>

                <CardContent className="space-y-4">
                  <StepBars total={5} completed={bars} />

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <Link
                      href={`/campaigns/${camp.id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-primary)] underline decoration-[var(--brand-accent)] underline-offset-4"
                    >
                      {t('openWorkspace')}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>

                    <Link href={`/campaigns/${camp.id}/studio`}>
                      <Button type="button" variant="soft" size="sm">
                        <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                        {t('openStudio')}
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Campaign Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogHeader>
          <DialogTitle>{t('dialogTitle')}</DialogTitle>
          <DialogDescription>{t('dialogDesc')}</DialogDescription>
        </DialogHeader>
        <form onSubmit={(e) => void handleCreate(e)} className="mt-4 space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[var(--text-primary)]">
              {t('nameLabel')}
            </label>
            <Input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder={t('namePlaceholder')}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[var(--text-primary)]">
              {t('capLabel')}
            </label>
            <Input
              type="number"
              min={0}
              value={capInput}
              onChange={(e) => setCapInput(e.target.value)}
              placeholder={t('capPlaceholder')}
              className="font-mono"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="soft" size="sm" onClick={() => setCreateOpen(false)}>
              {tCommon('cancel')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={createCampaign.isPending || !nameInput.trim()}
            >
              {createCampaign.isPending && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
              {t('createSubmit')}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  );
}

export function CampaignsListView() {
  const { activeOrgId, activeWorkspaceId, activeBrandId, activeBrand } = useTenantContext();

  return (
    <BrandSelectionGuard orgId={activeOrgId} workspaceId={activeWorkspaceId} brandId={activeBrandId}>
      {(scope) => <CampaignsListWorkspace key={scope.brandId} scope={scope} brandName={activeBrand?.name ?? ''} />}
    </BrandSelectionGuard>
  );
}
