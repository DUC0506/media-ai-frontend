export interface MarketWatchlist {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  name: string;
  industry: string;
  region: string | null;
  languageCode: string | null;
  channels: string[];
  keywords: string[];
  hashtags: string[];
  topics: string[];
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface MarketTrendSignal {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  watchlistId: string | null;
  title: string;
  topicType: string;
  industry: string;
  channel: string | null;
  sourceType: string;
  overallScore?: number | null;
  createdAt?: string;
}

export interface CompetitorProfile {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  name: string;
  websiteUrl: string | null;
  industry: string;
  region: string | null;
  monitoringStatus: string;
  lastMonitoredAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BenchmarkConsentView {
  organizationId: string;
  consented: boolean;
  consentScope?: string | null;
  updatedAt?: string | null;
}

export interface BenchmarkSnapshot {
  id: string;
  benchmarkTier: string;
  benchmarkCategory: string;
  industry: string;
  region: string | null;
  channel: string | null;
  metricDefinitionJson: Record<string, unknown>;
}

export interface MarketOpportunity {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  title: string;
  brandRelevanceScore: number;
  audienceRelevanceScore: number;
  saturationRiskLevel: string;
  recommendedObjective: string | null;
  creativeConcepts: string[];
  recommendedFormatsChannels: string[];
  status?: string;
  convertedCampaignId?: string | null;
}

export interface MarketReport {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  reportType: string;
  title: string;
  observationWindowStart: string;
  observationWindowEnd: string;
  scoringVersion: string | null;
}

export interface MarketConvertToBriefResult {
  opportunity: MarketOpportunity;
  campaignId: string;
  briefId: string;
}
