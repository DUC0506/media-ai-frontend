import type { AiCapability } from '@/features/settings/cost-ledger/types/cost-ledger.types';
import type { EntitlementKey, QuotaKey } from '@/features/subscription/types/subscription.types';

export type EntityStatus = 'ACTIVE' | 'ARCHIVED' | 'SUSPENDED';
export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'DELETED';
export type ReconciliationDecision = 'COMMIT_CREDITS' | 'RELEASE_CREDITS';

export interface AdminOrganizationView {
  id: string;
  name: string;
  slug: string;
  segment: string;
  status: EntityStatus | string;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserView {
  id: string;
  email: string;
  fullName: string;
  locale: string;
  timezone: string;
  platformRole: string;
  status: UserStatus | string;
  createdAt: string;
  updatedAt: string;
}

export interface AiProviderProfile {
  id: string;
  providerCode: string;
  modelCode: string;
  capability: AiCapability | string;
  displayName: string;
  priority: number;
  enabled: boolean;
  inputCostPer1kMicroUsd: number;
  outputCostPer1kMicroUsd: number;
  perUnitCostMicroUsd: number;
  creditsPerUnit: number;
  capabilities: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateAiProviderRequest {
  enabled?: boolean;
  priority?: number;
  inputCostPer1kMicroUsd?: number;
  outputCostPer1kMicroUsd?: number;
  perUnitCostMicroUsd?: number;
  creditsPerUnit?: number;
}

export interface JobDeadLetter {
  id: string;
  organizationId: string;
  jobId: string;
  jobType: string;
  finalErrorCode: string | null;
  finalErrorMessage: string | null;
  payload: Record<string, unknown>;
  deadLetteredAt: string;
  requeuedAt: string | null;
  requeuedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpsertQuotaOverrideRequest {
  quotaKey: QuotaKey;
  limitValue: number;
  overageCeiling?: number;
  reason?: string;
}

export interface AdminPlanQuotaLimit {
  id: string;
  planId: string;
  quotaKey: QuotaKey;
  limitValue: number;
  resetPeriod: string;
  enforcementMode: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminPlanCatalogView {
  id: string;
  code: string;
  name: string;
  segment: string;
  monthlyPriceVnd: number;
  defaultOveragePolicy: string;
  tierRank: number;
  quotaLimits: AdminPlanQuotaLimit[];
}

export interface UpdatePlanQuotaRequest {
  quotaKey: QuotaKey;
  limitValue: number;
  resetPeriod?: string;
  enforcementMode?: string;
  reason?: string;
}

export interface ChangeOrgPlanRequest {
  targetPlanCode: string;
}

export interface UpsertEntitlementOverrideRequest {
  entitlementKey: EntitlementKey;
  enabled: boolean;
  config?: Record<string, unknown>;
  reason?: string;
}

export interface AdjustCreditsRequest {
  creditsDelta: number;
  idempotencyKey?: string;
  reason?: string;
}

export interface PendingBrandBrainProposal {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  brandBrainVersionId: string;
  sessionId: string | null;
  status: string;
  targetChannel: string;
  creativeType: string;
  objective: string;
}

export interface ResolveBrandBrainRequest {
  decision: ReconciliationDecision;
  actualCredits?: number;
  notes?: string;
}

export interface ReconcileStudioRequest {
  organizationId: string;
  decision: ReconciliationDecision;
  actualCredits?: number;
  costMicroUsd?: number;
  capability?: AiCapability;
  providerCode?: string;
  modelCode?: string;
  notes?: string;
}

export type VocManualResolutionOutcome =
  | 'CONFIRMED_CHARGED'
  | 'CONFIRMED_NOT_CHARGED'
  | 'PARTIALLY_CHARGED';

export interface ResolveVocUncertainRequest {
  resolutionOutcome: VocManualResolutionOutcome;
  confirmedChargeDelta: number;
  releasedDelta: number;
  evidenceRef: string;
  reason: string;
}

export type MarketCollectionMethod =
  | 'MANUAL_ENTRY'
  | 'FILE_IMPORT'
  | 'SSRF_WEBSITE_SCAN'
  | 'OFFICIAL_API'
  | 'LICENSED_FEED'
  | 'LOCAL_STUB';

export type MarketSourceCategory =
  | 'MANUAL_OBSERVATION'
  | 'PUBLIC_OBSERVED'
  | 'LICENSED_DATA';

export type MarketPolicyApprovalStatus =
  | 'DRAFT'
  | 'APPROVED'
  | 'SUSPENDED'
  | 'REVOKED'
  | 'EXPIRED';

export interface MarketSourcePolicy {
  id: string;
  organizationId: string | null;
  providerCode: string;
  sourceName: string | null;
  collectionMethod: MarketCollectionMethod;
  sourceCategory: MarketSourceCategory;
  allowedDataUsage: string[];
  termsPolicyVersion: string | null;
  approvalStatus: MarketPolicyApprovalStatus;
  automatedCollectionAllowed: boolean;
  mediaStorageAllowed: boolean;
  retentionDays: number;
  lockVersion: number;
  createdAt: string;
  updatedAt: string;
}

export interface UpsertMarketPolicyRequest {
  organizationId?: string;
  providerCode: string;
  sourceName?: string;
  collectionMethod: MarketCollectionMethod;
  sourceCategory: MarketSourceCategory;
  approvalStatus?: MarketPolicyApprovalStatus;
  automatedCollectionAllowed: boolean;
  mediaStorageAllowed: boolean;
  retentionDays: number;
  notes?: string;
}

export interface AdminGovernanceRuleVersion {
  id: string;
  ruleId: string;
  versionNo: number;
  status: string;
  provenance: string;
  severity: string;
  lockVersion: number;
}

export interface AdminGovernanceRuleView {
  rule: {
    id: string;
    ruleKey: string;
    name: string;
    category: string;
    scope: string;
  };
  versions: AdminGovernanceRuleVersion[];
}
