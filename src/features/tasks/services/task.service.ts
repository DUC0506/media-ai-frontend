import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { apiClient } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { PageResponse } from '@/types/common.types';
import type {
  BriefDecompositionView,
  CampaignProgressReport,
  CreateTaskPayload,
  MediaTaskAttachment,
  MediaTaskComment,
  MediaTaskStatus,
  MediaTaskView,
  TaskAssigneeType,
  TaskDependencyView,
  TaskListFilters,
} from '../types/task.types';

export const taskService = {
  async decomposeBrief(
    scope: BrandScope,
    payload: { campaignId: string; briefText: string }
  ): Promise<BriefDecompositionView> {
    const res = await apiClient.post<BriefDecompositionView>(
      API_ENDPOINTS.TASKS.DECOMPOSE_BRIEF(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async getCampaignProgress(
    scope: BrandScope,
    campaignId: string
  ): Promise<CampaignProgressReport> {
    const res = await apiClient.get<CampaignProgressReport>(
      API_ENDPOINTS.TASKS.PROGRESS_REPORT(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId
      )
    );
    return res.data;
  },

  async listTasks(
    scope: BrandScope,
    filters: TaskListFilters = {}
  ): Promise<PageResponse<MediaTaskView>> {
    const res = await apiClient.get<PageResponse<MediaTaskView>>(
      API_ENDPOINTS.TASKS.LIST(scope.orgId, scope.workspaceId, scope.brandId),
      {
        params: {
          ...(filters.status ? { status: filters.status } : {}),
          ...(filters.assigneeId?.trim() ? { assigneeId: filters.assigneeId.trim() } : {}),
          page: filters.page ?? 0,
          size: filters.size ?? 20,
        },
      }
    );
    return res.data;
  },

  async createTask(scope: BrandScope, payload: CreateTaskPayload): Promise<MediaTaskView> {
    const res = await apiClient.post<MediaTaskView>(
      API_ENDPOINTS.TASKS.LIST(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async transitionStatus(
    scope: BrandScope,
    taskId: string,
    targetStatus: MediaTaskStatus,
    expectedLockVersion: number
  ): Promise<MediaTaskView> {
    const res = await apiClient.patch<MediaTaskView>(
      API_ENDPOINTS.TASKS.STATUS(scope.orgId, scope.workspaceId, scope.brandId, taskId),
      { targetStatus, expectedLockVersion }
    );
    return res.data;
  },

  async reassignTask(
    scope: BrandScope,
    taskId: string,
    payload: { assigneeType?: TaskAssigneeType; assigneeId?: string; expectedLockVersion: number }
  ): Promise<MediaTaskView> {
    const res = await apiClient.patch<MediaTaskView>(
      API_ENDPOINTS.TASKS.ASSIGNEE(scope.orgId, scope.workspaceId, scope.brandId, taskId),
      payload
    );
    return res.data;
  },

  async retryTask(scope: BrandScope, taskId: string): Promise<MediaTaskView> {
    const res = await apiClient.post<MediaTaskView>(
      API_ENDPOINTS.TASKS.RETRY(scope.orgId, scope.workspaceId, scope.brandId, taskId)
    );
    return res.data;
  },

  async addDependency(
    scope: BrandScope,
    taskId: string,
    dependsOnTaskId: string
  ): Promise<TaskDependencyView> {
    const res = await apiClient.post<TaskDependencyView>(
      API_ENDPOINTS.TASKS.DEPENDENCIES(scope.orgId, scope.workspaceId, scope.brandId, taskId),
      { dependsOnTaskId }
    );
    return res.data;
  },

  async addComment(
    scope: BrandScope,
    taskId: string,
    body: string
  ): Promise<MediaTaskComment> {
    const res = await apiClient.post<MediaTaskComment>(
      API_ENDPOINTS.TASKS.COMMENTS(scope.orgId, scope.workspaceId, scope.brandId, taskId),
      { body }
    );
    return res.data;
  },

  async addAttachment(
    scope: BrandScope,
    taskId: string,
    assetId: string,
    assetVersionNo: number
  ): Promise<MediaTaskAttachment> {
    const res = await apiClient.post<MediaTaskAttachment>(
      API_ENDPOINTS.TASKS.ATTACHMENTS(scope.orgId, scope.workspaceId, scope.brandId, taskId),
      { assetId, assetVersionNo }
    );
    return res.data;
  },
};
