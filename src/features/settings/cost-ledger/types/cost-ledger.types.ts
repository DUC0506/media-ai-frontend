import type { PageResponse } from '@/types/common.types';

export type AiCapability =
  | 'LLM'
  | 'IMAGE_GENERATION'
  | 'IMAGE_EDITING'
  | 'VIDEO_GENERATION'
  | 'SPEECH'
  | 'TRANSCRIPTION'
  | 'EMBEDDING'
  | 'VISION_ANALYSIS';

export const AI_CAPABILITIES: readonly AiCapability[] = [
  'LLM',
  'IMAGE_GENERATION',
  'IMAGE_EDITING',
  'VIDEO_GENERATION',
  'SPEECH',
  'TRANSCRIPTION',
  'EMBEDDING',
  'VISION_ANALYSIS',
] as const;

export interface CostLedgerAggregate {
  totalCalls: number;
  succeededCalls: number;
  failedCalls: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  totalCostMicroUsd: number;
  totalCreditsCharged: number;
}

export interface CostBreakdownRow {
  groupKey: string;
  callCount: number;
  totalCostMicroUsd: number;
  totalCreditsCharged: number;
}

export interface CostLedgerSummaryView {
  organizationId: string;
  workspaceId: string | null;
  brandId: string | null;
  totals: CostLedgerAggregate;
  approvedAssetCount: number;
  costPerApprovedAssetMicroUsd: number;
  creditsPerApprovedAsset: number;
  byCapability: CostBreakdownRow[];
  byProvider: CostBreakdownRow[];
}

export interface AiCostLedgerEntry {
  id: string;
  organizationId: string;
  workspaceId: string | null;
  brandId: string | null;
  assetId: string | null;
  campaignId: string | null;
  jobId: string | null;
  actorUserId: string | null;
  capability: AiCapability;
  providerCode: string;
  modelCode: string;
  promptVersion: string | null;
  inputTokens: number;
  outputTokens: number;
  unitsConsumed: number;
  costMicroUsd: number;
  creditsCharged: number;
  latencyMs: number;
  status: string;
  fallbackUsed: boolean;
  errorCode: string | null;
  traceId: string | null;
  createdAt: string;
}

export interface AssetCostTraceView {
  organizationId: string;
  assetId: string;
  totals: CostLedgerAggregate;
  calls: PageResponse<AiCostLedgerEntry>;
}

export interface CostLedgerFilter {
  capability?: AiCapability | '';
  providerCode?: string;
}
