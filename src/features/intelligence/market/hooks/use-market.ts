'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { queryKeys } from '@/lib/api/query-keys';
import { marketService } from '../services/market.service';

export function useMarketWatchlists(scope: BrandScope | null) {
  return useQuery({
    queryKey: queryKeys.market.watchlists(scope?.brandId ?? 'none'),
    queryFn: () => marketService.listWatchlists(scope!),
    enabled: Boolean(scope),
  });
}

export function useCreateWatchlist(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { name: string; industry: string; keywords: string[]; region?: string }) =>
      marketService.createWatchlist(scope!, payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.market.all });
    },
  });
}

export function useMarketTrends(scope: BrandScope | null) {
  return useQuery({
    queryKey: queryKeys.market.trends(scope?.brandId ?? 'none'),
    queryFn: () => marketService.listTrends(scope!),
    enabled: Boolean(scope),
  });
}

export function useSyncMarketTrends(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => marketService.syncTrends(scope!),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.market.all });
    },
  });
}

export function useMarketCompetitors(scope: BrandScope | null) {
  return useQuery({
    queryKey: queryKeys.market.competitors(scope?.brandId ?? 'none'),
    queryFn: () => marketService.listCompetitors(scope!),
    enabled: Boolean(scope),
  });
}

export function useCreateCompetitor(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      name: string;
      industry: string;
      websiteUrl?: string;
      region?: string;
    }) => marketService.createCompetitor(scope!, payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.market.all });
    },
  });
}

export function useCompetitorAction(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { compId: string; action: 'pause' | 'resume' | 'monitor' }) =>
      marketService.triggerCompetitorAction(scope!, params.compId, params.action),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.market.all });
    },
  });
}

export function useBenchmarkConsent(orgId: string | null) {
  return useQuery({
    queryKey: queryKeys.market.consent(orgId ?? 'none'),
    queryFn: () => marketService.getBenchmarkConsent(orgId!),
    enabled: Boolean(orgId),
  });
}

export function useUpdateBenchmarkConsent(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (consented: boolean) => marketService.updateBenchmarkConsent(orgId!, consented),
    onSuccess: async () => {
      if (orgId) {
        await qc.invalidateQueries({ queryKey: queryKeys.market.consent(orgId) });
      }
    },
  });
}

export function useMarketBenchmarks(scope: BrandScope | null) {
  return useQuery({
    queryKey: queryKeys.market.benchmarks(scope?.brandId ?? 'none'),
    queryFn: () => marketService.listBenchmarks(scope!),
    enabled: Boolean(scope),
  });
}

export function useComputeBenchmark(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { industry?: string; channel?: string }) =>
      marketService.computeBenchmark(scope!, payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.market.all });
    },
  });
}

export function useMarketOpportunities(scope: BrandScope | null) {
  return useQuery({
    queryKey: queryKeys.market.opportunities(scope?.brandId ?? 'none'),
    queryFn: () => marketService.listOpportunities(scope!),
    enabled: Boolean(scope),
  });
}

export function useDetectMarketOpportunities(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => marketService.detectOpportunities(scope!),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.market.all });
    },
  });
}

export function useConvertMarketToBrief(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { oppId: string; newCampaignName?: string }) =>
      marketService.convertToBrief(scope!, params.oppId, {
        newCampaignName: params.newCampaignName,
        acknowledgeStaleEvidence: true,
      }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.market.all });
      await qc.invalidateQueries({ queryKey: queryKeys.campaigns.all });
    },
  });
}

export function useMarketReports(scope: BrandScope | null) {
  return useQuery({
    queryKey: queryKeys.market.reports(scope?.brandId ?? 'none'),
    queryFn: () => marketService.listReports(scope!),
    enabled: Boolean(scope),
  });
}

export function useGenerateMarketReport(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { reportType?: string; title?: string }) =>
      marketService.generateReport(scope!, payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.market.all });
    },
  });
}
