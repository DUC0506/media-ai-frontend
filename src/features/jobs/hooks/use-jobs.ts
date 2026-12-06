'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/api/query-keys';
import { jobService } from '../services/job.service';
import { IN_FLIGHT_JOB_STATUSES, type JobListFilters } from '../types/job.types';

export function useJobs(orgId: string | null, filters: JobListFilters) {
  const filtersKey = JSON.stringify(filters);
  return useQuery({
    queryKey: queryKeys.jobs.list(orgId ?? 'none', filtersKey),
    queryFn: () => jobService.listJobs(orgId!, filters),
    enabled: Boolean(orgId),
    refetchInterval: (query) => {
      const items = query.state.data?.content ?? [];
      return items.some((job) => IN_FLIGHT_JOB_STATUSES.has(job.status)) ? 5000 : false;
    },
  });
}

export function useJobDetail(orgId: string | null, jobId: string | null) {
  return useQuery({
    queryKey: queryKeys.jobs.detail(orgId ?? 'none', jobId ?? 'none'),
    queryFn: () => jobService.getJobDetail(orgId!, jobId!),
    enabled: Boolean(orgId && jobId),
  });
}

export function useCancelJob(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (jobId: string) => jobService.cancelJob(orgId!, jobId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.jobs.all });
    },
  });
}

export function useDeadLetters(orgId: string | null, page = 0) {
  return useQuery({
    queryKey: queryKeys.jobs.deadLetters(orgId ?? 'none', page),
    queryFn: () => jobService.listDeadLetters(orgId!, page, 20),
    enabled: Boolean(orgId),
  });
}

export function useRequeueJob(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (jobId: string) => jobService.requeueJob(orgId!, jobId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.jobs.all });
    },
  });
}
