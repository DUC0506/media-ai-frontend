import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/api/query-keys';
import { subscriptionService } from '../services/subscription.service';

export function usePlans() {
  return useQuery({
    queryKey: queryKeys.subscription.plans(),
    queryFn: () => subscriptionService.listPlans(),
  });
}

export function useOrganizationSubscription(orgId: string | null) {
  return useQuery({
    queryKey: queryKeys.subscription.byOrg(orgId ?? 'none'),
    queryFn: () => subscriptionService.getOrganizationSubscription(orgId!),
    enabled: Boolean(orgId),
  });
}

export function useUsageCredits(orgId: string | null) {
  return useQuery({
    queryKey: queryKeys.subscription.credits(orgId ?? 'none'),
    queryFn: () => subscriptionService.getUsageCredits(orgId!, 0, 20),
    enabled: Boolean(orgId),
  });
}

export function useChangePlan(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (targetPlanCode: string) => subscriptionService.changePlan(orgId!, targetPlanCode),
    onSuccess: () => {
      if (!orgId) return;
      void qc.invalidateQueries({ queryKey: queryKeys.subscription.byOrg(orgId) });
      void qc.invalidateQueries({ queryKey: queryKeys.subscription.credits(orgId) });
    },
  });
}
