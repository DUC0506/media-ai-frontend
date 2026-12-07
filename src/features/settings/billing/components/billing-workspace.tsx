'use client';

import { CreditCard, ShieldCheck, Sparkles } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { OrgSettingsNav } from '@/features/settings/components/org-settings-nav';
import {
  useChangePlan,
  useOrganizationSubscription,
  usePlans,
  useUsageCredits,
} from '@/features/subscription/hooks/use-billing';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';

export function BillingWorkspace() {
  const t = useTranslations('billing');
  const { activeOrgId } = useTenantContext();

  const plansQuery = usePlans();
  const subQuery = useOrganizationSubscription(activeOrgId);
  const usageQuery = useUsageCredits(activeOrgId);
  const changePlanMutation = useChangePlan(activeOrgId);

  if (!activeOrgId) {
    return (
      <div className="space-y-5">
        <OrgSettingsNav />
        <Card>
          <CardContent className="py-8 text-sm text-[var(--text-muted)]">
            {t('noOrgSelected')}
          </CardContent>
        </Card>
      </div>
    );
  }

  const plans = plansQuery.data ?? [];
  const sub = subQuery.data;
  const usage = usageQuery.data?.usage;
  const transactions = usageQuery.data?.transactions.content ?? [];
  const quotaEntries = Object.values(usage?.metrics ?? sub?.quotas ?? {});
  const entitlementEntries = Object.values(sub?.entitlements ?? {});

  return (
    <div className="space-y-5">
      <OrgSettingsNav />

      <div>
        <div className="flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-[var(--brand-accent)]" />
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {t('title')}
          </h1>
        </div>
        <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
      </div>

      {sub && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base">{sub.planName}</CardTitle>
                <CardDescription>
                  {sub.planCode} · {sub.overagePolicy}
                </CardDescription>
              </div>
              <Badge variant="mint">{sub.status}</Badge>
            </div>
          </CardHeader>
        </Card>
      )}

      <div>
        <h2 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
          {t('catalogTitle')}
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {plans.map((plan) => {
            const isCurrent = sub?.planCode === plan.code;
            return (
              <Card key={plan.id} className={isCurrent ? 'border-[var(--brand-accent)]' : ''}>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-base">{plan.name}</CardTitle>
                    <Badge variant={isCurrent ? 'mint' : 'outline'}>{plan.segment}</Badge>
                  </div>
                  <CardDescription>
                    {plan.monthlyPriceVnd.toLocaleString()} VND / {t('perMonth')}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xs text-[var(--text-muted)]">
                    {t('overageLabel')}: {plan.defaultOveragePolicy}
                  </p>
                  {isCurrent ? (
                    <Badge variant="apricot">{t('currentPlanBadge')}</Badge>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      disabled={changePlanMutation.isPending}
                      onClick={() => void changePlanMutation.mutateAsync(plan.code)}
                    >
                      <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                      {t('switchPlanBtn')}
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('quotasTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {quotaEntries.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">{t('quotasEmpty')}</p>
            ) : (
              quotaEntries.map((q) => (
                <div
                  key={q.quotaKey}
                  className="flex items-center justify-between rounded-[10px] border border-[var(--border-subtle)] p-2.5 text-xs"
                >
                  <div>
                    <span className="font-semibold text-[var(--text-primary)]">{q.quotaKey}</span>
                    <p className="text-[var(--text-muted)]">
                      {q.resetPeriod} · remaining {q.remainingValue}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      {q.usedValue} / {q.limitValue}
                    </span>
                    {q.overridden && <Badge variant="apricot">{t('overriddenBadge')}</Badge>}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4 text-[var(--brand-accent)]" />
              {t('entitlementsTitle')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {entitlementEntries.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">{t('entitlementsEmpty')}</p>
            ) : (
              entitlementEntries.map((ent) => (
                <div
                  key={ent.entitlementKey}
                  className="flex items-center justify-between rounded-[10px] border border-[var(--border-subtle)] p-2.5 text-xs"
                >
                  <span className="font-semibold text-[var(--text-primary)]">
                    {ent.entitlementKey}
                  </span>
                  <Badge variant={ent.enabled ? 'mint' : 'outline'}>
                    {ent.enabled ? t('enabledBadge') : t('disabledBadge')}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('transactionsTitle')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {transactions.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">{t('transactionsEmpty')}</p>
          ) : (
            transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between rounded-[10px] border border-[var(--border-subtle)] p-2.5 text-xs"
              >
                <div>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {tx.transactionType}
                  </span>
                  <p className="text-[var(--text-muted)]">{tx.reason ?? tx.periodKey}</p>
                </div>
                <span className="font-mono font-semibold text-[var(--text-primary)]">
                  {tx.amount} cr (bal: {tx.balanceAfter ?? '-'})
                </span>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
