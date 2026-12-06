'use client';

import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/api/query-keys';
import { useAuthStore } from '@/stores/auth.store';
import { useTenantStore } from '@/stores/tenant.store';
import { subscriptionService } from '../services/subscription.service';
import type { EntitlementKey, QuotaKey, QuotaMetricStatus } from '../types/subscription.types';

export function useEntitlements(orgIdOverride?: string | null) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const storeOrgId = useTenantStore((s) => s.activeOrgId);
  const orgId = orgIdOverride !== undefined ? orgIdOverride : storeOrgId;

  const subscriptionQuery = useQuery({
    queryKey: queryKeys.subscription.byOrg(orgId ?? 'none'),
    queryFn: () => subscriptionService.getOrganizationSubscription(orgId!),
    enabled: isAuthenticated && Boolean(orgId),
    staleTime: 30_000,
  });

  const creditsQuery = useQuery({
    queryKey: queryKeys.subscription.credits(orgId ?? 'none'),
    queryFn: () => subscriptionService.getUsageCredits(orgId!, 0, 10),
    enabled: isAuthenticated && Boolean(orgId),
    staleTime: 30_000,
  });

  const subscription = subscriptionQuery.data ?? null;
  const credits = creditsQuery.data ?? null;

  const hasEntitlement = (key: EntitlementKey): boolean => {
    return Boolean(subscription?.entitlements?.[key]?.enabled);
  };

  const getQuota = (key: QuotaKey): QuotaMetricStatus | null => {
    return (
      credits?.usage?.metrics?.[key] ??
      subscription?.quotas?.[key] ??
      null
    );
  };

  const creditQuota = getQuota('MONTHLY_AI_CREDITS');
  const limit = creditQuota?.limitValue ?? 0;
  const used = creditQuota?.usedValue ?? 0;
  const reserved = creditQuota?.reservedValue ?? 0;
  const remaining = creditQuota?.remainingValue ?? 0;
  const consumed = used + reserved;
  const percentUsed = limit > 0 ? Math.min(100, Math.round((consumed / limit) * 100)) : 0;

  return {
    subscription,
    credits,
    planCode: subscription?.planCode ?? null,
    planName: subscription?.planName ?? null,
    isSmePlan: subscription?.planCode === 'SME_STARTER',
    hasEntitlement,
    getQuota,
    creditMeter: {
      used,
      reserved,
      limit,
      remaining,
      percentUsed,
      isUnlimited: limit < 0,
      isWarning: limit > 0 && percentUsed >= 80 && percentUsed < 95,
      isCritical: limit > 0 && percentUsed >= 95,
    },
    isLoading: subscriptionQuery.isLoading || creditsQuery.isLoading,
    isError: subscriptionQuery.isError || creditsQuery.isError,
    refetch: async () => {
      await Promise.all([subscriptionQuery.refetch(), creditsQuery.refetch()]);
    },
  };
}
