'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { queryKeys } from '@/lib/api/query-keys';
import { publishingService } from '../services/publishing.service';
import type {
  CreatePublishSchedulePayload,
  ReconcileSchedulePayload,
} from '../types/publishing.types';

export function usePublishingCalendar(
  scope: BrandScope | null,
  fromIso: string,
  toIso: string
) {
  return useQuery({
    queryKey: queryKeys.publishing.calendar(scope?.brandId ?? 'none', fromIso, toIso),
    queryFn: () => publishingService.getCalendar(scope!, fromIso, toIso),
    enabled: Boolean(scope && fromIso && toIso),
  });
}

export function useSchedulePublish(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePublishSchedulePayload) =>
      publishingService.schedulePublish(scope!, payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.publishing.all });
    },
  });
}

export function useReconcileSchedule(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { scheduleId: string; payload: ReconcileSchedulePayload }) =>
      publishingService.reconcileSchedule(scope!, params.scheduleId, params.payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.publishing.all });
    },
  });
}

export function useCancelSchedule(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (scheduleId: string) => publishingService.cancelSchedule(scope!, scheduleId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.publishing.all });
    },
  });
}
