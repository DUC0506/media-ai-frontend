export type ResearchMode = 'QUICK' | 'EXPLORE' | 'STANDARD' | 'DEEP';

export type MarketPlatform = 'DOUYIN' | 'REDNOTE';

export type ResearchCandidateStatus = 'DISCOVERED' | 'SELECTED' | 'REJECTED' | 'SAVED' | 'COLLECTED';

export type InsightLifecycleStatus = 'DISCOVERED' | 'ADAPTED' | 'VALIDATED' | 'REJECTED' | 'INCONCLUSIVE';

export type HandoffContentFormat = 'TEXT_POST' | 'SINGLE_IMAGE' | 'CAROUSEL';

export type PlaybookProvenanceTier = 'SOURCE_INSPIRATION' | 'UNVALIDATED_HYPOTHESIS' | 'VALIDATED_LEARNING';

export interface MarketResearchQuery {
  id: string;
  platform: MarketPlatform;
  originalVietnameseObjective: string;
  chineseQuery: string;
  vietnameseExplanation: string | null;
  aiGenerated: boolean;
  userApproved: boolean;
  status: string;
}

export interface MarketResearchCandidate {
  id: string;
  platform: MarketPlatform;
  providerCode: string;
  externalContentId: string;
  canonicalUrl: string | null;
  title: string | null;
  contentExcerpt: string | null;
  authorHandle: string | null;
  metrics: Record<string, unknown>;
  relevanceScore: number;
  relevanceExplanation: string | null;
  status: ResearchCandidateStatus;
  evidenceId: string | null;
}

export interface ProviderBudgetSummary {
  periodKey: string;
  currency: string;
  globalCapMicroUsd: number;
  globalReservedMicroUsd: number;
  globalSpentMicroUsd: number;
  globalAvailableMicroUsd: number;
  globalAlertThresholdReached: boolean;
  orgCapMicroUsd: number;
  orgAvailableMicroUsd: number;
}

export interface DeepResearchEstimate {
  researchSessionId: string;
  providerCode: string;
  estimateVersion: number;
  selectionHash: string;
  candidateIds: string[];
  plannedEndpoints: string[];
  cachedItemCount: number;
  billableCallCount: number;
  estimatedProviderMicroUsd: number;
  estimatedAiMicroUsd: number;
  globalAvailableMicroUsd: number;
  orgAvailableMicroUsd: number;
  withinBudget: boolean;
}

export interface GroundedInsightView {
  insight: ResearchInsight;
  lifecycleStatus: InsightLifecycleStatus;
  observedFact: string;
  aiInterpretation: string;
  marketingHypothesis: string;
  limitations: string;
  confidenceRubric: Record<string, unknown>;
}

export interface ResearchAdaptation {
  id: string;
  insightId: string;
  sourceMarket: string;
  targetMarket: string;
  targetAudience: string | null;
  culturalDifferences: string | null;
  adaptedProposition: string;
  proposedChannel: string | null;
  proposedCreativeMechanism: string | null;
  validationStatus: InsightLifecycleStatus;
  linkedExperimentId: string | null;
  userEdited: boolean;
}

export interface ResearchContentAngle {
  id: string;
  insightId: string;
  title: string;
  angleType: string;
  coreMessage: string;
  hook: string | null;
  status: string;
}

export interface ResearchContentHandoff {
  id: string;
  angleId: string;
  conceptTitle: string;
  contentFormat: HandoffContentFormat;
  headline: string | null;
  caption: string | null;
  status: 'DRAFT';
  videoIdeaReference: Record<string, unknown> | null;
}

export interface MarketingPlaybook {
  id: string;
  sourceMarket: string;
  targetMarket: string;
  platform: string | null;
  category: string;
  title: string;
  patternSummary: string;
  provenanceTier: PlaybookProvenanceTier;
  sourceExperimentId: string | null;
}

export type CampaignResearchSessionStatus =
  | 'DRAFT'
  | 'PLANNED'
  | 'COLLECTING'
  | 'READY_FOR_REVIEW'
  | 'PARTIALLY_COMPLETED'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED';

export type ResearchSourceCategory =
  | 'CUSTOMER_VOICE'
  | 'MARKET_INTELLIGENCE'
  | 'PERFORMANCE_INTELLIGENCE'
  | 'MANUAL_REFERENCE';

export type ResearchAccessMode =
  | 'INTERNAL_FIRST_PARTY'
  | 'USER_PROVIDED'
  | 'MANUAL_RESEARCH'
  | 'OFFICIAL_API'
  | 'PUBLIC_WEB_REFERENCE'
  | 'LICENSED_PROVIDER';

export type ResearchEvidenceType =
  | 'CUSTOMER_FEEDBACK'
  | 'CUSTOMER_INSIGHT'
  | 'SEARCH_TREND'
  | 'MARKET_OBSERVATION'
  | 'COMPETITOR_AD'
  | 'PERFORMANCE_SIGNAL'
  | 'MANUAL_URL_REFERENCE'
  | 'MANUAL_NOTE';

export type ReliabilityStatus =
  | 'VERIFIED_INTERNAL'
  | 'OBSERVED_PATTERN'
  | 'USER_PROVIDED_UNVERIFIED'
  | 'STALE'
  | 'LOW_CONFIDENCE';

export type InsightOrigin = 'OBSERVED_FACT' | 'AI_INFERENCE' | 'CREATIVE_HYPOTHESIS';

export type ResearchSelectionItemType = 'EVIDENCE' | 'INSIGHT';
export type ResearchSelectionStatus = 'SELECTED' | 'EXCLUDED' | 'PINNED';

export interface ResearchSourceDescriptor {
  sourceCode: string;
  category: ResearchSourceCategory;
  displayName: string;
  accessMode: ResearchAccessMode;
  available: boolean;
  permitted: boolean;
  unavailableReason: string | null;
  freshnessPolicyNote: string | null;
  usageRestrictionNote: string | null;
}

export interface CampaignResearchSession {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  campaignId: string;
  mode: ResearchMode;
  status: CampaignResearchSessionStatus;
  activePlanVersion: number;
  sourceStatus: Record<string, { status?: string; reason?: string; collectedCount?: number }>;
  collectionJobId: string | null;
  synthesisJobId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignResearchPlan {
  id: string;
  researchSessionId: string;
  planVersion: number;
  campaignBriefId: string;
  campaignBriefVersion: number;
  objective: string;
  market: string;
  language: string;
  channels: string[];
  researchQuestions: string[];
  requestedSourceCategories: ResearchSourceCategory[];
  createdAt: string;
}

export interface ResearchEvidence {
  id: string;
  researchSessionId: string;
  sourceCategory: ResearchSourceCategory;
  providerCode: string;
  accessMode: ResearchAccessMode;
  sourceReference: string | null;
  sourceUrl: string | null;
  sourceTitle: string | null;
  evidenceType: ResearchEvidenceType;
  contentSummary: string;
  rawMetadata: Record<string, unknown>;
  observedAt: string | null;
  collectedAt: string;
  validUntil: string | null;
  market: string | null;
  language: string | null;
  reliabilityStatus: ReliabilityStatus;
  confidenceScore: number | null;
  untrustedData: boolean;
}

export interface ResearchInsight {
  id: string;
  researchSessionId: string;
  insightType: string;
  origin: InsightOrigin;
  title: string;
  description: string;
  businessRelevance: string | null;
  creativeRelevance: string | null;
  confidenceLevel: number | null;
  evidenceIds: string[];
  generatedBy: string;
  createdAt: string;
}

export interface CampaignResearchSelection {
  id: string;
  researchSessionId: string;
  itemType: ResearchSelectionItemType;
  itemId: string;
  selectionStatus: ResearchSelectionStatus;
  selectionReason: string | null;
  selectedBy: string;
  selectedAt: string;
}

export interface ResearchWorkspaceView {
  session: CampaignResearchSession | null;
  activePlan: CampaignResearchPlan | null;
  availableSources: ResearchSourceDescriptor[];
  evidenceCount: number;
  insightCount: number;
  selections: CampaignResearchSelection[];
}

export interface CreativeContextPreview {
  nextContextVersion: number;
  campaignBriefId: string;
  campaignBriefVersion: number;
  brandBrainVersionId: string;
  activeGovernanceRuleCount: number;
  memoryItemIds: string[];
  selectedEvidence: ResearchEvidence[];
  selectedInsights: ResearchInsight[];
  excludedItemIds: string[];
  warnings: string[];
  contextPayload: Record<string, unknown>;
  contextHash: string;
}

export interface CampaignCreativeContextSnapshot {
  id: string;
  campaignId: string;
  researchSessionId: string;
  contextVersion: number;
  campaignBriefId: string;
  campaignBriefVersion: number;
  brandBrainVersionId: string;
  activeGovernanceRuleCount: number;
  selectedEvidenceIds: string[];
  selectedInsightIds: string[];
  excludedItemIds: string[];
  warnings: string[];
  contextHash: string;
  createdAt: string;
}
