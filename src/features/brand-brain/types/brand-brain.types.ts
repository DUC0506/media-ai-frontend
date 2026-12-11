export type BrandBrainDomainType =
  | 'IDENTITY'
  | 'VISUAL_DNA'
  | 'TONE_OF_VOICE'
  | 'PRODUCT_PROFILES'
  | 'AUDIENCE_HYPOTHESES'
  | 'CONTENT_PILLARS'
  | 'CHANNEL_PRESENCE'
  | 'BRAND_RULES';

export const BRAND_BRAIN_DOMAINS: BrandBrainDomainType[] = [
  'IDENTITY',
  'VISUAL_DNA',
  'TONE_OF_VOICE',
  'PRODUCT_PROFILES',
  'AUDIENCE_HYPOTHESES',
  'CONTENT_PILLARS',
  'CHANNEL_PRESENCE',
  'BRAND_RULES',
];

export type ProvenanceStatus =
  | 'SOURCE_VERIFIED'
  | 'AI_INFERRED'
  | 'USER_CONFIRMED'
  | 'UNKNOWN';

export type OnboardingSessionStatus =
  | 'CREATED'
  | 'ANALYZING'
  | 'PARTIAL_READY'
  | 'DRAFT_READY'
  | 'CONFIRMED'
  | 'FAILED';

export type BrandBrainVersionStatus = 'DRAFT' | 'APPROVED' | 'ARCHIVED' | 'SUPERSEDED';

export type FirstCreativeStatus =
  | 'DRAFT_GENERATING'
  | 'TEXT_READY'
  | 'PREVIEW_GENERATING'
  | 'READY'
  | 'FAILED';

export type ProposalDecision = 'ACCEPT' | 'DISMISS';

export interface BrandScope {
  orgId: string;
  workspaceId: string;
  brandId: string;
}

export interface TtfvMetricsView {
  startedAt: string | null;
  systemAnalysisDurationMs: number | null;
  systemFirstCreativeDurationMs: number | null;
  userTimeToFirstDraftSeconds: number | null;
  userTimeToConfirmedBrainSeconds: number | null;
  userTimeToFirstCreativeSeconds: number | null;
}

export interface OnboardingSessionSummaryView {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  status: OnboardingSessionStatus | string;
  totalSources: number;
  succeededSources: number;
  failedSources: number;
  skippedSources: number;
  totalBytesIngested: number;
  activeJobId: string | null;
  lockVersion: number;
  ttfv: TtfvMetricsView | null;
  createdAt: string;
  updatedAt: string;
}

export interface OnboardingSourceView {
  id: string;
  sessionId: string;
  sourceType: string;
  capabilityTier: string;
  rawLocator: string | null;
  normalizedLocator: string | null;
  detectedDomain: string | null;
  assetId: string | null;
  connectionId: string | null;
  contentType: string | null;
  sizeBytes: number;
  healthStatus: string;
  retryCount: number;
  guidanceNote: string | null;
  errorCode: string | null;
  errorMessage: string | null;
  lastAttemptedAt: string | null;
  createdAt: string;
}

export interface OnboardingSessionDetailView {
  session: OnboardingSessionSummaryView;
  sources: OnboardingSourceView[];
}

export interface TriggerAnalysisResult {
  session: OnboardingSessionSummaryView;
  jobId: string;
  jobStatus: string;
  deduplicated: boolean;
}

export interface BrandBrainAttributeView {
  id: string;
  domainType: BrandBrainDomainType | string;
  attributeKey: string;
  valueJson: Record<string, unknown>;
  originalExtractedValueJson: Record<string, unknown> | null;
  provenanceStatus: ProvenanceStatus | string;
  originalProvenanceStatus: ProvenanceStatus | string;
  confidence: number;
  originalConfidence: number;
  lifecycleStatus: string;
  sourceId: string | null;
  evidenceJson: Record<string, unknown> | null;
  observedAt: string | null;
  extractionMethod: string | null;
  reasoning: string | null;
  confirmedBy: string | null;
  confirmedAt: string | null;
  rejectedBy: string | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  proposedValueJson: Record<string, unknown> | null;
  proposedSourceId: string | null;
  proposedEvidenceJson: Record<string, unknown> | null;
  proposedConfidence: number | null;
  proposalStatus: string | null;
  lockVersion: number;
  updatedAt: string;
}

export interface BrandProductProfileView {
  id: string;
  productKey: string;
  sku: string | null;
  name: string;
  category: string | null;
  priceText: string | null;
  currency: string | null;
  description: string | null;
  benefits: string[];
  imageUrls: string[];
  productUrl: string | null;
  originalExtractedValueJson: Record<string, unknown> | null;
  provenanceStatus: ProvenanceStatus | string;
  originalProvenanceStatus: ProvenanceStatus | string;
  confidence: number;
  originalConfidence: number;
  lifecycleStatus: string;
  sourceId: string | null;
  evidenceJson: Record<string, unknown> | null;
  observedAt: string | null;
  extractionMethod: string | null;
  reasoning: string | null;
  confirmedBy: string | null;
  confirmedAt: string | null;
  rejectedBy: string | null;
  rejectedAt: string | null;
  rejectionReason: string | null;
  proposedValueJson: Record<string, unknown> | null;
  proposedSourceId: string | null;
  proposedEvidenceJson: Record<string, unknown> | null;
  proposedConfidence: number | null;
  proposalStatus: string | null;
  lockVersion: number;
  updatedAt: string;
}

export interface ApprovedBrandBrainSnapshot {
  versionId: string;
  versionNo: number;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  overallConfidence: number | null;
  summaryJson: Record<string, unknown>;
  approvedAt: string;
  approvedBy: string;
  activeAttributes: BrandBrainAttributeView[];
  activeProducts: BrandProductProfileView[];
}

export interface BrandBrainVersionSummaryView {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  versionNo: number;
  status: BrandBrainVersionStatus | string;
  sourceSessionId: string | null;
  parentVersionId: string | null;
  summaryJson: Record<string, unknown>;
  overallConfidence: number | null;
  approvedBy: string | null;
  approvedAt: string | null;
  archivedAt: string | null;
  lockVersion: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface BrandBrainVersionDetailView {
  version: BrandBrainVersionSummaryView;
  pendingProposalCount: number;
  attributes: BrandBrainAttributeView[];
  products: BrandProductProfileView[];
}

export interface BrandBrainChangeEventView {
  id: string;
  versionId: string;
  entityType: string;
  entityId: string;
  eventType: string;
  previousValueJson: Record<string, unknown> | null;
  newValueJson: Record<string, unknown> | null;
  sourceId: string | null;
  actorUserId: string | null;
  reason: string | null;
  createdAt: string;
}

export interface DiffEntryView {
  entityType: string;
  itemKey: string;
  entityId: string;
  changeType: string;
  baseValueJson: Record<string, unknown> | null;
  targetValueJson: Record<string, unknown> | null;
  proposedValueJson: Record<string, unknown> | null;
  proposalStatus: string | null;
}

export interface BrandBrainDiffView {
  baseVersionId: string | null;
  baseVersionNo: number;
  targetVersionId: string;
  targetVersionNo: number;
  addedCount: number;
  removedCount: number;
  modifiedCount: number;
  pendingProposalCount: number;
  unchangedCount: number;
  entries: DiffEntryView[];
}

export interface FirstCreativeProposalView {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  brandBrainVersionId: string;
  sessionId: string | null;
  status: FirstCreativeStatus | string;
  targetChannel: string;
  creativeType: string;
  objective: string | null;
  focusProductId: string | null;
  proposalsJson: Record<string, unknown> | null;
  brandBrainGroundingJson: Record<string, unknown> | null;
  previewAssetId: string | null;
  textJobId: string | null;
  previewJobId: string | null;
  textIdempotencyKey: string | null;
  confirmIdempotencyKey: string | null;
  reservedCredits: number;
  actualCredits: number | null;
  providerCode: string | null;
  modelCode: string | null;
  errorCode: string | null;
  errorMessage: string | null;
  systemGenerationDurationMs: number | null;
  lockVersion: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProposalResult {
  proposal: FirstCreativeProposalView;
  deduplicated: boolean;
}

export interface ConfirmPreviewResult {
  proposal: FirstCreativeProposalView;
  deduplicated: boolean;
}

export interface ManualAttributeInput {
  domainType: BrandBrainDomainType | string;
  attributeKey: string;
  valueJson: Record<string, unknown>;
}

export interface ManualProductInput {
  productKey?: string;
  name: string;
  sku?: string;
  category?: string;
  priceText?: string;
  currency?: string;
  description?: string;
  benefits?: string[];
  imageUrls?: string[];
  productUrl?: string;
}

export interface ManualSetupPayload {
  attributes: ManualAttributeInput[];
  products?: ManualProductInput[];
  autoApprove?: boolean;
}

export interface DirectEditPayload {
  upsertAttribute?: ManualAttributeInput;
  rejectAttribute?: {
    domainType: BrandBrainDomainType | string;
    attributeKey: string;
  };
  upsertProduct?: ManualProductInput;
  rejectProduct?: {
    productKey: string;
  };
  reason?: string;
  publish?: boolean;
}
