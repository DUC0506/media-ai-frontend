export type MediaTaskStatus =
  | 'TODO'
  | 'BLOCKED'
  | 'IN_PROGRESS'
  | 'WAITING_APPROVAL'
  | 'DONE'
  | 'FAILED'
  | 'CANCELLED';

export type MediaTaskType =
  | 'BRIEF_ANALYSIS'
  | 'COPYWRITING'
  | 'IMAGE_GEN'
  | 'VIDEO_GEN'
  | 'QC_REVIEW'
  | 'APPROVAL'
  | 'PUBLISHING'
  | 'REPORTING'
  | 'GENERAL';

export type TaskAssigneeType = 'USER' | 'AI_AGENT';

export interface MediaTaskView {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  campaignId: string;
  workflowRunId: string | null;
  decompositionId: string | null;
  title: string;
  description: string | null;
  taskType: MediaTaskType | string;
  status: MediaTaskStatus | string;
  priority: number;
  assigneeType: TaskAssigneeType | string;
  assigneeId: string | null;
  dueAt: string | null;
  retryCount: number;
  maxRetries: number;
  blockedReason: string | null;
  lockVersion: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskDependencyView {
  id: string;
  campaignId: string;
  taskId: string;
  dependsOnTaskId: string;
  createdAt: string;
}

export interface MediaTaskComment {
  id: string;
  organizationId: string;
  taskId: string;
  authorUserId: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export interface MediaTaskAttachment {
  id: string;
  organizationId: string;
  taskId: string;
  assetId: string;
  assetVersionNo: number;
  attachedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface BriefDecompositionView {
  decompositionId: string;
  campaignId: string;
  status: string;
  warnings: string[];
  createdTasks: MediaTaskView[];
}

export interface CampaignProgressReport {
  campaignId: string;
  totalTasks: number;
  todoCount: number;
  blockedCount: number;
  inProgressCount: number;
  waitingApprovalCount: number;
  doneCount: number;
  failedCount: number;
  cancelledCount: number;
}

export interface CreateTaskPayload {
  campaignId: string;
  title: string;
  description?: string;
  taskType?: MediaTaskType;
  priority?: number;
  assigneeType?: TaskAssigneeType;
  assigneeId?: string;
}

export interface TaskListFilters {
  status?: MediaTaskStatus | '';
  assigneeId?: string;
  page?: number;
  size?: number;
}
