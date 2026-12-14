'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { queryKeys } from '@/lib/api/query-keys';
import { approvalService } from '../services/approval.service';
import type {
  AssetIntendedUsage,
  CreateNextRevisionPayload,
  CreateWorkflowTemplatePayload,
  FeedbackEventType,
  MarkReadyPayload,
  RecordClearancePayload,
  RecordFeedbackPayload,
  RequestChangesPayload,
  StartQcRunPayload,
  StepDecisionPayload,
} from '../types/approval.types';

export function useApprovalWorkflows(scope: BrandScope | null) {
  return useQuery({
    queryKey: queryKeys.approvals.workflows(scope?.brandId ?? 'none'),
    queryFn: () => approvalService.listWorkflowTemplates(scope!),
    enabled: Boolean(scope),
  });
}

export function useCreateApprovalWorkflow(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateWorkflowTemplatePayload) =>
      approvalService.createWorkflowTemplate(scope!, payload),
    onSuccess: async () => {
      if (scope) {
        await qc.invalidateQueries({ queryKey: queryKeys.approvals.workflows(scope.brandId) });
      }
    },
  });
}

export function useDeleteApprovalWorkflow(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (templateId: string) => approvalService.deleteWorkflowTemplate(scope!, templateId),
    onSuccess: async () => {
      if (scope) {
        await qc.invalidateQueries({ queryKey: queryKeys.approvals.workflows(scope.brandId) });
      }
    },
  });
}

export function useApprovalHistory(scope: BrandScope | null, itemId: string | null) {
  return useQuery({
    queryKey: queryKeys.approvals.history(scope?.brandId ?? 'none', itemId ?? 'none'),
    queryFn: () => approvalService.getApprovalHistory(scope!, itemId!),
    enabled: Boolean(scope && itemId),
    refetchOnWindowFocus: true,
    refetchInterval: (query) => {
      const instances = query.state.data?.approvalInstances ?? [];
      const hasPending = instances.some(
        (entry) => entry.instance.status === 'IN_PROGRESS' || entry.instance.status === 'PENDING'
      );
      return hasPending ? 4000 : false;
    },
  });
}

export function useSubmitForApproval(
  scope: BrandScope | null,
  options?: { silentError?: boolean }
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { itemId: string; revisionNo: number }) =>
      approvalService.submitForApproval(scope!, params.itemId, params.revisionNo),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.approvals.all });
    },
    ...(options?.silentError ? { onError: () => {} } : {}),
  });
}

export function useApproveStep(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { stepId: string; payload: StepDecisionPayload }) =>
      approvalService.approveStep(scope!, params.stepId, params.payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.approvals.all });
    },
  });
}

export function useRejectStep(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { stepId: string; payload: StepDecisionPayload }) =>
      approvalService.rejectStep(scope!, params.stepId, params.payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.approvals.all });
    },
  });
}

export function useMarkReadyToPublish(
  scope: BrandScope | null,
  options?: { silentError?: boolean }
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { itemId: string; payload: MarkReadyPayload }) =>
      approvalService.markReadyToPublish(scope!, params.itemId, params.payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.approvals.all });
    },
    ...(options?.silentError ? { onError: () => {} } : {}),
  });
}

export function useRequestRevisionChanges(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { itemId: string; revNo: number; payload: RequestChangesPayload }) =>
      approvalService.requestChanges(scope!, params.itemId, params.revNo, params.payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.approvals.all });
    },
  });
}

export function useCreateNextRevision(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { itemId: string; payload: CreateNextRevisionPayload }) =>
      approvalService.createNextRevision(scope!, params.itemId, params.payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.studio.all });
    },
  });
}

export function useCompareRevisions(
  scope: BrandScope | null,
  itemId: string | null,
  fromRev: number,
  toRev: number,
  enabled: boolean
) {
  return useQuery({
    queryKey: queryKeys.revisions.compare(scope?.brandId ?? 'none', itemId ?? 'none', fromRev, toRev),
    queryFn: () => approvalService.compareRevisions(scope!, itemId!, fromRev, toRev),
    enabled: Boolean(scope && itemId && enabled && fromRev > 0 && toRev > 0),
  });
}

export function useReopenItem(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { itemId: string; reason?: string }) =>
      approvalService.reopenItem(scope!, params.itemId, params.reason),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.approvals.all });
    },
  });
}

export function useChannelSpecs(orgId: string | null) {
  return useQuery({
    queryKey: queryKeys.qc.channelSpecs(orgId ?? 'none'),
    queryFn: () => approvalService.listChannelSpecs(orgId!),
    enabled: Boolean(orgId),
  });
}

export function useCreateChannelSpec(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      channel: string;
      formatType: string;
      specJson: Record<string, unknown>;
    }) => approvalService.createChannelSpec(orgId!, payload),
    onSuccess: async () => {
      if (orgId) {
        await qc.invalidateQueries({ queryKey: queryKeys.qc.channelSpecs(orgId) });
      }
    },
  });
}

export function useQcRuns(scope: BrandScope | null, itemId: string | null, revNo: number) {
  return useQuery({
    queryKey: queryKeys.qc.runs(scope?.brandId ?? 'none', itemId ?? 'none', revNo),
    queryFn: () => approvalService.listQcRuns(scope!, itemId!, revNo),
    enabled: Boolean(scope && itemId && revNo > 0),
  });
}

export function useQcRunDetail(scope: BrandScope | null, runId: string | null) {
  return useQuery({
    queryKey: queryKeys.qc.runDetail(scope?.brandId ?? 'none', runId ?? 'none'),
    queryFn: () => approvalService.getQcRun(scope!, runId!),
    enabled: Boolean(scope && runId),
  });
}

export function useStartQcRun(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { itemId: string; revNo: number; payload: StartQcRunPayload }) =>
      approvalService.startQcRun(scope!, params.itemId, params.revNo, params.payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.qc.all });
    },
  });
}

export function useRightsClearances(
  scope: BrandScope | null,
  assetId: string | null,
  verNo: number
) {
  return useQuery({
    queryKey: queryKeys.rights.history(scope?.brandId ?? 'none', assetId ?? 'none', verNo),
    queryFn: () => approvalService.listRightsClearances(scope!, assetId!, verNo),
    enabled: Boolean(scope && assetId && verNo > 0),
  });
}

export function useRecordRightsClearance(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { assetId: string; verNo: number; payload: RecordClearancePayload }) =>
      approvalService.recordRightsClearance(scope!, params.assetId, params.verNo, params.payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.rights.all });
    },
  });
}

export function useRevokeRightsClearance(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: {
      assetId: string;
      verNo: number;
      payload: { intendedUsage: AssetIntendedUsage; reason?: string };
    }) => approvalService.revokeRightsClearance(scope!, params.assetId, params.verNo, params.payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.rights.all });
    },
  });
}

export function useFeedbackEvents(
  orgId: string | null,
  filters: { brandId?: string; eventType?: FeedbackEventType | ''; page?: number; size?: number }
) {
  const filtersKey = JSON.stringify(filters);
  return useQuery({
    queryKey: queryKeys.feedback.list(orgId ?? 'none', filtersKey),
    queryFn: () => approvalService.listFeedbackEvents(orgId!, filters),
    enabled: Boolean(orgId),
  });
}

export function useRecordFeedbackEvent(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: RecordFeedbackPayload) =>
      approvalService.recordFeedbackEvent(scope!, payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.feedback.all });
    },
  });
}
