export type MemoryDomain =
  | 'CONFIRMED_PREFERENCE'
  | 'AVOID_LIST'
  | 'TONE_AND_STYLE'
  | 'AUDIENCE_INSIGHT'
  | 'CHANNEL_PATTERN'
  | 'FORMAT_PATTERN'
  | 'CREATIVE_LEARNING';

export type MemoryLifecycleStatus =
  | 'CANDIDATE'
  | 'CONFIRMED'
  | 'EDITED_AND_CONFIRMED'
  | 'REJECTED'
  | 'DEPRECATED'
  | 'DELETED';

export type MemoryConfidenceLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export type MemoryStalenessStatus =
  | 'FRESH'
  | 'STALE_REVIEW_RECOMMENDED'
  | 'RECONFIRMATION_REQUIRED';

export interface ContextScope {
  channel: string;
  campaignType: string;
  contentFormat: string;
  productCategory: string;
  audienceSegment: string;
}

export interface BrandMemoryItem {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  memoryDomain: MemoryDomain;
  topicKey: string;
  title: string;
  memoryText: string;
  lifecycleStatus: MemoryLifecycleStatus;
  confidenceLevel: MemoryConfidenceLevel;
  stalenessStatus: MemoryStalenessStatus;
  conflictStatus?: string | null;
  conflictingMemoryItemId?: string | null;
  contextScope: ContextScope;
  versionNo: number;
  isBrandRuleOverride: boolean;
  legalHold: boolean;
  legalHoldReason?: string | null;
  lastConfirmedAt?: string | null;
  lastUsedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMemoryItemRequest {
  memoryDomain: MemoryDomain;
  topicKey: string;
  title: string;
  memoryText: string;
  confidenceLevel?: MemoryConfidenceLevel;
  contextScope?: Partial<ContextScope>;
}

export interface BrandMemorySettings {
  id?: string;
  memoryEnabled: boolean;
  contextInjectionEnabled: boolean;
  crossBrandSharingAllowed: boolean;
  maxInjectedItems: number;
  maxInjectedTokens: number;
  staleReviewDays: number;
  updatedAt?: string | null;
}

export interface UpdateMemorySettingsRequest {
  memoryEnabled: boolean;
  contextInjectionEnabled: boolean;
  crossBrandSharingAllowed: false;
  maxInjectedItems: number;
  maxInjectedTokens: number;
  staleReviewDays: number;
}

export interface BrandMemoryAuditEvent {
  id: string;
  memoryItemId?: string | null;
  eventType: string;
  actorUserId?: string | null;
  actorType: string;
  piiRedacted: boolean;
  createdAt: string;
}

export interface PreviewContextRequest {
  studioHandler?: string;
  contextScope?: Partial<ContextScope>;
  userInstructions?: string;
}

export interface ContextPreviewResult {
  brandBrainVersionId: string;
  activeGovernanceRuleCount: number;
  assembledSystemPrompt: string;
  assembledUserPrompt: string;
  memoryBlock: string;
  selectedItemIds: string[];
  estimatedMemoryTokens: number;
  truncated: boolean;
  retrievalOutcome: string;
  injectionOutcome: string;
  snapshotPersistenceOutcome: string;
  creditsConsumed: number;
}

export interface MemoryContextSnapshot {
  id: string;
  studioHandler: string;
  targetType: string;
  targetId: string;
  injectedItemCount: number;
  estimatedMemoryTokens: number;
  truncated: boolean;
  memoryRetrievalOutcome: string;
  memoryInjectionOutcome: string;
  zeroPiiVerified: boolean;
  createdAt: string;
}

export interface MemoryLearningSignal {
  id: string;
  sourceType: string;
  sourceRecordId: string;
  signalCategory: 'APPROVAL_EDIT' | 'USER_CONFIRMED' | 'PERFORMANCE';
  polarity: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
  memoryDomain: MemoryDomain;
  topicKey: string;
  normalizedDirective: string;
  reliabilityWeight: number;
  sourceDeleted: boolean;
  createdAt: string;
}

export interface RevisionPatternSummary {
  id: string;
  topicKey: string;
  patternType: string;
  occurrenceCount: number;
  patternSummary: string;
  lastObservedAt: string;
}

export type MemoryRuleSuggestionStatus =
  | 'PROPOSED'
  | 'PROMOTED_PENDING_APPROVAL'
  | 'DISMISSED';

export interface MemoryRuleSuggestion {
  id: string;
  sourceMemoryItemId?: string | null;
  suggestionKey: string;
  suggestedRuleName: string;
  suggestedCategory: string;
  suggestedSeverity: string;
  evidenceSummary: string;
  evidenceCount: number;
  provenance: string;
  autoApplyAllowed: boolean;
  status: MemoryRuleSuggestionStatus;
  promotedRuleId?: string | null;
  promotedRuleVersionId?: string | null;
  dismissedReason?: string | null;
  createdAt: string;
}

export interface PromoteRuleSuggestionResult {
  suggestion: MemoryRuleSuggestion;
  governanceRuleId: string;
  governanceRuleVersionId: string;
  governanceVersionStatus: string;
  governanceProvenance: string;
}

export type SimilarityStatus =
  | 'DISTINCT'
  | 'SIMILAR_WARNING'
  | 'NEAR_DUPLICATE'
  | 'EXACT_DUPLICATE';

export interface CreativeSimilarityCheck {
  id: string;
  targetType: string;
  targetId?: string | null;
  similarityStatus: SimilarityStatus;
  maxSimilarityScore: number;
  candidatesEvaluated: number;
  embeddingModelCode?: string | null;
  createdAt: string;
}

export interface SimilarityCheckResult {
  check: CreativeSimilarityCheck;
  embeddingCacheHit: boolean;
  aiProviderCalled: boolean;
  creditsCharged: number;
}

export interface BrandDiversitySnapshot {
  id: string;
  windowDays: number;
  computabilityStatus: string;
  sampleSize: number;
  overallDiversityScore?: number | null;
  dimensionScores: Record<string, number>;
  computedAt: string;
}

export interface ReusableAssetRecommendation {
  assetId: string;
  title: string;
  assetType: string;
  tags: string[];
  reuseReason: string;
}

export interface MemoryEffectivenessSnapshot {
  id: string;
  windowDays: number;
  cohortSize: number;
  evidenceLabel: string;
  firstPassApprovalRate?: number | null;
  avgHumanEdits?: number | null;
  avgAiRegenerations?: number | null;
  rejectionRate?: number | null;
  memoryUtilizationRate?: number | null;
  positiveFeedbackRate?: number | null;
  computedAt: string;
}

export interface ComputeEffectivenessRequest {
  windowDays?: number;
  totalGenerations: number;
  firstPassApprovedCount: number;
  totalHumanEdits: number;
  totalAiRegenerations: number;
  rejectedCount: number;
  memoryInjectedCount: number;
  totalFeedbackEvents: number;
  positiveFeedbackCount: number;
}

export interface MemoryRetentionPurgeRun {
  id: string;
  triggerReason: string;
  dryRun: boolean;
  batchSize: number;
  currentPhase: string;
  skippedLegalHoldCount: number;
  status: string;
  createdAt: string;
}
