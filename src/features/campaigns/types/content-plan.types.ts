export type ContentPlanStatus = 'DRAFT' | 'APPROVED' | 'IN_PRODUCTION' | 'COMPLETED' | 'ARCHIVED';
export type ContentPlanProductionMode = 'BATCH' | 'SCHEDULED_LEAD_TIME';
export type ContentPlanItemStatus =
  | 'PLANNED'
  | 'APPROVED'
  | 'PRODUCING'
  | 'WAITING_APPROVAL'
  | 'PRODUCED'
  | 'SCHEDULED'
  | 'FAILED'
  | 'SKIPPED';

export interface CampaignContentPlanView {
  id: string;
  campaignId: string;
  strategyId: string;
  title: string;
  startDate: string;
  endDate: string;
  timezone: string;
  status: ContentPlanStatus | string;
  productionMode: ContentPlanProductionMode | string;
  leadDays: number;
  recurringWeekly: boolean;
  postsPerWeek: number;
  cycleNumber: number;
  maxUsesPerConcept: number;
  approvedBy: string | null;
  approvedAt: string | null;
  lockVersion: number;
  createdAt: string;
}

export interface ContentPlanItemView {
  id: string;
  contentPlanId: string;
  conceptId: string;
  slotOrder: number;
  channel: string;
  formatType: string;
  includeVisual: boolean;
  visualCount: number;
  aspectRatio: string | null;
  plannedPublishAt: string;
  angleNote: string | null;
  status: ContentPlanItemStatus | string;
  creativeItemId: string | null;
  visualItemId: string | null;
  workflowRunId: string | null;
  lastError: string | null;
}

export interface ConceptUsageView {
  conceptId: string;
  title: string;
  usedCount: number;
  maxRecommendedUses: number;
  exhausted: boolean;
}

export interface ConceptHealthSummaryView {
  totalSelectedConcepts: number;
  freshConceptsCount: number;
  exhaustedConceptsCount: number;
  maxRecommendedUsesPerConcept: number;
  refreshRecommended: boolean;
  recommendationReason: 'HEALTHY' | 'CONCEPTS_LOW_FRESHNESS' | 'ALL_CONCEPTS_EXHAUSTED' | 'NO_SELECTED_CONCEPTS' | string;
  concepts: ConceptUsageView[];
}

export interface ContentPlanDetailView {
  plan: CampaignContentPlanView;
  items: ContentPlanItemView[];
  totalItems: number;
  estimatedCredits: number;
  conceptHealth?: ConceptHealthSummaryView;
}

export interface BrandContentOperationView {
  planId: string;
  campaignId: string;
  campaignName: string;
  title: string;
  status: string;
  productionMode: string;
  recurringWeekly: boolean;
  postsPerWeek: number;
  cycleNumber: number;
  startDate: string;
  endDate: string;
  totalItems: number;
  plannedCount: number;
  producingCount: number;
  waitingApprovalCount: number;
  completedCount: number;
  conceptHealth: ConceptHealthSummaryView;
}

export interface GenerateContentPlanPayload {
  title?: string;
  startDate?: string;
  endDate?: string;
  durationWeeks?: number;
  postsPerWeek?: number;
  channels?: string[];
  formats?: string[];
  includeVisual?: boolean;
  visualCount?: number;
  aspectRatio?: string;
  recurringWeekly?: boolean;
  maxUsesPerConcept?: number;
}

export interface UpsertPlanItemPayload {
  conceptId: string;
  channel: string;
  formatType: string;
  includeVisual?: boolean;
  visualCount?: number;
  aspectRatio?: string;
  plannedPublishAt?: string;
  angleNote?: string;
}

export interface ApproveContentPlanPayload {
  productionMode: ContentPlanProductionMode;
  leadDays?: number;
}
