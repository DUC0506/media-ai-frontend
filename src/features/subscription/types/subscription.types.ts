import type { PageResponse } from '@/types/common.types';

export type QuotaKey =
  | 'MAX_MEMBERS'
  | 'MAX_WORKSPACES'
  | 'MAX_BRANDS'
  | 'MAX_STORAGE_BYTES'
  | 'MAX_FILE_SIZE_BYTES'
  | 'MONTHLY_AI_CREDITS'
  | 'MONTHLY_CONTENT_GENERATIONS'
  | 'MONTHLY_IMAGE_GENERATIONS'
  | 'MONTHLY_VIDEO_SECONDS'
  | 'MONTHLY_VIDEO_CLIPS'
  | 'MAX_ACTIVE_CONNECTIONS'
  | 'MAX_CONCURRENT_JOBS'
  | 'MAX_ACTIVE_WORKFLOWS'
  | string;

export type EntitlementKey =
  | 'RBAC_FULL_ROLES'
  | 'MULTI_LEVEL_APPROVAL'
  | 'VIDEO_STUDIO_ENABLED'
  | 'CUSTOM_WEBHOOK_ENABLED'
  | 'SSO_AND_CUSTOM_INTEGRATIONS'
  | 'DEDICATED_EVAL_SUITES'
  | string;

export interface QuotaMetricStatus {
  quotaKey: QuotaKey;
  limitValue: number;
  usedValue: number;
  reservedValue: number;
  remainingValue: number;
  resetPeriod: string;
  overridden: boolean;
}

export interface EffectiveEntitlement {
  entitlementKey: EntitlementKey;
  enabled: boolean;
  config: Record<string, unknown>;
  overridden: boolean;
}

export interface OrganizationSubscriptionView {
  id: string;
  organizationId: string;
  planCode: string;
  planName: string;
  status: string;
  overagePolicy: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  scheduledPlanCode: string | null;
  scheduledChangeAt: string | null;
  quotas: Record<string, QuotaMetricStatus>;
  entitlements: Record<string, EffectiveEntitlement>;
}

export interface UsageOverview {
  organizationId: string;
  periodKey: string;
  overagePolicy: string;
  metrics: Record<string, QuotaMetricStatus>;
}

export interface CreditTransaction {
  id: string;
  organizationId: string;
  periodKey: string;
  transactionType: string;
  amount: number;
  balanceAfter: number | null;
  reason: string | null;
  createdAt: string;
}

export interface UsageCreditsView {
  usage: UsageOverview;
  transactions: PageResponse<CreditTransaction>;
}

export interface PlanQuotaLimit {
  id: string;
  planId: string;
  quotaKey: QuotaKey;
  limitValue: number;
  resetPeriod: string;
  enforcementMode: string;
}

export interface PlanEntitlement {
  id: string;
  planId: string;
  entitlementKey: EntitlementKey;
  enabled: boolean;
  config: Record<string, unknown>;
}

export interface PlanCatalogView {
  id: string;
  code: string;
  name: string;
  segment: string;
  monthlyPriceVnd: number;
  defaultOveragePolicy: string;
  tierRank: number;
  quotaLimits: PlanQuotaLimit[];
  entitlements: PlanEntitlement[];
}
