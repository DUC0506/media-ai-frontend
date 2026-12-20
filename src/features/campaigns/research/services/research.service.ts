import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { apiClient, withIdempotencyKey } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { PageResponse } from '@/types/common.types';
import type {
  CampaignCreativeContextSnapshot,
  CampaignResearchPlan,
  CampaignResearchSelection,
  CampaignResearchSession,
  CreativeContextPreview,
  DeepResearchEstimate,
  GroundedInsightView,
  HandoffContentFormat,
  InsightLifecycleStatus,
  MarketPlatform,
  MarketResearchCandidate,
  MarketResearchQuery,
  MarketingPlaybook,
  PlaybookProvenanceTier,
  ProviderBudgetSummary,
  ReliabilityStatus,
  ResearchAdaptation,
  ResearchCandidateStatus,
  ResearchContentAngle,
  ResearchContentHandoff,
  ResearchEvidence,
  ResearchEvidenceType,
  ResearchInsight,
  ResearchMode,
  ResearchSelectionItemType,
  ResearchSelectionStatus,
  ResearchSourceCategory,
  ResearchWorkspaceView,
} from '../types/research.types';

export const campaignResearchService = {
  async getWorkspace(scope: BrandScope, campaignId: string): Promise<ResearchWorkspaceView> {
    const res = await apiClient.get<ResearchWorkspaceView>(
      API_ENDPOINTS.CAMPAIGN_RESEARCH.BASE(scope.orgId, scope.workspaceId, scope.brandId, campaignId)
    );
    return res.data;
  },

  async createSession(
    scope: BrandScope,
    campaignId: string,
    mode: ResearchMode
  ): Promise<CampaignResearchSession> {
    const res = await apiClient.post<CampaignResearchSession>(
      API_ENDPOINTS.CAMPAIGN_RESEARCH.BASE(scope.orgId, scope.workspaceId, scope.brandId, campaignId),
      { mode }
    );
    return res.data;
  },

  async planResearch(
    scope: BrandScope,
    campaignId: string,
    payload?: {
      briefId?: string;
      market?: string;
      language?: string;
      requestedSourceCategories?: ResearchSourceCategory[];
    }
  ): Promise<CampaignResearchPlan> {
    const res = await apiClient.post<CampaignResearchPlan>(
      API_ENDPOINTS.CAMPAIGN_RESEARCH.PLAN(scope.orgId, scope.workspaceId, scope.brandId, campaignId),
      payload ?? {}
    );
    return res.data;
  },

  async executeResearch(
    scope: BrandScope,
    campaignId: string,
    mode?: ResearchMode
  ): Promise<{ session: CampaignResearchSession; jobId: string; deduplicated: boolean }> {
    const res = await apiClient.post<{
      session: CampaignResearchSession;
      jobId: string;
      deduplicated: boolean;
    }>(
      API_ENDPOINTS.CAMPAIGN_RESEARCH.EXECUTE(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId
      ),
      { mode: mode ?? 'EXPLORE' },
      withIdempotencyKey()
    );
    return res.data;
  },

  async synthesizeInsights(
    scope: BrandScope,
    campaignId: string
  ): Promise<{ session: CampaignResearchSession; reservationId: string | null; jobId: string }> {
    const res = await apiClient.post<{
      session: CampaignResearchSession;
      reservationId: string | null;
      jobId: string;
    }>(
      API_ENDPOINTS.CAMPAIGN_RESEARCH.SYNTHESIZE(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId
      ),
      {},
      withIdempotencyKey()
    );
    return res.data;
  },

  async listEvidence(
    scope: BrandScope,
    campaignId: string,
    params?: {
      sourceCategory?: ResearchSourceCategory;
      evidenceType?: ResearchEvidenceType;
      reliabilityStatus?: ReliabilityStatus;
      page?: number;
      size?: number;
    }
  ): Promise<PageResponse<ResearchEvidence>> {
    const res = await apiClient.get<PageResponse<ResearchEvidence>>(
      API_ENDPOINTS.CAMPAIGN_RESEARCH.EVIDENCE(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId
      ),
      { params }
    );
    return res.data;
  },

  async addManualReference(
    scope: BrandScope,
    campaignId: string,
    payload: {
      title: string;
      contentSummary: string;
      sourceUrl?: string;
      note?: string;
    }
  ): Promise<ResearchEvidence> {
    const res = await apiClient.post<ResearchEvidence>(
      API_ENDPOINTS.CAMPAIGN_RESEARCH.EVIDENCE_MANUAL(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId
      ),
      payload
    );
    return res.data;
  },

  async listInsights(
    scope: BrandScope,
    campaignId: string,
    page = 0,
    size = 50
  ): Promise<PageResponse<ResearchInsight>> {
    const res = await apiClient.get<PageResponse<ResearchInsight>>(
      API_ENDPOINTS.CAMPAIGN_RESEARCH.INSIGHTS(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId
      ),
      { params: { page, size } }
    );
    return res.data;
  },

  async updateSelections(
    scope: BrandScope,
    campaignId: string,
    payload: {
      clearAll?: boolean;
      items?: Array<{
        itemType: ResearchSelectionItemType;
        itemId: string;
        selectionStatus: ResearchSelectionStatus;
        selectionReason?: string;
      }>;
    }
  ): Promise<CampaignResearchSelection[]> {
    const res = await apiClient.put<CampaignResearchSelection[]>(
      API_ENDPOINTS.CAMPAIGN_RESEARCH.SELECTION(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId
      ),
      payload
    );
    return res.data;
  },

  async previewContext(
    scope: BrandScope,
    campaignId: string,
    payload?: { briefId?: string; userInstructions?: string }
  ): Promise<CreativeContextPreview> {
    const res = await apiClient.post<CreativeContextPreview>(
      API_ENDPOINTS.CREATIVE_CONTEXT.PREVIEW(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId
      ),
      payload ?? {}
    );
    return res.data;
  },

  async createContextSnapshot(
    scope: BrandScope,
    campaignId: string,
    payload?: { briefId?: string; userInstructions?: string }
  ): Promise<CampaignCreativeContextSnapshot> {
    const res = await apiClient.post<CampaignCreativeContextSnapshot>(
      API_ENDPOINTS.CREATIVE_CONTEXT.BASE(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId
      ),
      payload ?? {}
    );
    return res.data;
  },

  async listSnapshots(
    scope: BrandScope,
    campaignId: string
  ): Promise<CampaignCreativeContextSnapshot[]> {
    const res = await apiClient.get<CampaignCreativeContextSnapshot[]>(
      API_ENDPOINTS.CREATIVE_CONTEXT.BASE(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId
      )
    );
    return res.data;
  },

  async planMarketQueries(
    scope: BrandScope,
    campaignId: string,
    payload: {
      vietnameseObjective: string;
      productCategory?: string;
      sourceMarket?: string;
      targetMarket?: string;
      platforms?: MarketPlatform[];
      mode?: ResearchMode;
    }
  ): Promise<MarketResearchQuery[]> {
    const base = API_ENDPOINTS.CAMPAIGN_RESEARCH.MARKET_INTEL_BASE(
      scope.orgId,
      scope.workspaceId,
      scope.brandId,
      campaignId
    );
    const res = await apiClient.post<MarketResearchQuery[]>(`${base}/query-plan`, payload);
    return res.data;
  },

  async approveMarketQueries(
    scope: BrandScope,
    campaignId: string,
    queries: Array<{ queryId: string; editedChineseQuery?: string }>
  ): Promise<MarketResearchQuery[]> {
    const base = API_ENDPOINTS.CAMPAIGN_RESEARCH.MARKET_INTEL_BASE(
      scope.orgId,
      scope.workspaceId,
      scope.brandId,
      campaignId
    );
    const res = await apiClient.put<MarketResearchQuery[]>(`${base}/query-plan/approve`, { queries });
    return res.data;
  },

  async discoverMarketCandidates(
    scope: BrandScope,
    campaignId: string,
    providerCode?: string
  ): Promise<{
    researchSessionId: string;
    newCandidates: MarketResearchCandidate[];
    platformStatuses: Record<string, unknown>;
    totalDiscovered: number;
    newlySaved: number;
  }> {
    const base = API_ENDPOINTS.CAMPAIGN_RESEARCH.MARKET_INTEL_BASE(
      scope.orgId,
      scope.workspaceId,
      scope.brandId,
      campaignId
    );
    const res = await apiClient.post<{
      researchSessionId: string;
      newCandidates: MarketResearchCandidate[];
      platformStatuses: Record<string, unknown>;
      totalDiscovered: number;
      newlySaved: number;
    }>(`${base}/discover`, providerCode ? { providerCode } : {}, withIdempotencyKey());
    return res.data;
  },

  async listMarketCandidates(
    scope: BrandScope,
    campaignId: string
  ): Promise<MarketResearchCandidate[]> {
    const base = API_ENDPOINTS.CAMPAIGN_RESEARCH.MARKET_INTEL_BASE(
      scope.orgId,
      scope.workspaceId,
      scope.brandId,
      campaignId
    );
    const res = await apiClient.get<MarketResearchCandidate[]>(`${base}/candidates`);
    return res.data;
  },

  async updateCandidateStatus(
    scope: BrandScope,
    campaignId: string,
    candidateId: string,
    status: ResearchCandidateStatus
  ): Promise<MarketResearchCandidate> {
    const base = API_ENDPOINTS.CAMPAIGN_RESEARCH.MARKET_INTEL_BASE(
      scope.orgId,
      scope.workspaceId,
      scope.brandId,
      campaignId
    );
    const res = await apiClient.put<MarketResearchCandidate>(`${base}/candidates/${candidateId}/status`, {
      status,
    });
    return res.data;
  },

  async getMarketBudget(scope: BrandScope, campaignId: string): Promise<ProviderBudgetSummary> {
    const base = API_ENDPOINTS.CAMPAIGN_RESEARCH.MARKET_INTEL_BASE(
      scope.orgId,
      scope.workspaceId,
      scope.brandId,
      campaignId
    );
    const res = await apiClient.get<ProviderBudgetSummary>(`${base}/budget`);
    return res.data;
  },

  async estimateDeepResearch(
    scope: BrandScope,
    campaignId: string,
    payload: {
      candidateIds?: string[];
      mode?: ResearchMode;
      includeComments?: boolean;
      forceRefresh?: boolean;
      providerCode?: string;
    }
  ): Promise<DeepResearchEstimate> {
    const base = API_ENDPOINTS.CAMPAIGN_RESEARCH.MARKET_INTEL_BASE(
      scope.orgId,
      scope.workspaceId,
      scope.brandId,
      campaignId
    );
    const res = await apiClient.post<DeepResearchEstimate>(`${base}/deep-research/estimate`, payload);
    return res.data;
  },

  async confirmDeepResearch(
    scope: BrandScope,
    campaignId: string,
    payload: {
      candidateIds?: string[];
      mode?: ResearchMode;
      includeComments?: boolean;
      forceRefresh?: boolean;
      providerCode?: string;
      expectedSelectionHash: string;
      expectedEstimateVersion: number;
    }
  ): Promise<unknown> {
    const base = API_ENDPOINTS.CAMPAIGN_RESEARCH.MARKET_INTEL_BASE(
      scope.orgId,
      scope.workspaceId,
      scope.brandId,
      campaignId
    );
    const res = await apiClient.post(`${base}/deep-research/confirm`, payload, withIdempotencyKey());
    return res.data;
  },

  async synthesizeGroundedInsights(
    scope: BrandScope,
    campaignId: string
  ): Promise<GroundedInsightView[]> {
    const base = API_ENDPOINTS.CAMPAIGN_RESEARCH.MARKET_INTEL_BASE(
      scope.orgId,
      scope.workspaceId,
      scope.brandId,
      campaignId
    );
    const res = await apiClient.post<GroundedInsightView[]>(`${base}/insights/synthesize-grounded`, {});
    return res.data;
  },

  async adaptInsight(
    scope: BrandScope,
    campaignId: string,
    insightId: string
  ): Promise<ResearchAdaptation> {
    const base = API_ENDPOINTS.CAMPAIGN_RESEARCH.MARKET_INTEL_BASE(
      scope.orgId,
      scope.workspaceId,
      scope.brandId,
      campaignId
    );
    const res = await apiClient.post<ResearchAdaptation>(`${base}/insights/${insightId}/adapt`, {
      sourceMarket: 'CN',
      targetMarket: 'VN',
    });
    return res.data;
  },

  async generateAngles(
    scope: BrandScope,
    campaignId: string,
    insightId: string
  ): Promise<ResearchContentAngle[]> {
    const base = API_ENDPOINTS.CAMPAIGN_RESEARCH.MARKET_INTEL_BASE(
      scope.orgId,
      scope.workspaceId,
      scope.brandId,
      campaignId
    );
    const res = await apiClient.post<ResearchContentAngle[]>(`${base}/insights/${insightId}/angles`, {});
    return res.data;
  },

  async createDraftHandoff(
    scope: BrandScope,
    campaignId: string,
    angleId: string,
    contentFormat: HandoffContentFormat
  ): Promise<ResearchContentHandoff> {
    const base = API_ENDPOINTS.CAMPAIGN_RESEARCH.MARKET_INTEL_BASE(
      scope.orgId,
      scope.workspaceId,
      scope.brandId,
      campaignId
    );
    const res = await apiClient.post<ResearchContentHandoff>(`${base}/angles/${angleId}/handoff`, {
      contentFormat,
      includeVideoIdeaReference: true,
    });
    return res.data;
  },

  async listPlaybooks(scope: BrandScope, campaignId: string): Promise<MarketingPlaybook[]> {
    const base = API_ENDPOINTS.CAMPAIGN_RESEARCH.MARKET_INTEL_BASE(
      scope.orgId,
      scope.workspaceId,
      scope.brandId,
      campaignId
    );
    const res = await apiClient.get<MarketingPlaybook[]>(`${base}/playbooks`);
    return res.data;
  },

  async validateAdaptation(
    scope: BrandScope,
    campaignId: string,
    adaptationId: string,
    outcome: InsightLifecycleStatus,
    experimentId: string
  ): Promise<ResearchAdaptation> {
    const base = API_ENDPOINTS.CAMPAIGN_RESEARCH.MARKET_INTEL_BASE(
      scope.orgId,
      scope.workspaceId,
      scope.brandId,
      campaignId
    );
    const res = await apiClient.post<ResearchAdaptation>(`${base}/adaptations/${adaptationId}/validate`, {
      outcome,
      experimentId,
      experimentProofConfirmed: outcome === 'VALIDATED',
      measurementPeriodDays: 14,
      reasoning: 'Target-market experiment feedback recorded from Campaign Research',
    });
    return res.data;
  },

  async promotePlaybook(
    scope: BrandScope,
    campaignId: string,
    payload: {
      category: string;
      title: string;
      patternSummary: string;
      provenanceTier: PlaybookProvenanceTier;
      sourceInsightId?: string;
      sourceAdaptationId?: string;
    }
  ): Promise<MarketingPlaybook> {
    const base = API_ENDPOINTS.CAMPAIGN_RESEARCH.MARKET_INTEL_BASE(
      scope.orgId,
      scope.workspaceId,
      scope.brandId,
      campaignId
    );
    const res = await apiClient.post<MarketingPlaybook>(`${base}/playbooks`, payload);
    return res.data;
  },
};
