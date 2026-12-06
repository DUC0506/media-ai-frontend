export type WorkflowTriggerType = 'MANUAL' | 'SCHEDULED' | 'COMMERCE_EVENT' | 'SEASONAL';

export type ChatPlatform = 'ZALO_OA' | 'TELEGRAM' | 'SLACK' | 'TEAMS';

export interface WorkflowDefinitionView {
  id: string;
  name: string;
  triggerType: WorkflowTriggerType | string;
  activeVersionId: string;
  activeVersionNo: number;
  definitionHash: string;
  lockVersion: number;
  active: boolean;
}

export interface WorkflowRunView {
  id: string;
  workflowDefinitionId: string;
  workflowDefinitionVersionId: string;
  status: string;
  definitionHash: string;
  transitionCount: number;
  cancelledWithPendingReconciliation: boolean;
  startedAt: string | null;
  completedAt: string | null;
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
