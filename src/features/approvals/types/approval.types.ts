import type { CreativeItem } from '@/features/campaigns/types/campaign.types';

export type TenantRole =
  | 'OWNER'
  | 'ADMIN'
  | 'MARKETING_MANAGER'
  | 'CONTENT_CREATOR'
  | 'DESIGNER'
  | 'VIEWER';

export type CustomerSegment = 'SME' | 'MID_MARKET';

export type AssetIntendedUsage =
  | 'ORGANIC_SOCIAL'
  | 'PAID_ADS'
  | 'ECOMMERCE'
  | 'PRINT'
  | 'ALL_COMMERCIAL';

export type AssetRightsStatus =
  | 'PENDING'
  | 'NEEDS_REVIEW'
  | 'CLEARED'
  | 'EXPIRED'
  | 'REVOKED'
  | 'REJECTED';

export type QcExecutionMode = 'DETERMINISTIC_ONLY' | 'HYBRID';

export type QcCheckType =
  | 'BRAND_GOVERNANCE'
  | 'CHANNEL_SPEC'
  | 'PRODUCT_FACT'
  | 'VISUAL_QUALITY'
  | 'SAFE_ZONE'
  | 'ACCESSIBILITY'
  | 'VIETNAMESE_COPY';

export type FeedbackEventType = 'APPROVE' | 'REJECT' | 'REVISION_REQUEST' | 'COMMENT' | 'EDIT';

export interface ApprovalStageDefinition {
  stepOrder: number;
  stageName: string;
  requiredRole: TenantRole;
  mandatory: boolean;
}

export interface ApprovalWorkflowTemplate {
  id: string;
  organizationId: string;
  brandId: string;
  name: string;
  targetSegment: CustomerSegment;
  active: boolean;
  stages: ApprovalStageDefinition[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreativeApprovalInstance {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  creativeItemId: string;
  revisionNo: number;
  workflowTemplateId: string;
  status: string;
  currentStepOrder: number;
  lockVersion: number;
  submittedBy: string;
  submittedAt: string;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreativeApprovalStep {
  id: string;
  organizationId: string;
  approvalInstanceId: string;
  stepOrder: number;
  stageName: string;
  requiredRole: TenantRole | string;
  mandatory: boolean;
  status: string;
  decidedBy: string | null;
  decidedAt: string | null;
  comment: string | null;
  lockVersion: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApprovalInstanceDetail {
  instance: CreativeApprovalInstance;
  steps: CreativeApprovalStep[];
}

export interface CreativeRevisionRequest {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  creativeItemId: string;
  revisionNo: number;
  status: string;
  reason: string;
  requestedChangesJson: Record<string, unknown> | null;
  requestedBy: string;
  addressedByRevisionNo: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApprovalHistoryView {
  creativeItemId: string;
  approvalInstances: ApprovalInstanceDetail[];
  revisionRequests: CreativeRevisionRequest[];
}

export interface FieldDiff {
  before: unknown;
  after: unknown;
}

export interface RevisionDiff {
  creativeItemId: string;
  fromRevisionNo: number;
  toRevisionNo: number;
  toParentRevisionNo: number | null;
  toChangeSummary: string | null;
  textPayloadChanges: Record<string, FieldDiff>;
  assetChanged: boolean;
  fromAssetId: string | null;
  toAssetId: string | null;
  fromAssetVersionNo: number | null;
  toAssetVersionNo: number | null;
  overlayChanged: boolean;
  fromOverlaySpec: Record<string, unknown> | null;
  toOverlaySpec: Record<string, unknown> | null;
}

export interface ChannelSpecification {
  id: string;
  organizationId: string;
  channel: string;
  formatType: string;
  versionNo: number;
  active: boolean;
  specJson: Record<string, unknown>;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreativeQcRun {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  creativeItemId: string;
  revisionNo: number;
  executionMode: QcExecutionMode | string;
  status: string;
  billingMode: string;
  accountingStatus: string;
  reservedCredits: number;
  idempotencyKey: string | null;
  evaluatedRuleVersionIds: string[];
  channelSpecId: string | null;
  summaryJson: Record<string, unknown> | null;
  providerCallCount: number;
  lockVersion: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface CreativeQcFinding {
  id: string;
  organizationId: string;
  qcRunId: string;
  checkType: QcCheckType | string;
  severity: string;
  outcome: string;
  ruleId: string | null;
  ruleVersionId: string | null;
  message: string;
  evidenceJson: Record<string, unknown>;
  confidence: number | null;
  createdAt: string;
}

export interface QcRunDetailView {
  run: CreativeQcRun;
  findings: CreativeQcFinding[];
}

export interface AssetRightsClearance {
  id: string;
  organizationId: string;
  assetId: string;
  assetVersionNo: number;
  intendedUsage: AssetIntendedUsage | string;
  decisionSeq: number;
  current: boolean;
  status: AssetRightsStatus | string;
  permittedChannels: string[];
  validFrom: string | null;
  validUntil: string | null;
  evidenceNotes: string | null;
  decidedBy: string | null;
  decidedAt: string | null;
  supersededAt: string | null;
  lockVersion: number;
  createdAt: string;
  updatedAt: string;
}

export interface FeedbackEvent {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  assetId: string | null;
  assetVersionNo: number | null;
  campaignId: string | null;
  taskId: string | null;
  creativeItemId: string | null;
  creativeRevisionNo: number | null;
  eventType: FeedbackEventType | string;
  actorUserId: string;
  reasonTags: string[];
  reasonText: string | null;
  context: Record<string, unknown> | null;
  occurredAt: string;
  createdAt: string;
}

export interface CreateWorkflowTemplatePayload {
  name: string;
  targetSegment: CustomerSegment;
  stages: ApprovalStageDefinition[];
}

export interface StepDecisionPayload {
  comment?: string | null;
  expectedLockVersion?: number | null;
}

export interface MarkReadyPayload {
  revisionNo: number;
  intendedUsage?: AssetIntendedUsage;
}

export interface RequestChangesPayload {
  reason: string;
  requestedChanges?: Record<string, unknown>;
}

export interface CreateNextRevisionPayload {
  parentRevisionNo?: number | null;
  changeSummary?: string | null;
  textPayload?: Record<string, unknown>;
  assetId?: string | null;
  assetVersionNo?: number | null;
  overlaySpec?: Record<string, unknown>;
}

export interface StartQcRunPayload {
  executionMode: QcExecutionMode;
  checkTypes?: QcCheckType[];
  idempotencyKey?: string;
  imageUrl?: string | null;
}

export interface RecordClearancePayload {
  intendedUsage: AssetIntendedUsage;
  status: AssetRightsStatus;
  permittedChannels?: string[];
  evidenceNotes?: string | null;
}

export interface RecordFeedbackPayload {
  eventType: FeedbackEventType;
  assetId?: string | null;
  assetVersionNo?: number | null;
  campaignId?: string | null;
  taskId?: string | null;
  reasonTags?: string[];
  reasonText?: string | null;
}

export type MarkReadyResult = CreativeItem;
