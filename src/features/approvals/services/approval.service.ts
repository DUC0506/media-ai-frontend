import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import type { CreativeItem, CreativeRevision } from '@/features/campaigns/types/campaign.types';
import { apiClient, generateRequestId } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { PageResponse } from '@/types/common.types';
import type {
  ApprovalHistoryView,
  ApprovalInstanceDetail,
  ApprovalWorkflowTemplate,
  AssetIntendedUsage,
  AssetRightsClearance,
  ChannelSpecification,
  CreateNextRevisionPayload,
  CreateWorkflowTemplatePayload,
  CreativeQcRun,
  CreativeRevisionRequest,
  FeedbackEvent,
  FeedbackEventType,
  MarkReadyPayload,
  QcRunDetailView,
  RecordClearancePayload,
  RecordFeedbackPayload,
  RequestChangesPayload,
  RevisionDiff,
  StartQcRunPayload,
  StepDecisionPayload,
} from '../types/approval.types';

export const approvalService = {
  async listWorkflowTemplates(scope: BrandScope): Promise<ApprovalWorkflowTemplate[]> {
    const res = await apiClient.get<ApprovalWorkflowTemplate[]>(
      API_ENDPOINTS.APPROVALS.WORKFLOWS(scope.orgId, scope.workspaceId, scope.brandId)
    );
    return res.data;
  },

  async createWorkflowTemplate(
    scope: BrandScope,
    payload: CreateWorkflowTemplatePayload
  ): Promise<ApprovalWorkflowTemplate> {
    const res = await apiClient.post<ApprovalWorkflowTemplate>(
      API_ENDPOINTS.APPROVALS.WORKFLOWS(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async deleteWorkflowTemplate(scope: BrandScope, templateId: string): Promise<void> {
    await apiClient.delete(
      API_ENDPOINTS.APPROVALS.DELETE_WORKFLOW(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        templateId
      )
    );
  },

  async submitForApproval(
    scope: BrandScope,
    itemId: string,
    revisionNo: number
  ): Promise<ApprovalInstanceDetail> {
    const res = await apiClient.post<ApprovalInstanceDetail>(
      API_ENDPOINTS.APPROVALS.SUBMIT(scope.orgId, scope.workspaceId, scope.brandId, itemId),
      { revisionNo }
    );
    return res.data;
  },

  async approveStep(
    scope: BrandScope,
    stepId: string,
    payload: StepDecisionPayload
  ): Promise<ApprovalInstanceDetail> {
    const res = await apiClient.post<ApprovalInstanceDetail>(
      API_ENDPOINTS.APPROVALS.APPROVE_STEP(scope.orgId, scope.workspaceId, scope.brandId, stepId),
      payload
    );
    return res.data;
  },

  async rejectStep(
    scope: BrandScope,
    stepId: string,
    payload: StepDecisionPayload
  ): Promise<ApprovalInstanceDetail> {
    const res = await apiClient.post<ApprovalInstanceDetail>(
      API_ENDPOINTS.APPROVALS.REJECT_STEP(scope.orgId, scope.workspaceId, scope.brandId, stepId),
      payload
    );
    return res.data;
  },

  async markReadyToPublish(
    scope: BrandScope,
    itemId: string,
    payload: MarkReadyPayload
  ): Promise<CreativeItem> {
    const res = await apiClient.post<CreativeItem>(
      API_ENDPOINTS.APPROVALS.MARK_READY(scope.orgId, scope.workspaceId, scope.brandId, itemId),
      payload
    );
    return res.data;
  },

  async getApprovalHistory(scope: BrandScope, itemId: string): Promise<ApprovalHistoryView> {
    const res = await apiClient.get<ApprovalHistoryView>(
      API_ENDPOINTS.REVISIONS.APPROVAL_HISTORY(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        itemId
      )
    );
    return res.data;
  },

  async requestChanges(
    scope: BrandScope,
    itemId: string,
    revNo: number,
    payload: RequestChangesPayload
  ): Promise<CreativeRevisionRequest> {
    const res = await apiClient.post<CreativeRevisionRequest>(
      API_ENDPOINTS.REVISIONS.REQUEST_CHANGES(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        itemId,
        revNo
      ),
      payload
    );
    return res.data;
  },

  async createNextRevision(
    scope: BrandScope,
    itemId: string,
    payload: CreateNextRevisionPayload
  ): Promise<CreativeRevision> {
    const res = await apiClient.post<CreativeRevision>(
      API_ENDPOINTS.REVISIONS.CREATE_NEXT(scope.orgId, scope.workspaceId, scope.brandId, itemId),
      payload
    );
    return res.data;
  },

  async compareRevisions(
    scope: BrandScope,
    itemId: string,
    fromRev: number,
    toRev: number
  ): Promise<RevisionDiff> {
    const res = await apiClient.get<RevisionDiff>(
      API_ENDPOINTS.REVISIONS.COMPARE(scope.orgId, scope.workspaceId, scope.brandId, itemId),
      { params: { fromRev, toRev } }
    );
    return res.data;
  },

  async reopenItem(scope: BrandScope, itemId: string, reason?: string): Promise<CreativeItem> {
    const res = await apiClient.post<CreativeItem>(
      API_ENDPOINTS.REVISIONS.REOPEN(scope.orgId, scope.workspaceId, scope.brandId, itemId),
      reason ? { reason } : {}
    );
    return res.data;
  },

  async listChannelSpecs(orgId: string): Promise<ChannelSpecification[]> {
    const res = await apiClient.get<ChannelSpecification[]>(API_ENDPOINTS.QC.CHANNEL_SPECS(orgId));
    return res.data;
  },

  async createChannelSpec(
    orgId: string,
    payload: { channel: string; formatType: string; specJson: Record<string, unknown> }
  ): Promise<ChannelSpecification> {
    const res = await apiClient.post<ChannelSpecification>(
      API_ENDPOINTS.QC.CHANNEL_SPECS(orgId),
      payload
    );
    return res.data;
  },

  async listQcRuns(
    scope: BrandScope,
    itemId: string,
    revNo: number
  ): Promise<CreativeQcRun[]> {
    const res = await apiClient.get<CreativeQcRun[]>(
      API_ENDPOINTS.QC.RUNS_FOR_REVISION(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        itemId,
        revNo
      )
    );
    return res.data;
  },

  async getQcRun(scope: BrandScope, runId: string): Promise<QcRunDetailView> {
    const res = await apiClient.get<QcRunDetailView>(
      API_ENDPOINTS.QC.RUN_DETAIL(scope.orgId, scope.workspaceId, scope.brandId, runId)
    );
    return res.data;
  },

  async startQcRun(
    scope: BrandScope,
    itemId: string,
    revNo: number,
    payload: StartQcRunPayload
  ): Promise<QcRunDetailView> {
    const res = await apiClient.post<QcRunDetailView>(
      API_ENDPOINTS.QC.RUNS_FOR_REVISION(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        itemId,
        revNo
      ),
      {
        ...payload,
        idempotencyKey: payload.idempotencyKey ?? generateRequestId(),
      }
    );
    return res.data;
  },

  async listRightsClearances(
    scope: BrandScope,
    assetId: string,
    verNo: number
  ): Promise<AssetRightsClearance[]> {
    const res = await apiClient.get<AssetRightsClearance[]>(
      API_ENDPOINTS.RIGHTS.CLEARANCES(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        assetId,
        verNo
      )
    );
    return res.data;
  },

  async recordRightsClearance(
    scope: BrandScope,
    assetId: string,
    verNo: number,
    payload: RecordClearancePayload
  ): Promise<AssetRightsClearance> {
    const res = await apiClient.post<AssetRightsClearance>(
      API_ENDPOINTS.RIGHTS.CLEARANCES(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        assetId,
        verNo
      ),
      payload
    );
    return res.data;
  },

  async revokeRightsClearance(
    scope: BrandScope,
    assetId: string,
    verNo: number,
    payload: { intendedUsage: AssetIntendedUsage; reason?: string }
  ): Promise<AssetRightsClearance> {
    const res = await apiClient.post<AssetRightsClearance>(
      API_ENDPOINTS.RIGHTS.REVOKE(scope.orgId, scope.workspaceId, scope.brandId, assetId, verNo),
      payload
    );
    return res.data;
  },

  async recordFeedbackEvent(
    scope: BrandScope,
    payload: RecordFeedbackPayload
  ): Promise<FeedbackEvent> {
    const res = await apiClient.post<FeedbackEvent>(
      API_ENDPOINTS.FEEDBACK.RECORD(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async listFeedbackEvents(
    orgId: string,
    filters: { brandId?: string; eventType?: FeedbackEventType | ''; page?: number; size?: number }
  ): Promise<PageResponse<FeedbackEvent>> {
    const res = await apiClient.get<PageResponse<FeedbackEvent>>(
      API_ENDPOINTS.FEEDBACK.LIST(orgId),
      {
        params: {
          ...(filters.brandId ? { brandId: filters.brandId } : {}),
          ...(filters.eventType ? { eventType: filters.eventType } : {}),
          page: filters.page ?? 0,
          size: filters.size ?? 20,
        },
      }
    );
    return res.data;
  },
};
