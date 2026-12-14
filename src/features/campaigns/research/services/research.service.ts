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
  ReliabilityStatus,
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
};
