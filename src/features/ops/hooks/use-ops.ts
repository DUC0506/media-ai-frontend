'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { queryKeys } from '@/lib/api/query-keys';
import { opsService } from '../services/ops.service';
import type { GenerateReportPayload } from '../types/ops.types';

export function useOpsReports(scope: BrandScope | null, page = 0) {
  return useQuery({
    queryKey: queryKeys.ops.reports(scope?.brandId ?? 'none', page),
    queryFn: () => opsService.listReports(scope!, page, 20),
    enabled: Boolean(scope),
  });
}

export function useGenerateOpsReport(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: GenerateReportPayload) => opsService.generateReport(scope!, payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.ops.all });
    },
  });
}

export function useWeeklyDigest(scope: BrandScope | null) {
  return useQuery({
    queryKey: queryKeys.ops.weeklyDigest(scope?.brandId ?? 'none'),
    queryFn: () => opsService.getCurrentWeeklyDigest(scope!),
    enabled: Boolean(scope),
  });
}

export function useWeeklyStreak(scope: BrandScope | null) {
  return useQuery({
    queryKey: queryKeys.ops.weeklyStreak(scope?.brandId ?? 'none'),
    queryFn: () => opsService.getApprovalStreak(scope!),
    enabled: Boolean(scope),
  });
}

export function useApproveWeeklyDigest(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (digestId: string) => opsService.approveWeeklyDigest(scope!, digestId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.ops.all });
    },
  });
}
