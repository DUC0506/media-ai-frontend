'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { queryKeys } from '@/lib/api/query-keys';
import { vocService } from '../services/voc.service';
import type { IngestFeedbackBatchPayload } from '../types/voc.types';

export function useVocBatches(scope: BrandScope | null) {
  return useQuery({
    queryKey: queryKeys.voc.batches(scope?.brandId ?? 'none'),
    queryFn: () => vocService.listBatches(scope!),
    enabled: Boolean(scope),
  });
}

export function useVocClusters(scope: BrandScope | null) {
  return useQuery({
    queryKey: queryKeys.voc.clusters(scope?.brandId ?? 'none'),
    queryFn: () => vocService.listClusters(scope!),
    enabled: Boolean(scope),
  });
}

export function useVocInsights(scope: BrandScope | null) {
  return useQuery({
    queryKey: queryKeys.voc.insights(scope?.brandId ?? 'none'),
    queryFn: () => vocService.listInsights(scope!),
    enabled: Boolean(scope),
  });
}

export function useVocOpportunities(scope: BrandScope | null) {
  return useQuery({
    queryKey: queryKeys.voc.opportunities(scope?.brandId ?? 'none'),
    queryFn: () => vocService.listOpportunities(scope!),
    enabled: Boolean(scope),
  });
}

export function useIngestVocFeedback(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: IngestFeedbackBatchPayload) => vocService.ingestFeedbackBatch(scope!, payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.voc.all });
    },
  });
}

export function useStartVocAnalysis(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => vocService.startAnalysisRun(scope!),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.voc.all });
    },
  });
}

export function useGenerateVocOpportunities(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (insightId: string) => vocService.generateOpportunities(scope!, insightId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.voc.all });
    },
  });
}

export function useDismissVocOpportunity(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (oppId: string) => vocService.dismissOpportunity(scope!, oppId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.voc.all });
    },
  });
}

export function useConvertVocToBrief(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: {
      oppId: string;
      newCampaignName?: string;
      acknowledgeStaleEvidence?: boolean;
    }) =>
      vocService.convertToBrief(scope!, params.oppId, {
        newCampaignName: params.newCampaignName,
        acknowledgeStaleEvidence: params.acknowledgeStaleEvidence,
      }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.voc.all });
      await qc.invalidateQueries({ queryKey: queryKeys.campaigns.all });
    },
  });
}
