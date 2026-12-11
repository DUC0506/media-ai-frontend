'use client';

import * as React from 'react';
import { CheckCircle2, Globe, Scale, ShieldCheck, Sparkles } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ApiError } from '@/lib/api/api-error';
import { notify } from '@/stores/notification.store';
import {
  useAdminBrandBrainReconciliations,
  useAdminGovernanceRules,
  useAdminMarketPolicies,
  useApproveAdminGovernanceVersion,
  useReconcileStudioReservation,
  useResolveAdminBrandBrain,
  useResolveVocUncertain,
  useUpdateAdminMarketPolicyStatus,
  useUpsertAdminMarketPolicy,
} from '../hooks/use-admin';
import type {
  MarketCollectionMethod,
  MarketSourceCategory,
  ReconciliationDecision,
  VocManualResolutionOutcome,
} from '../types/admin.types';

export function AdminReconciliationWorkspace() {
  const t = useTranslations('admin.reconciliation');
  const [activeTab, setActiveTab] = React.useState<
    'brandBrain' | 'studioVoc' | 'marketPolicies' | 'governance'
  >('brandBrain');
  const [statusMsg, setStatusMsg] = React.useState<string | null>(null);

  const [reservationId, setReservationId] = React.useState('');
  const [studioOrgId, setStudioOrgId] = React.useState('');
  const [studioDecision, setStudioDecision] =
    React.useState<ReconciliationDecision>('COMMIT_CREDITS');
  const [studioCredits, setStudioCredits] = React.useState('10');

  const [vocRunId, setVocRunId] = React.useState('');
  const [vocAttemptId, setVocAttemptId] = React.useState('');
  const [vocOutcome, setVocOutcome] =
    React.useState<VocManualResolutionOutcome>('CONFIRMED_CHARGED');
  const [vocCharge, setVocCharge] = React.useState('5');
  const [vocRelease, setVocRelease] = React.useState('0');
  const [vocEvidence, setVocEvidence] = React.useState('');
  const [vocReason, setVocReason] = React.useState('');

  const [providerCode, setProviderCode] = React.useState('');
  const [sourceName, setSourceName] = React.useState('');
  const [collectionMethod, setCollectionMethod] =
    React.useState<MarketCollectionMethod>('MANUAL_ENTRY');
  const [sourceCategory, setSourceCategory] =
    React.useState<MarketSourceCategory>('MANUAL_OBSERVATION');
  const [retentionDays, setRetentionDays] = React.useState('90');

  const bbQuery = useAdminBrandBrainReconciliations();
  const policiesQuery = useAdminMarketPolicies();
  const govQuery = useAdminGovernanceRules();

  const resolveBbMutation = useResolveAdminBrandBrain();
  const studioReconcileMutation = useReconcileStudioReservation();
  const vocResolveMutation = useResolveVocUncertain();
  const upsertPolicyMutation = useUpsertAdminMarketPolicy();
  const updatePolicyStatusMutation = useUpdateAdminMarketPolicyStatus();
  const approveGovMutation = useApproveAdminGovernanceVersion();

  const proposals = bbQuery.data?.content ?? [];
  const policies = policiesQuery.data ?? [];
  const govRules = govQuery.data ?? [];

  const handleStudioReconcile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reservationId.trim() || !studioOrgId.trim()) return;
    try {
      await studioReconcileMutation.mutateAsync({
        reservationId: reservationId.trim(),
        payload: {
          organizationId: studioOrgId.trim(),
          decision: studioDecision,
          actualCredits: Number(studioCredits) || 0,
          notes: 'Admin portal manual reconciliation',
        },
      });
      setStatusMsg(t('studioVoc.studioDoneMsg', { id: reservationId.trim() }));
      setReservationId('');
    } catch (err) {
      notify.error(t('title'), err instanceof ApiError ? err.message : 'Reconciliation failed');
    }
  };

  const handleVocResolve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vocRunId.trim() || !vocAttemptId.trim() || !vocEvidence.trim() || !vocReason.trim()) return;
    try {
      await vocResolveMutation.mutateAsync({
        runId: vocRunId.trim(),
        attemptId: vocAttemptId.trim(),
        payload: {
          resolutionOutcome: vocOutcome,
          confirmedChargeDelta: Number(vocCharge) || 0,
          releasedDelta: Number(vocRelease) || 0,
          evidenceRef: vocEvidence.trim(),
          reason: vocReason.trim(),
        },
      });
      setStatusMsg(t('studioVoc.vocDoneMsg', { id: vocAttemptId.trim() }));
      setVocAttemptId('');
      setVocEvidence('');
      setVocReason('');
    } catch (err) {
      notify.error(t('title'), err instanceof ApiError ? err.message : 'VoC resolution failed');
    }
  };

  const handleUpsertPolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!providerCode.trim()) return;
    try {
      await upsertPolicyMutation.mutateAsync({
        providerCode: providerCode.trim(),
        sourceName: sourceName.trim() || undefined,
        collectionMethod,
        sourceCategory,
        approvalStatus: 'DRAFT',
        automatedCollectionAllowed: false,
        mediaStorageAllowed: false,
        retentionDays: Number(retentionDays) || 90,
      });
      setProviderCode('');
      setSourceName('');
    } catch (err) {
      notify.error(t('title'), err instanceof ApiError ? err.message : 'Failed to save policy');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <Scale className="h-5 w-5 text-[var(--brand-accent)]" />
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {t('title')}
          </h1>
        </div>
        <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
      </div>

      {statusMsg && (
        <div className="rounded-[12px] border border-[var(--surface-mint-deep)]/40 bg-[var(--surface-mint)]/50 px-4 py-2.5 text-xs font-medium text-[var(--text-primary)]">
          {statusMsg}
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-2">
        {(['brandBrain', 'studioVoc', 'marketPolicies', 'governance'] as const).map((tab) => (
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

      {activeTab === 'brandBrain' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-[var(--brand-accent)]" />
              {t('brandBrain.title')} ({proposals.length})
            </CardTitle>
            <CardDescription>{t('brandBrain.description')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {proposals.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">{t('brandBrain.empty')}</p>
            ) : (
              proposals.map((prop) => (
                <div
                  key={prop.id}
                  className="flex flex-col justify-between gap-3 rounded-[12px] border border-[var(--border-subtle)] p-3.5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                        {prop.id}
                      </span>
                      <Badge variant="warning">{prop.status}</Badge>
                      <Badge variant="outline">
                        {prop.targetChannel} · {prop.creativeType}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-body)]">
                      org={prop.organizationId} · brand={prop.brandId} · {prop.objective}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      disabled={resolveBbMutation.isPending}
                      onClick={() =>
                        resolveBbMutation.mutate({
                          proposalId: prop.id,
                          payload: { decision: 'COMMIT_CREDITS', actualCredits: 5 },
                        })
                      }
                    >
                      {t('brandBrain.commitBtn')}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={resolveBbMutation.isPending}
                      onClick={() =>
                        resolveBbMutation.mutate({
                          proposalId: prop.id,
                          payload: { decision: 'RELEASE_CREDITS', actualCredits: 0 },
                        })
                      }
                    >
                      {t('brandBrain.releaseBtn')}
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'studioVoc' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('studioVoc.studioTitle')}</CardTitle>
              <CardDescription>{t('studioVoc.studioDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleStudioReconcile} className="space-y-3">
                <Input
                  value={reservationId}
                  onChange={(e) => setReservationId(e.target.value)}
                  placeholder={t('studioVoc.reservationPlaceholder')}
                />
                <Input
                  value={studioOrgId}
                  onChange={(e) => setStudioOrgId(e.target.value)}
                  placeholder={t('studioVoc.orgPlaceholder')}
                />
                <select
                  aria-label={t('studioVoc.studioDecisionAria')}
                  value={studioDecision}
                  onChange={(e) => setStudioDecision(e.target.value as ReconciliationDecision)}
                  className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                >
                  <option value="COMMIT_CREDITS">COMMIT_CREDITS</option>
                  <option value="RELEASE_CREDITS">RELEASE_CREDITS</option>
                </select>
                <Input
                  type="number"
                  value={studioCredits}
                  onChange={(e) => setStudioCredits(e.target.value)}
                  placeholder="Actual credits"
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={
                    studioReconcileMutation.isPending ||
                    !reservationId.trim() ||
                    !studioOrgId.trim()
                  }
                >
                  {t('studioVoc.studioSubmitBtn')}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('studioVoc.vocTitle')}</CardTitle>
              <CardDescription>{t('studioVoc.vocDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleVocResolve} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    value={vocRunId}
                    onChange={(e) => setVocRunId(e.target.value)}
                    placeholder={t('studioVoc.vocRunPlaceholder')}
                  />
                  <Input
                    value={vocAttemptId}
                    onChange={(e) => setVocAttemptId(e.target.value)}
                    placeholder={t('studioVoc.vocAttemptPlaceholder')}
                  />
                </div>
                <select
                  aria-label={t('studioVoc.vocOutcomeAria')}
                  value={vocOutcome}
                  onChange={(e) => setVocOutcome(e.target.value as VocManualResolutionOutcome)}
                  className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                >
                  <option value="CONFIRMED_CHARGED">CONFIRMED_CHARGED</option>
                  <option value="CONFIRMED_NOT_CHARGED">CONFIRMED_NOT_CHARGED</option>
                  <option value="PARTIALLY_CHARGED">PARTIALLY_CHARGED</option>
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    value={vocCharge}
                    onChange={(e) => setVocCharge(e.target.value)}
                    placeholder="Charge delta"
                  />
                  <Input
                    type="number"
                    value={vocRelease}
                    onChange={(e) => setVocRelease(e.target.value)}
                    placeholder="Release delta"
                  />
                </div>
                <Input
                  value={vocEvidence}
                  onChange={(e) => setVocEvidence(e.target.value)}
                  placeholder={t('studioVoc.vocEvidencePlaceholder')}
                />
                <Input
                  value={vocReason}
                  onChange={(e) => setVocReason(e.target.value)}
                  placeholder={t('studioVoc.vocReasonPlaceholder')}
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={
                    vocResolveMutation.isPending ||
                    !vocRunId.trim() ||
                    !vocAttemptId.trim() ||
                    !vocEvidence.trim() ||
                    !vocReason.trim()
                  }
                >
                  {t('studioVoc.vocSubmitBtn')}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'marketPolicies' && (
        <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Globe className="h-4 w-4 text-[var(--brand-accent)]" />
                {t('marketPolicies.upsertTitle')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpsertPolicy} className="space-y-3">
                <Input
                  value={providerCode}
                  onChange={(e) => setProviderCode(e.target.value)}
                  placeholder={t('marketPolicies.providerPlaceholder')}
                />
                <Input
                  value={sourceName}
                  onChange={(e) => setSourceName(e.target.value)}
                  placeholder={t('marketPolicies.sourceNamePlaceholder')}
                />
                <select
                  value={collectionMethod}
                  onChange={(e) => setCollectionMethod(e.target.value as MarketCollectionMethod)}
                  className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                >
                  <option value="MANUAL_ENTRY">MANUAL_ENTRY</option>
                  <option value="OFFICIAL_API">OFFICIAL_API</option>
                  <option value="LICENSED_FEED">LICENSED_FEED</option>
                  <option value="FILE_IMPORT">FILE_IMPORT</option>
                </select>
                <select
                  value={sourceCategory}
                  onChange={(e) => setSourceCategory(e.target.value as MarketSourceCategory)}
                  className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
                >
                  <option value="MANUAL_OBSERVATION">MANUAL_OBSERVATION</option>
                  <option value="PUBLIC_OBSERVED">PUBLIC_OBSERVED</option>
                  <option value="LICENSED_DATA">LICENSED_DATA</option>
                </select>
                <Input
                  type="number"
                  value={retentionDays}
                  onChange={(e) => setRetentionDays(e.target.value)}
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={upsertPolicyMutation.isPending || !providerCode.trim()}
                >
                  {t('marketPolicies.saveBtn')}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {t('marketPolicies.listTitle')} ({policies.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {policies.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)]">{t('marketPolicies.empty')}</p>
              ) : (
                policies.map((pol) => (
                  <div
                    key={pol.id}
                    className="flex flex-col justify-between gap-2 rounded-[10px] border border-[var(--border-subtle)] p-3 text-xs sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {pol.providerCode}
                        </span>
                        <Badge variant={pol.approvalStatus === 'APPROVED' ? 'mint' : 'apricot'}>
                          {pol.approvalStatus}
                        </Badge>
                        <Badge variant="outline">{pol.collectionMethod}</Badge>
                      </div>
                      <p className="mt-1 text-[var(--text-muted)]">
                        {pol.sourceName ?? '-'} · retention {pol.retentionDays}d
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <Button
                        type="button"
                        size="sm"
                        disabled={updatePolicyStatusMutation.isPending}
                        onClick={() =>
                          updatePolicyStatusMutation.mutate({
                            policyId: pol.id,
                            approvalStatus: 'APPROVED',
                          })
                        }
                      >
                        <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                        {t('marketPolicies.approveBtn')}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={updatePolicyStatusMutation.isPending}
                        onClick={() =>
                          updatePolicyStatusMutation.mutate({
                            policyId: pol.id,
                            approvalStatus: 'SUSPENDED',
                          })
                        }
                      >
                        {t('marketPolicies.suspendBtn')}
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'governance' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4 text-[var(--brand-accent)]" />
              {t('governance.title')} ({govRules.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {govRules.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">{t('governance.empty')}</p>
            ) : (
              govRules.map((item) => {
                const latestVer = item.versions[0];
                return (
                  <div
                    key={item.rule.id}
                    className="flex flex-col justify-between gap-2 rounded-[10px] border border-[var(--border-subtle)] p-3 text-xs sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {item.rule.name}
                        </span>
                        <Badge variant="outline">{item.rule.category}</Badge>
                        {latestVer && <Badge variant="mint">{latestVer.status}</Badge>}
                      </div>
                      <p className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                        {item.rule.ruleKey} · v{latestVer?.versionNo ?? 0}
                      </p>
                    </div>
                    {latestVer && latestVer.status !== 'ACTIVE' && (
                      <Button
                        type="button"
                        size="sm"
                        disabled={approveGovMutation.isPending}
                        onClick={() =>
                          approveGovMutation.mutate({
                            versionId: latestVer.id,
                            expectedLockVersion: latestVer.lockVersion,
                            changeReason: 'Approved by Platform Admin',
                          })
                        }
                      >
                        {t('governance.approveBtn')}
                      </Button>
                    )}
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
