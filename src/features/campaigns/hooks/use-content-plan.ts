'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { contentPlanService } from '../services/content-plan.service';
import type {
  ApproveContentPlanPayload,
  GenerateContentPlanPayload,
  UpsertPlanItemPayload,
} from '../types/content-plan.types';

export function useContentPlans(scope: BrandScope | null, campaignId: string) {
  return useQuery({
    queryKey: [
      'campaigns',
      'content-plans',
      scope?.orgId,
      scope?.workspaceId,
      scope?.brandId,
      campaignId,
    ],
    queryFn: () => contentPlanService.listPlans(scope!, campaignId),
    enabled: Boolean(scope?.orgId && scope?.workspaceId && scope?.brandId && campaignId),
  });
}

export function useGenerateContentPlan(scope: BrandScope | null, campaignId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: GenerateContentPlanPayload) =>
      contentPlanService.generatePlan(scope!, campaignId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['campaigns', 'content-plans'] });
    },
  });
}

export function useUpdateContentPlanItem(scope: BrandScope | null, campaignId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { planId: string; itemId: string; payload: UpsertPlanItemPayload }) =>
      contentPlanService.updateItem(scope!, campaignId, params.planId, params.itemId, params.payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['campaigns', 'content-plans'] });
    },
  });
}

export function useDeleteContentPlanItem(scope: BrandScope | null, campaignId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { planId: string; itemId: string }) =>
      contentPlanService.deleteItem(scope!, campaignId, params.planId, params.itemId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['campaigns', 'content-plans'] });
    },
  });
}

export function useApproveContentPlan(scope: BrandScope | null, campaignId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { planId: string; payload: ApproveContentPlanPayload }) =>
      contentPlanService.approvePlan(scope!, campaignId, params.planId, params.payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['campaigns', 'content-plans'] });
    },
  });
}

export function useProduceContentPlan(scope: BrandScope | null, campaignId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (planId: string) => contentPlanService.producePlan(scope!, campaignId, planId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['campaigns', 'content-plans'] });
      void qc.invalidateQueries({ queryKey: ['campaigns', 'brand-content-operations'] });
    },
  });
}

export function useGenerateNextCycle(scope: BrandScope | null, campaignId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (planId: string) => contentPlanService.generateNextCycle(scope!, campaignId, planId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['campaigns', 'content-plans'] });
      void qc.invalidateQueries({ queryKey: ['campaigns', 'brand-content-operations'] });
    },
  });
}

export function useBrandContentOperations(scope: BrandScope | null) {
  return useQuery({
    queryKey: ['campaigns', 'brand-content-operations', scope?.orgId, scope?.workspaceId, scope?.brandId],
    queryFn: () => contentPlanService.listBrandContentOperations(scope!),
    enabled: Boolean(scope?.orgId && scope?.workspaceId && scope?.brandId),
  });
}

export function useLinkCreativeToPlanItem(scope: BrandScope | null, campaignId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: {
      planId: string;
      itemId: string;
      creativeItemId: string;
      visualItemId?: string | null;
    }) =>
      contentPlanService.linkCreative(scope!, campaignId, params.planId, params.itemId, {
        creativeItemId: params.creativeItemId,
        visualItemId: params.visualItemId,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['campaigns', 'content-plans'] });
      void qc.invalidateQueries({ queryKey: ['campaigns', 'brand-content-operations'] });
    },
  });
}

export function useRetryContentPlanItem(scope: BrandScope | null, campaignId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { planId: string; itemId: string }) =>
      contentPlanService.retryItem(scope!, campaignId, params.planId, params.itemId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['campaigns', 'content-plans'] });
      void qc.invalidateQueries({ queryKey: ['campaigns', 'brand-content-operations'] });
    },
  });
}
