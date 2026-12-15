import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { apiClient, withIdempotencyKey } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type {
  ChannelView,
  ChatPlatform,
  CreateWorkflowDefinitionPayload,
  IssuedLinkTokenView,
  PagedWorkflowDefinitionsView,
  PagedWorkflowRunsView,
  UpsertChatChannelPayload,
  WorkflowDefinitionView,
  WorkflowRunDetailView,
  WorkflowRunView,
} from '../types/workflow.types';

export const workflowService = {
  async listDefinitions(
    scope: BrandScope,
    params: { page?: number; size?: number } = {}
  ): Promise<PagedWorkflowDefinitionsView> {
    const res = await apiClient.get<PagedWorkflowDefinitionsView>(
      API_ENDPOINTS.WORKFLOWS.DEFINITIONS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page: params.page ?? 0, size: params.size ?? 50 } }
    );
    return res.data;
  },

  async getDefinition(scope: BrandScope, defId: string): Promise<WorkflowDefinitionView> {
    const res = await apiClient.get<WorkflowDefinitionView>(
      API_ENDPOINTS.WORKFLOWS.DEFINITION_BY_ID(scope.orgId, scope.workspaceId, scope.brandId, defId)
    );
    return res.data;
  },

  async createDefinition(
    scope: BrandScope,
    payload: CreateWorkflowDefinitionPayload
  ): Promise<WorkflowDefinitionView> {
    const res = await apiClient.post<WorkflowDefinitionView>(
      API_ENDPOINTS.WORKFLOWS.DEFINITIONS(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async updateDefinition(
    scope: BrandScope,
    defId: string,
    payload: { definitionJson: string; expectedLockVersion: number }
  ): Promise<WorkflowDefinitionView> {
    const res = await apiClient.put<WorkflowDefinitionView>(
      API_ENDPOINTS.WORKFLOWS.DEFINITION_BY_ID(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        defId
      ),
      payload
    );
    return res.data;
  },

  async toggleActive(
    scope: BrandScope,
    defId: string,
    active: boolean
  ): Promise<WorkflowDefinitionView> {
    const res = await apiClient.patch<WorkflowDefinitionView>(
      API_ENDPOINTS.WORKFLOWS.TOGGLE_ACTIVE(scope.orgId, scope.workspaceId, scope.brandId, defId),
      { active }
    );
    return res.data;
  },

  async listRuns(
    scope: BrandScope,
    params: { definitionId?: string; status?: string; page?: number; size?: number } = {}
  ): Promise<PagedWorkflowRunsView> {
    const res = await apiClient.get<PagedWorkflowRunsView>(
      API_ENDPOINTS.WORKFLOWS.LIST_RUNS(scope.orgId, scope.workspaceId, scope.brandId),
      {
        params: {
          definitionId: params.definitionId,
          status: params.status,
          page: params.page ?? 0,
          size: params.size ?? 30,
        },
      }
    );
    return res.data;
  },

  async getRunDetail(scope: BrandScope, runId: string): Promise<WorkflowRunDetailView> {
    const res = await apiClient.get<WorkflowRunDetailView>(
      API_ENDPOINTS.WORKFLOWS.RUN_DETAIL(scope.orgId, scope.workspaceId, scope.brandId, runId)
    );
    return res.data;
  },

  async startRun(
    scope: BrandScope,
    defId: string,
    campaignId?: string
  ): Promise<WorkflowRunView> {
    const res = await apiClient.post<WorkflowRunView>(
      API_ENDPOINTS.WORKFLOWS.START_RUN(scope.orgId, scope.workspaceId, scope.brandId, defId),
      campaignId ? { campaignId } : {},
      withIdempotencyKey()
    );
    return res.data;
  },

  async pauseRun(scope: BrandScope, runId: string): Promise<WorkflowRunView> {
    const res = await apiClient.post<WorkflowRunView>(
      API_ENDPOINTS.WORKFLOWS.RUN_ACTION(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        runId,
        'pause'
      )
    );
    return res.data;
  },

  async resumeRun(scope: BrandScope, runId: string): Promise<WorkflowRunView> {
    const res = await apiClient.post<WorkflowRunView>(
      API_ENDPOINTS.WORKFLOWS.RUN_ACTION(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        runId,
        'resume'
      )
    );
    return res.data;
  },

  async cancelRun(scope: BrandScope, runId: string): Promise<WorkflowRunView> {
    const res = await apiClient.post<WorkflowRunView>(
      API_ENDPOINTS.WORKFLOWS.RUN_ACTION(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        runId,
        'cancel'
      )
    );
    return res.data;
  },

  async upsertChatChannel(
    orgId: string,
    payload: UpsertChatChannelPayload
  ): Promise<ChannelView> {
    const res = await apiClient.post<ChannelView>(API_ENDPOINTS.CHATOPS.CHANNELS(orgId), payload);
    return res.data;
  },

  async issueLinkToken(
    orgId: string,
    payload: { workspaceId?: string | null; platform: ChatPlatform }
  ): Promise<IssuedLinkTokenView> {
    const res = await apiClient.post<IssuedLinkTokenView>(
      API_ENDPOINTS.CHATOPS.LINK_TOKEN(orgId),
      payload
    );
    return res.data;
  },

  async unlinkChatIdentity(orgId: string, linkId: string): Promise<void> {
    await apiClient.post(API_ENDPOINTS.CHATOPS.UNLINK(orgId, linkId));
  },

  async reconcileDelivery(
    orgId: string,
    deliveryId: string,
    payload: { confirmedSent: boolean; externalMessageId?: string }
  ): Promise<string> {
    const res = await apiClient.post<string>(
      API_ENDPOINTS.CHATOPS.RECONCILE_DELIVERY(orgId, deliveryId),
      payload
    );
    return res.data;
  },
};
