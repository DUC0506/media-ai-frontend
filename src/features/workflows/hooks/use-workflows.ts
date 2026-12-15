'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { workflowService } from '../services/workflow.service';
import type {
  ChatPlatform,
  CreateWorkflowDefinitionPayload,
  UpsertChatChannelPayload,
} from '../types/workflow.types';

const TERMINAL_RUN_STATUSES = new Set(['COMPLETED', 'FAILED', 'CANCELLED']);

export function useWorkflowDefinitions(scope: BrandScope | null) {
  return useQuery({
    queryKey: ['workflows', 'definitions', scope?.orgId, scope?.workspaceId, scope?.brandId],
    queryFn: () => workflowService.listDefinitions(scope!),
    enabled: Boolean(scope?.orgId && scope?.workspaceId && scope?.brandId),
  });
}

export function useWorkflowRuns(scope: BrandScope | null, definitionId?: string) {
  return useQuery({
    queryKey: [
      'workflows',
      'runs',
      scope?.orgId,
      scope?.workspaceId,
      scope?.brandId,
      definitionId ?? 'all',
    ],
    queryFn: () => workflowService.listRuns(scope!, { definitionId }),
    enabled: Boolean(scope?.orgId && scope?.workspaceId && scope?.brandId),
  });
}

export function useWorkflowRunDetail(scope: BrandScope | null, runId: string | null) {
  return useQuery({
    queryKey: [
      'workflows',
      'run-detail',
      scope?.orgId,
      scope?.workspaceId,
      scope?.brandId,
      runId,
    ],
    queryFn: () => workflowService.getRunDetail(scope!, runId!),
    enabled: Boolean(scope?.orgId && scope?.workspaceId && scope?.brandId && runId),
    refetchInterval: (query) => {
      const status = query.state.data?.run?.status;
      if (!status || !TERMINAL_RUN_STATUSES.has(status)) {
        return 5000;
      }
      return false;
    },
  });
}

export function useCreateWorkflowDefinition(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateWorkflowDefinitionPayload) =>
      workflowService.createDefinition(scope!, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['workflows', 'definitions'] });
    },
  });
}

export function useUpdateWorkflowDefinition(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { defId: string; definitionJson: string; expectedLockVersion: number }) =>
      workflowService.updateDefinition(scope!, params.defId, {
        definitionJson: params.definitionJson,
        expectedLockVersion: params.expectedLockVersion,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['workflows', 'definitions'] });
    },
  });
}

export function useToggleWorkflowActive(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { defId: string; active: boolean }) =>
      workflowService.toggleActive(scope!, params.defId, params.active),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['workflows', 'definitions'] });
    },
  });
}

export function useStartWorkflowRun(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { defId: string; campaignId?: string }) =>
      workflowService.startRun(scope!, params.defId, params.campaignId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['workflows', 'runs'] });
    },
  });
}

export function usePauseWorkflowRun(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (runId: string) => workflowService.pauseRun(scope!, runId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['workflows', 'runs'] });
      void qc.invalidateQueries({ queryKey: ['workflows', 'run-detail'] });
    },
  });
}

export function useResumeWorkflowRun(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (runId: string) => workflowService.resumeRun(scope!, runId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['workflows', 'runs'] });
      void qc.invalidateQueries({ queryKey: ['workflows', 'run-detail'] });
    },
  });
}

export function useCancelWorkflowRun(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (runId: string) => workflowService.cancelRun(scope!, runId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['workflows', 'runs'] });
      void qc.invalidateQueries({ queryKey: ['workflows', 'run-detail'] });
    },
  });
}

export function useUpsertChatChannel(orgId: string | null) {
  return useMutation({
    mutationFn: (payload: UpsertChatChannelPayload) =>
      workflowService.upsertChatChannel(orgId!, payload),
  });
}

export function useIssueChatLinkToken(orgId: string | null) {
  return useMutation({
    mutationFn: (params: { workspaceId?: string | null; platform: ChatPlatform }) =>
      workflowService.issueLinkToken(orgId!, params),
  });
}

export function useUnlinkChatIdentity(orgId: string | null) {
  return useMutation({
    mutationFn: (linkId: string) => workflowService.unlinkChatIdentity(orgId!, linkId),
  });
}

export function useReconcileDelivery(orgId: string | null) {
  return useMutation({
    mutationFn: (params: { deliveryId: string; confirmedSent: boolean; externalMessageId?: string }) =>
      workflowService.reconcileDelivery(orgId!, params.deliveryId, {
        confirmedSent: params.confirmedSent,
        externalMessageId: params.externalMessageId,
      }),
  });
}
