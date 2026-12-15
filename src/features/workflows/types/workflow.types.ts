export type WorkflowTriggerType = 'MANUAL' | 'SCHEDULED' | 'COMMERCE_EVENT' | 'SEASONAL';

export type WorkflowNodeType =
  | 'ANALYZE_BRIEF'
  | 'PLAN_CAMPAIGN'
  | 'GENERATE_CONTENT'
  | 'GENERATE_VISUAL'
  | 'QUALITY_CHECK'
  | 'HUMAN_APPROVAL'
  | 'ADAPT_CHANNEL'
  | 'PUBLISH'
  | 'GENERATE_REPORT';

export type ChatPlatform = 'ZALO_OA' | 'TELEGRAM' | 'SLACK' | 'TEAMS';

export interface WorkflowConditionAst {
  op:
    | 'EQUALS'
    | 'NOT_EQUALS'
    | 'IN'
    | 'NOT_IN'
    | 'GT'
    | 'GTE'
    | 'LT'
    | 'LTE'
    | 'IS_NULL'
    | 'IS_NOT_NULL'
    | 'AND'
    | 'OR';
  field?: string;
  value?: unknown;
  values?: unknown[];
  conditions?: WorkflowConditionAst[];
}

export interface WorkflowBranch {
  condition: WorkflowConditionAst;
  targetStepKey: string;
}

export interface WorkflowNodeConfig {
  campaignId?: string;
  channel?: string;
  formatType?: string;
  tone?: string;
  topicPrompt?: string;
  aspectRatio?: string;
  prompt?: string;
  executionMode?: 'DETERMINISTIC_ONLY' | 'HYBRID';
  notifyChannels?: string[];
  connectionId?: string;
  delayMinutes?: number;
}

export interface WorkflowNodeSchema {
  nodeType: WorkflowNodeType;
  maxAttempts?: number;
  timeoutSeconds?: number;
  maxLoopIterations?: number;
  nextStepKey?: string;
  defaultNextStepKey?: string;
  branches?: WorkflowBranch[];
  config?: WorkflowNodeConfig;
}

export interface WorkflowGraphJson {
  startStepKey: string;
  nodes: Record<string, WorkflowNodeSchema>;
}

export interface WorkflowDefinitionView {
  id: string;
  name: string;
  triggerType: WorkflowTriggerType | string;
  cronExpression?: string | null;
  timezone?: string | null;
  nextTriggerAt?: string | null;
  activeVersionId: string;
  activeVersionNo: number;
  definitionHash: string;
  definitionJson?: string | null;
  lockVersion: number;
  active: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface WorkflowRunView {
  id: string;
  workflowDefinitionId: string;
  workflowDefinitionVersionId: string;
  triggerSource?: string;
  status: string;
  definitionHash: string;
  transitionCount: number;
  cancelledWithPendingReconciliation: boolean;
  startedAt: string | null;
  completedAt: string | null;
  createdAt?: string | null;
}

export interface WorkflowStepRunView {
  id: string;
  stepKey: string;
  iterationNo: number;
  nodeType: WorkflowNodeType | string;
  status: 'PENDING' | 'RUNNING' | 'WAITING_APPROVAL' | 'SUCCEEDED' | 'FAILED' | 'SKIPPED' | 'CANCELLED' | string;
  attemptCount: number;
  approvalInstanceId: string | null;
  outputJson: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowRunDetailView {
  run: WorkflowRunView;
  definitionSnapshotJson: string;
  contextJson: string;
  steps: WorkflowStepRunView[];
}

export interface PagedWorkflowDefinitionsView {
  items: WorkflowDefinitionView[];
  page: number;
  size: number;
  total: number;
}

export interface PagedWorkflowRunsView {
  items: WorkflowRunView[];
  page: number;
  size: number;
  total: number;
}

export interface ChannelView {
  id: string;
  organizationId: string;
  workspaceId: string | null;
  platform: ChatPlatform | string;
  externalChannelId: string;
  webhookEndpointId: string;
  isActive: boolean;
}

export interface IssuedLinkTokenView {
  tokenId: string;
  rawToken: string;
  expiresAt: string;
}

export interface CreateWorkflowDefinitionPayload {
  name: string;
  triggerType?: WorkflowTriggerType;
  cronExpression?: string;
  timezone?: string;
  definitionJson: string;
}

export interface UpsertChatChannelPayload {
  workspaceId?: string | null;
  platform: ChatPlatform;
  externalChannelId: string;
  zaloOaConfigId?: string;
  integrationConnectionId?: string;
}
