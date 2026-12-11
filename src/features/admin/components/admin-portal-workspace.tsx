'use client';

import * as React from 'react';
import { AlertOctagon, Building2, FileSearch, SlidersHorizontal, Users } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ApiError } from '@/lib/api/api-error';
import { notify } from '@/stores/notification.store';
import {
  useAdjustAdminCredits,
  useAdminAuditLogs,
  useAdminDeadLetters,
  useAdminOrganizations,
  useAdminPlans,
  useAdminUsers,
  useChangeAdminOrgPlan,
  useUpdateAdminOrgStatus,
  useUpdateAdminPlanQuota,
  useUpdateAdminUserStatus,
  useUpsertAdminEntitlement,
  useUpsertAdminQuota,
} from '../hooks/use-admin';
import type { EntityStatus, UserStatus } from '../types/admin.types';

const ALL_QUOTA_KEYS = [
  'MAX_ACTIVE_CONNECTIONS',
  'MONTHLY_AI_CREDITS',
  'MAX_BRANDS',
  'MAX_WORKSPACES',
  'MAX_MEMBERS',
  'MAX_STORAGE_BYTES',
  'MAX_FILE_SIZE_BYTES',
  'MONTHLY_CONTENT_GENERATIONS',
  'MONTHLY_IMAGE_GENERATIONS',
  'MONTHLY_VIDEO_SECONDS',
  'MONTHLY_VIDEO_CLIPS',
  'MAX_CONCURRENT_JOBS',
  'MAX_ACTIVE_WORKFLOWS',
  'MONTHLY_AI_QC_ALLOWANCE',
  'MAX_AI_QC_RUNS_PER_MONTH',
] as const;

export function AdminPortalWorkspace() {
  const t = useTranslations('admin.portal');
  const [activeTab, setActiveTab] = React.useState<
    'organizations' | 'plans' | 'users' | 'deadLetters' | 'auditLogs'
  >('organizations');

  const [pickedOrgId, setPickedOrgId] = React.useState<string | null>(null);
  const [targetPlanCode, setTargetPlanCode] = React.useState('MIDMARKET_GROWTH');
  const [quotaKey, setQuotaKey] = React.useState('MONTHLY_AI_CREDITS');
  const [quotaLimit, setQuotaLimit] = React.useState('10000');
  const [quotaReason, setQuotaReason] = React.useState('');

  const [planDrafts, setPlanDrafts] = React.useState<Record<string, string>>({});
  const [planReason, setPlanReason] = React.useState('');

  const [entKey, setEntKey] = React.useState('VIDEO_STUDIO_ENABLED');
  const [entEnabled, setEntEnabled] = React.useState(true);
  const [entReason, setEntReason] = React.useState('');

  const [creditsDelta, setCreditsDelta] = React.useState('500');
  const [creditsReason, setCreditsReason] = React.useState('');
  const [feedbackMsg, setFeedbackMsg] = React.useState<string | null>(null);

  const [auditOrgFilter, setAuditOrgFilter] = React.useState('');
  const [auditActionFilter, setAuditActionFilter] = React.useState('');

  const orgsQuery = useAdminOrganizations();
  const plansQuery = useAdminPlans(activeTab === 'plans');
  const usersQuery = useAdminUsers();
  const dlqQuery = useAdminDeadLetters();
  const auditQuery = useAdminAuditLogs({
    organizationId: auditOrgFilter,
    action: auditActionFilter,
  });

  const updateOrgStatusMutation = useUpdateAdminOrgStatus();
  const changeOrgPlanMutation = useChangeAdminOrgPlan();
  const updatePlanQuotaMutation = useUpdateAdminPlanQuota();
  const upsertQuotaMutation = useUpsertAdminQuota();
  const upsertEntMutation = useUpsertAdminEntitlement();
  const adjustCreditsMutation = useAdjustAdminCredits();
  const updateUserStatusMutation = useUpdateAdminUserStatus();

  const orgs = orgsQuery.data?.content ?? [];
  const plans = plansQuery.data ?? [];
  const selectedOrgId = pickedOrgId ?? orgs[0]?.id ?? null;
  const users = usersQuery.data?.content ?? [];
  const deadLetters = dlqQuery.data?.content ?? [];
  const auditLogs = auditQuery.data?.content ?? [];

  const handleQuotaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrgId) return;
    try {
      await upsertQuotaMutation.mutateAsync({
        orgId: selectedOrgId,
        payload: {
          quotaKey,
          limitValue: Number(quotaLimit) || 0,
          reason: quotaReason.trim() || undefined,
        },
      });
      setFeedbackMsg(t('orgs.quotaSavedMsg', { orgId: selectedOrgId, key: quotaKey }));
      setQuotaReason('');
    } catch (err) {
      notify.error(t('title'), err instanceof ApiError ? err.message : 'Failed to save quota');
    }
  };

  const handleEntitlementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrgId) return;
    try {
      await upsertEntMutation.mutateAsync({
        orgId: selectedOrgId,
        payload: {
          entitlementKey: entKey,
          enabled: entEnabled,
          reason: entReason.trim() || undefined,
        },
      });
      setFeedbackMsg(t('orgs.entSavedMsg', { orgId: selectedOrgId, key: entKey }));
      setEntReason('');
    } catch (err) {
      notify.error(t('title'), err instanceof ApiError ? err.message : 'Failed to save entitlement');
    }
  };

  const handleCreditsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrgId) return;
    try {
      await adjustCreditsMutation.mutateAsync({
        orgId: selectedOrgId,
        payload: {
          creditsDelta: Number(creditsDelta) || 0,
          reason: creditsReason.trim() || 'Admin credit adjustment',
        },
      });
      setFeedbackMsg(t('orgs.creditsSavedMsg', { orgId: selectedOrgId, delta: creditsDelta }));
      setCreditsReason('');
    } catch (err) {
      notify.error(t('title'), err instanceof ApiError ? err.message : 'Failed to adjust credits');
    }
  };

  const handleChangeOrgPlanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrgId) return;
    try {
      await changeOrgPlanMutation.mutateAsync({
        orgId: selectedOrgId,
        payload: { targetPlanCode },
      });
      setFeedbackMsg(
        t('orgs.planChangedMsg', { orgId: selectedOrgId, planCode: targetPlanCode })
      );
    } catch (err) {
      notify.error(t('title'), err instanceof ApiError ? err.message : 'Failed to change plan');
    }
  };

  const handleSavePlanQuota = async (planId: string, planCode: string, key: string, currentVal: number) => {
    const draftKey = `${planId}:${key}`;
    const nextValue = Math.max(0, Number(planDrafts[draftKey] ?? currentVal) || 0);
    try {
      await updatePlanQuotaMutation.mutateAsync({
        planId,
        payload: {
          quotaKey: key,
          limitValue: nextValue,
          reason: planReason.trim() || undefined,
        },
      });
      setFeedbackMsg(
        t('plans.savedMsg', { key, limit: String(nextValue), planCode })
      );
    } catch (err) {
      notify.error(t('title'), err instanceof ApiError ? err.message : 'Failed to update plan quota');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
          {t('title')}
        </h1>
        <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
      </div>

      {feedbackMsg && (
        <div className="rounded-[12px] border border-[var(--surface-mint-deep)]/40 bg-[var(--surface-mint)]/50 px-4 py-2.5 text-xs font-medium text-[var(--text-primary)]">
          {feedbackMsg}
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-2">
        {(['organizations', 'plans', 'users', 'deadLetters', 'auditLogs'] as const).map((tab) => (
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

      {activeTab === 'organizations' && (
        <div className="grid gap-5 lg:grid-cols-[1fr_400px]">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Building2 className="h-4 w-4 text-[var(--brand-accent)]" />
                {t('orgs.listTitle')} ({orgs.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {orgs.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)]">{t('orgs.empty')}</p>
              ) : (
                orgs.map((org) => (
                  <div
                    key={org.id}
                    className={`flex flex-col justify-between gap-2 rounded-[12px] border p-3 sm:flex-row sm:items-center ${
                      selectedOrgId === org.id
                        ? 'border-[var(--brand-accent)] bg-[var(--brand-accent-soft)]/30'
                        : 'border-[var(--border-subtle)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setPickedOrgId(org.id)}
                      className="cursor-pointer text-left"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[var(--text-primary)]">
                          {org.name}
                        </span>
                        <Badge variant="outline">{org.segment}</Badge>
                        <Badge variant={org.status === 'ACTIVE' ? 'mint' : 'danger'}>
                          {org.status}
                        </Badge>
                      </div>
                      <p className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                        {org.id} · {org.slug}
                      </p>
                    </button>

                    <select
                      aria-label={t('orgs.statusAria', { name: org.name })}
                      value={org.status}
                      disabled={updateOrgStatusMutation.isPending}
                      onChange={(e) =>
                        updateOrgStatusMutation.mutate({
                          orgId: org.id,
                          status: e.target.value as EntityStatus,
                        })
                      }
                      className="h-8 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs font-medium text-[var(--text-primary)]"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="SUSPENDED">SUSPENDED</option>
                      <option value="ARCHIVED">ARCHIVED</option>
                    </select>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('orgs.quotaTitle')}</CardTitle>
                <CardDescription>
                  {selectedOrgId ? `Org: ${selectedOrgId}` : t('orgs.selectOrgHint')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleQuotaSubmit} className="space-y-2.5">
                  <select
                    aria-label={t('orgs.quotaKeyAria')}
                    value={quotaKey}
                    onChange={(e) => setQuotaKey(e.target.value)}
                    className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
                  >
                    {ALL_QUOTA_KEYS.map((key) => (
                      <option key={key} value={key}>
                        {key}
                      </option>
                    ))}
                  </select>
                  <Input
                    type="number"
                    value={quotaLimit}
                    onChange={(e) => setQuotaLimit(e.target.value)}
                    placeholder={t('orgs.quotaLimitPlaceholder')}
                  />
                  <Input
                    value={quotaReason}
                    onChange={(e) => setQuotaReason(e.target.value)}
                    placeholder={t('orgs.reasonPlaceholder')}
                  />
                  <Button
                    type="submit"
                    size="sm"
                    disabled={!selectedOrgId || upsertQuotaMutation.isPending}
                  >
                    {t('orgs.saveQuotaBtn')}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('orgs.entitlementTitle')}</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleEntitlementSubmit} className="space-y-2.5">
                  <select
                    aria-label={t('orgs.entKeyAria')}
                    value={entKey}
                    onChange={(e) => setEntKey(e.target.value)}
                    className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
                  >
                    <option value="VIDEO_STUDIO_ENABLED">VIDEO_STUDIO_ENABLED</option>
                    <option value="MULTI_LEVEL_APPROVAL">MULTI_LEVEL_APPROVAL</option>
                    <option value="RBAC_FULL_ROLES">RBAC_FULL_ROLES</option>
                    <option value="DEDICATED_EVAL_SUITES">DEDICATED_EVAL_SUITES</option>
                  </select>
                  <label className="flex items-center gap-2 text-xs text-[var(--text-body)]">
                    <input
                      type="checkbox"
                      checked={entEnabled}
                      onChange={(e) => setEntEnabled(e.target.checked)}
                    />
                    {t('orgs.entEnabledLabel')}
                  </label>
                  <Input
                    value={entReason}
                    onChange={(e) => setEntReason(e.target.value)}
                    placeholder={t('orgs.reasonPlaceholder')}
                  />
                  <Button
                    type="submit"
                    size="sm"
                    variant="outline"
                    disabled={!selectedOrgId || upsertEntMutation.isPending}
                  >
                    {t('orgs.saveEntBtn')}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('orgs.creditsTitle')}</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreditsSubmit} className="space-y-2.5">
                  <Input
                    type="number"
                    value={creditsDelta}
                    onChange={(e) => setCreditsDelta(e.target.value)}
                    placeholder={t('orgs.creditsDeltaPlaceholder')}
                  />
                  <Input
                    value={creditsReason}
                    onChange={(e) => setCreditsReason(e.target.value)}
                    placeholder={t('orgs.reasonPlaceholder')}
                  />
                  <Button
                    type="submit"
                    size="sm"
                    variant="soft"
                    disabled={!selectedOrgId || adjustCreditsMutation.isPending}
                  >
                    {t('orgs.adjustCreditsBtn')}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('orgs.changePlanTitle')}</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleChangeOrgPlanSubmit} className="space-y-2.5">
                  <select
                    aria-label={t('orgs.changePlanTitle')}
                    value={targetPlanCode}
                    onChange={(e) => setTargetPlanCode(e.target.value)}
                    className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)]"
                  >
                    <option value="SME_STARTER">SME_STARTER</option>
                    <option value="MIDMARKET_GROWTH">MIDMARKET_GROWTH</option>
                    <option value="ENTERPRISE_CUSTOM">ENTERPRISE_CUSTOM</option>
                  </select>
                  <Button
                    type="submit"
                    size="sm"
                    variant="outline"
                    disabled={!selectedOrgId || changeOrgPlanMutation.isPending}
                  >
                    {t('orgs.changePlanBtn')}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'plans' && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <SlidersHorizontal className="h-4 w-4 text-[var(--brand-accent)]" />
                {t('plans.title')}
              </CardTitle>
              <CardDescription>{t('plans.subtitle')}</CardDescription>
            </CardHeader>
            <CardContent>
              <Input
                value={planReason}
                onChange={(e) => setPlanReason(e.target.value)}
                placeholder={t('plans.reasonPlaceholder')}
                className="max-w-md"
              />
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-3">
            {plans.map((plan) => (
              <Card key={plan.id}>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-base">{plan.name}</CardTitle>
                    <Badge variant="outline">{plan.code}</Badge>
                  </div>
                  <CardDescription>
                    {plan.segment} · {plan.defaultOveragePolicy}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  {plan.quotaLimits.map((limit) => {
                    const draftKey = `${plan.id}:${limit.quotaKey}`;
                    const valueStr = planDrafts[draftKey] ?? String(limit.limitValue);
                    return (
                      <div
                        key={limit.id}
                        className="flex items-center justify-between gap-2 rounded-[10px] border border-[var(--border-subtle)] p-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                            {limit.quotaKey}
                          </p>
                          <p className="text-[10px] text-[var(--text-muted)]">
                            {limit.resetPeriod} · {limit.enforcementMode}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <Input
                            type="number"
                            min={0}
                            aria-label={`${plan.code}-${limit.quotaKey}`}
                            value={valueStr}
                            onChange={(e) =>
                              setPlanDrafts((prev) => ({
                                ...prev,
                                [draftKey]: e.target.value,
                              }))
                            }
                            className="h-8 w-24 text-xs"
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={updatePlanQuotaMutation.isPending}
                            onClick={() =>
                              void handleSavePlanQuota(
                                plan.id,
                                plan.code,
                                limit.quotaKey,
                                limit.limitValue
                              )
                            }
                          >
                            {t('plans.saveBtn')}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-4 w-4 text-[var(--brand-accent)]" />
              {t('users.title')} ({users.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {users.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">{t('users.empty')}</p>
            ) : (
              users.map((u) => (
                <div
                  key={u.id}
                  className="flex flex-col justify-between gap-2 rounded-[10px] border border-[var(--border-subtle)] p-3 text-xs sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[var(--text-primary)]">{u.email}</span>
                      <Badge variant="apricot">{u.platformRole}</Badge>
                      <Badge variant={u.status === 'ACTIVE' ? 'mint' : 'danger'}>
                        {u.status}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-[var(--text-muted)]">
                      {u.fullName} · {u.locale}
                    </p>
                  </div>
                  <select
                    aria-label={t('users.statusAria', { email: u.email })}
                    value={u.status}
                    disabled={updateUserStatusMutation.isPending}
                    onChange={(e) =>
                      updateUserStatusMutation.mutate({
                        userId: u.id,
                        status: e.target.value as UserStatus,
                      })
                    }
                    className="h-8 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--text-primary)]"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="SUSPENDED">SUSPENDED</option>
                    <option value="DELETED">DELETED</option>
                  </select>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'deadLetters' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertOctagon className="h-4 w-4 text-[var(--brand-accent)]" />
              {t('dlq.title')} ({deadLetters.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {deadLetters.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">{t('dlq.empty')}</p>
            ) : (
              deadLetters.map((dl) => (
                <div
                  key={dl.id}
                  className="rounded-[10px] border border-[var(--border-subtle)] p-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--text-primary)]">{dl.jobType}</span>
                    <Badge variant="danger">{dl.finalErrorCode ?? 'FAILED'}</Badge>
                  </div>
                  <p className="mt-1 text-[var(--text-body)]">{dl.finalErrorMessage ?? '-'}</p>
                  <p className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                    org={dl.organizationId} · job={dl.jobId}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'auditLogs' && (
        <Card>
          <CardHeader>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <CardTitle className="flex items-center gap-2 text-base">
                <FileSearch className="h-4 w-4 text-[var(--brand-accent)]" />
                {t('audit.title')}
              </CardTitle>
              <div className="flex flex-wrap gap-2">
                <Input
                  value={auditOrgFilter}
                  onChange={(e) => setAuditOrgFilter(e.target.value)}
                  placeholder={t('audit.orgPlaceholder')}
                  className="h-9 w-44 text-xs"
                />
                <Input
                  value={auditActionFilter}
                  onChange={(e) => setAuditActionFilter(e.target.value)}
                  placeholder={t('audit.actionPlaceholder')}
                  className="h-9 w-44 text-xs"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {auditLogs.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">{t('audit.empty')}</p>
            ) : (
              auditLogs.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[var(--border-subtle)] p-2.5 text-xs"
                >
                  <div>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      {entry.action}
                    </span>{' '}
                    <span className="text-[var(--text-muted)]">· org={entry.organizationId}</span>
                  </div>
                  <Badge variant={entry.outcome === 'SUCCESS' ? 'mint' : 'danger'}>
                    {entry.outcome}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
