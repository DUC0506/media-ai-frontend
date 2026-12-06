'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { queryKeys } from '@/lib/api/query-keys';
import { taskService } from '../services/task.service';
import type {
  CreateTaskPayload,
  MediaTaskStatus,
  TaskAssigneeType,
  TaskListFilters,
} from '../types/task.types';

export function useTasks(scope: BrandScope | null, filters: TaskListFilters) {
  const filtersKey = JSON.stringify(filters);
  return useQuery({
    queryKey: queryKeys.tasks.list(scope?.brandId ?? 'none', filtersKey),
    queryFn: () => taskService.listTasks(scope!, filters),
    enabled: Boolean(scope),
  });
}

export function useCampaignProgress(scope: BrandScope | null, campaignId: string | null) {
  return useQuery({
    queryKey: queryKeys.tasks.progress(scope?.brandId ?? 'none', campaignId ?? 'none'),
    queryFn: () => taskService.getCampaignProgress(scope!, campaignId!),
    enabled: Boolean(scope && campaignId),
  });
}

export function useDecomposeBrief(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { campaignId: string; briefText: string }) =>
      taskService.decomposeBrief(scope!, payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.tasks.all });
    },
  });
}

export function useCreateTask(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTaskPayload) => taskService.createTask(scope!, payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.tasks.all });
    },
  });
}

export function useTransitionTaskStatus(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: {
      taskId: string;
      targetStatus: MediaTaskStatus;
      expectedLockVersion: number;
    }) =>
      taskService.transitionStatus(
        scope!,
        params.taskId,
        params.targetStatus,
        params.expectedLockVersion
      ),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.tasks.all });
    },
  });
}

export function useReassignTask(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: {
      taskId: string;
      assigneeType?: TaskAssigneeType;
      assigneeId?: string;
      expectedLockVersion: number;
    }) =>
      taskService.reassignTask(scope!, params.taskId, {
        assigneeType: params.assigneeType,
        assigneeId: params.assigneeId,
        expectedLockVersion: params.expectedLockVersion,
      }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.tasks.all });
    },
  });
}

export function useRetryTask(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (taskId: string) => taskService.retryTask(scope!, taskId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.tasks.all });
    },
  });
}

export function useAddTaskDependency(scope: BrandScope | null) {
  return useMutation({
    mutationFn: (params: { taskId: string; dependsOnTaskId: string }) =>
      taskService.addDependency(scope!, params.taskId, params.dependsOnTaskId),
  });
}

export function useAddTaskComment(scope: BrandScope | null) {
  return useMutation({
    mutationFn: (params: { taskId: string; body: string }) =>
      taskService.addComment(scope!, params.taskId, params.body),
  });
}

export function useAddTaskAttachment(scope: BrandScope | null) {
  return useMutation({
    mutationFn: (params: { taskId: string; assetId: string; assetVersionNo: number }) =>
      taskService.addAttachment(scope!, params.taskId, params.assetId, params.assetVersionNo),
  });
}
