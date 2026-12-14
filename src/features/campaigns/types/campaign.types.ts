export type CampaignStatus = 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'ARCHIVED';
export type StudioType = 'CONTENT' | 'IMAGE' | 'VIDEO';

export type CreativeFormatType =
  | 'CAPTION'
  | 'AD_COPY'
  | 'PRODUCT_DESCRIPTION'
  | 'HEADLINE'
  | 'CTA'
  | 'STORYTELLING'
  | 'VIDEO_SCRIPT'
  | 'CONTENT_CALENDAR'
  | 'PRODUCT_AD_IMAGE'
  | 'LIFESTYLE_IMAGE'
  | 'SOCIAL_POST_IMAGE'
  | 'BANNER_THUMBNAIL'
  | 'SHORT_VIDEO';

export type VariationType =
  | 'AB_COPY'
  | 'TONE_SHIFT'
  | 'SIZE_ADAPTATION'
  | 'VISUAL_VARIANT'
  | 'CHANNEL_ADAPTATION';

export type TypographyAlignment = 'LEFT' | 'CENTER' | 'RIGHT';
export type TypographyOverflowPolicy = 'AUTO_SHRINK_TO_MIN_FONT' | 'REJECT_OVERFLOW';

export interface Campaign {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  name: string;
  status: CampaignStatus | string;
  brandBrainVersionId: string | null;
  campaignCreditCap: number | null;
  reservedCredits: number;
  spentCredits: number;
  overageCredits: number;
  lockVersion: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignBrief {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  campaignId: string;
  objective: string;
  focusProductIds: string[];
  audience: Record<string, unknown>;
  channels: string[];
  keyMessages: string[];
  constraints: Record<string, unknown>;
  budgetNotes: string | null;
  timelineStart: string | null;
  timelineEnd: string | null;
  versionNo: number;
  createdBy: string;
  createdAt: string;
}

export interface CreativeStrategy {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  campaignId: string;
  briefId: string | null;
  summary: string | null;
  positioningAngle: string | null;
  recommendedChannels: string[];
  status?: string;
  versionNo: number;
  createdAt: string;
  creativeContextSnapshotId?: string | null;
}

export interface CreativeConcept {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  campaignId: string;
  strategyId: string;
  title: string;
  hook: string | null;
  storytellingAngle: string | null;
  cta: string | null;
  visualDirection: string | null;
  productionBrief: string | null;
  evidenceRefs: Record<string, unknown>[];
  hypotheses: string[];
  selected: boolean;
  versionNo: number;
  creativeContextSnapshotId?: string | null;
}

export interface CampaignCreditReservation {
  id: string;
  campaignId: string;
  studioType: StudioType | string;
  reservedCredits: number;
  committedCredits: number;
  status: string;
  createdAt: string;
}

export interface CampaignWorkspaceView {
  campaign: Campaign;
  briefs: CampaignBrief[];
  strategies: CreativeStrategy[];
  concepts: CreativeConcept[];
  reservations: CampaignCreditReservation[];
  creativeItems?: CreativeItem[];
}

export interface SeasonalSuggestion {
  code: string;
  name: string;
  calendarType: string;
  eventDate: string;
  recommendedPlanningStartDate: string;
  daysUntilEvent: number;
  inPlanningWindow: boolean;
  recommendedChannels: string[];
  creativeAngleHint: string;
  dataVersion: string;
  sourceReference: string;
  lunarCalendarCoverageWarning: string | null;
}

export interface CostEstimateView {
  estimatedCredits: number;
  estimatedCostMicroUsd: number;
  campaignWithinCap: boolean;
  organizationCreditLimit: number;
}

export interface StrategyGenerationLaunchResult {
  jobId: string;
  strategyId?: string | null;
  deduplicated?: boolean;
}

export interface CreativeItem {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  campaignId: string;
  conceptId: string | null;
  templateId: string | null;
  batchRunId: string | null;
  parentItemId: string | null;
  parentRevisionNo: number | null;
  variationType: VariationType | string | null;
  studioType: StudioType | string;
  formatType: CreativeFormatType | string;
  channel: string;
  aspectRatio: string | null;
  title?: string | null;
  status: string;
  currentRevisionNo: number;
  approvedRevisionNo: number | null;
  idempotencyKey: string | null;
  lockVersion: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreativeRevision {
  id: string;
  organizationId: string;
  campaignId: string;
  creativeItemId: string;
  revisionNo: number;
  parentRevisionNo: number | null;
  changeSummary: string | null;
  status: string;
  promptSnapshot: Record<string, unknown> | null;
  textPayload: Record<string, unknown> | null;
  assetId: string | null;
  assetVersionNo: number | null;
  assetSha256Checksum: string | null;
  overlaySpec: Record<string, unknown> | null;
  complianceReport: Record<string, unknown> | null;
  providerCode: string | null;
  createdAt?: string;
}

export interface StudioLaunchResult {
  item: CreativeItem;
  reservationId: string;
  jobId: string;
  deduplicated: boolean;
}

export interface ApplyTypographyPayload {
  text: string;
  fontFamily?: string;
  fontWeight?: string;
  fontSizePx?: number;
  minFontSizePx?: number;
  lineSpacingMultiplier?: number;
  alignment?: TypographyAlignment;
  textColorHex?: string;
  autoScrim?: boolean;
  safeAreaPct?: number;
  overflowPolicy?: TypographyOverflowPolicy;
  positionPreset?: 'TOP' | 'CENTER' | 'BOTTOM';
}

export interface CampaignCostSummaryView {
  campaignId: string;
  studioType: string | null;
  attributionBasis: string | null;
  cohortAligned: boolean;
  windowStart: string | null;
  windowEnd: string | null;
  campaignCreditCap: number | null;
  campaignReservedCredits: number;
  campaignSpentCredits: number;
  campaignOverageCredits: number;
  attributedActualAiCostMicroUsd: number;
  uniqueApprovedCreativeItems: number;
  uniqueGeneratedCreativeItems: number;
  successfullyGeneratedRevisions: number;
  costPerApprovedAssetMicroUsd: number | null;
  costPerGeneratedAssetMicroUsd: number | null;
}

export interface CreativeExportPackage {
  id: string;
  campaignId: string;
  format: string;
  status: string;
  assetCount: number;
  totalBytes: number;
  createdAt: string;
}

export interface ExportLaunchResult {
  exportPackage: CreativeExportPackage;
  jobId: string;
}

export interface ExportDownloadView {
  exportPackage: CreativeExportPackage;
  presignedDownloadUrl: string;
}
