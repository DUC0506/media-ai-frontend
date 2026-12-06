'use client';

import { useMutation } from '@tanstack/react-query';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { workflowService } from '../services/workflow.service';
import type {
  ChatPlatform,
  CreateWorkflowDefinitionPayload,
  UpsertChatChannelPayload,
} from '../types/workflow.types';

export function useCreateWorkflowDefinition(scope: BrandScope | null) {
  return useMutation({
    mutationFn: (payload: CreateWorkflowDefinitionPayload) =>
      workflowService.createDefinition(scope!, payload),
  });
}

export function useUpdateWorkflowDefinition(scope: BrandScope | null) {
  return useMutation({
    mutationFn: (params: { defId: string; definitionJson: string; expectedLockVersion: number }) =>
      workflowService.updateDefinition(scope!, params.defId, {
        definitionJson: params.definitionJson,
        expectedLockVersion: params.expectedLockVersion,
      }),
  });
}

export function useStartWorkflowRun(scope: BrandScope | null) {
  return useMutation({
    mutationFn: (params: { defId: string; campaignId?: string }) =>
      workflowService.startRun(scope!, params.defId, params.campaignId),
  });
}

export function usePauseWorkflowRun(scope: BrandScope | null) {
  return useMutation({
    mutationFn: (runId: string) => workflowService.pauseRun(scope!, runId),
  });
}

export function useResumeWorkflowRun(scope: BrandScope | null) {
  return useMutation({
    mutationFn: (runId: string) => workflowService.resumeRun(scope!, runId),
  });
}

export function useCancelWorkflowRun(scope: BrandScope | null) {
  return useMutation({
    mutationFn: (runId: string) => workflowService.cancelRun(scope!, runId),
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
