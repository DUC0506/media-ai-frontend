export type VocSourceType =
  | 'PRODUCT_REVIEW'
  | 'WEBSITE_REVIEW'
  | 'SOCIAL_COMMENT'
  | 'CUSTOMER_FEEDBACK'
  | 'SURVEY'
  | 'CRM_RECORD'
  | 'SUPPORT_TICKET'
  | 'CSV_XLSX_UPLOAD';

export interface VocIngestionBatch {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  sourceType: VocSourceType | string;
  status: string;
  totalRows: number;
  ingestedRows: number;
  deduplicatedRows: number;
  quarantinedRows: number;
  failedRows: number;
  createdAt?: string;
}

export interface VocTopicCluster {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  analysisRunId: string;
  clusterKey: string;
  clusterLabel: string;
  clusterType: string;
  itemCount: number;
  avgSentimentScore: number | null;
  cohesionScore: number | null;
  sentimentDistributionJson: Record<string, number>;
  representativeQuotesJson: string[];
  createdAt: string;
  updatedAt: string;
}

export interface VocInsight {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  analysisRunId: string;
  insightType: string;
  title: string;
  summary: string;
  relatedResponseCount: number;
  activeEvidenceCount: number;
  uniqueRespondentCount: number;
  prevalenceRate: number | null;
  redactedExamplesJson: string[];
  modelConfidence: number;
}

export interface VocContentOpportunity {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  insightId: string;
  opportunityType: string;
  title: string;
  angleSummary: string;
  recommendedChannelsJson: string[];
  hookIdeasJson: string[];
  keyMessagesJson: string[];
  priorityScore: number;
  brandBrainVersionId: string | null;
  evidenceStale: boolean;
  status: string;
  convertedCampaignId: string | null;
  convertedBriefId: string | null;
}

export interface VocConvertToBriefResult {
  opportunity: VocContentOpportunity;
  campaignId: string;
  briefId: string;
  deduplicated: boolean;
}

export interface IngestFeedbackItemPayload {
  text: string;
  rating?: number;
  productName?: string;
  languageCode?: string;
}

export interface IngestFeedbackBatchPayload {
  sourceType: VocSourceType;
  items: IngestFeedbackItemPayload[];
}
