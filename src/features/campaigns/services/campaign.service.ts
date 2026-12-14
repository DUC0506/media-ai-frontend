import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { apiClient, withIdempotencyKey } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { PageResponse } from '@/types/common.types';
import type {
  ApplyTypographyPayload,
  Campaign,
  CampaignBrief,
  CampaignCostSummaryView,
  CampaignStatus,
  CampaignWorkspaceView,
  CostEstimateView,
  CreativeConcept,
  CreativeFormatType,
  CreativeItem,
  CreativeRevision,
  ExportDownloadView,
  ExportLaunchResult,
  SeasonalSuggestion,
  StrategyGenerationLaunchResult,
  StudioLaunchResult,
  VariationType,
} from '../types/campaign.types';

export const campaignService = {
  async listCampaigns(scope: BrandScope, page = 0, size = 20): Promise<PageResponse<Campaign>> {
    const res = await apiClient.get<PageResponse<Campaign>>(
      API_ENDPOINTS.CAMPAIGNS.LIST(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async createCampaign(
    scope: BrandScope,
    payload: { name: string; campaignCreditCap?: number | null }
  ): Promise<Campaign> {
    const res = await apiClient.post<Campaign>(
      API_ENDPOINTS.CAMPAIGNS.LIST(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async updateCampaign(
    scope: BrandScope,
    campaignId: string,
    payload: {
      name?: string;
      status?: CampaignStatus;
      campaignCreditCap?: number | null;
      updateCreditCap?: boolean;
    }
  ): Promise<Campaign> {
    const res = await apiClient.patch<Campaign>(
      API_ENDPOINTS.CAMPAIGNS.BY_ID(scope.orgId, scope.workspaceId, scope.brandId, campaignId),
      payload
    );
    return res.data;
  },

  async getWorkspace(scope: BrandScope, campaignId: string): Promise<CampaignWorkspaceView> {
    const res = await apiClient.get<CampaignWorkspaceView>(
      API_ENDPOINTS.CAMPAIGNS.DETAIL_WORKSPACE(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId
      )
    );
    return res.data;
  },

  async getSeasonalSuggestions(orgId: string, horizonDays = 90): Promise<SeasonalSuggestion[]> {
    const res = await apiClient.get<SeasonalSuggestion[]>(
      API_ENDPOINTS.TEMPLATES.SEASONAL_SUGGESTIONS(orgId),
      { params: { horizonDays } }
    );
    return res.data;
  },

  async createBrief(
    scope: BrandScope,
    campaignId: string,
    payload: {
      objective: string;
      focusProductIds?: string[];
      channels?: string[];
      keyMessages?: string[];
      budgetNotes?: string;
    }
  ): Promise<CampaignBrief> {
    const res = await apiClient.post<CampaignBrief>(
      API_ENDPOINTS.CAMPAIGNS.BRIEFS(scope.orgId, scope.workspaceId, scope.brandId, campaignId),
      payload
    );
    return res.data;
  },

  async estimateStrategyCost(scope: BrandScope, campaignId: string): Promise<CostEstimateView> {
    const res = await apiClient.post<CostEstimateView>(
      API_ENDPOINTS.CAMPAIGNS.STRATEGY_ESTIMATE(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId
      ),
      {}
    );
    return res.data;
  },

  async generateStrategy(
    scope: BrandScope,
    campaignId: string,
    payload?: { briefId?: string; conceptCount?: number; creativeContextId?: string }
  ): Promise<StrategyGenerationLaunchResult> {
    const res = await apiClient.post<StrategyGenerationLaunchResult>(
      API_ENDPOINTS.CAMPAIGNS.STRATEGY_GENERATE(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId
      ),
      payload ?? {},
      withIdempotencyKey()
    );
    return res.data;
  },

  async selectConcept(
    scope: BrandScope,
    conceptId: string,
    selected: boolean
  ): Promise<CreativeConcept> {
    const res = await apiClient.post<CreativeConcept>(
      API_ENDPOINTS.CAMPAIGNS.CONCEPT_SELECT(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        conceptId
      ),
      {},
      { params: { selected } }
    );
    return res.data;
  },

  // ---- Content Studio ----
  async estimateContentCost(
    scope: BrandScope,
    campaignId: string,
    itemCount = 1
  ): Promise<CostEstimateView> {
    const res = await apiClient.post<CostEstimateView>(
      API_ENDPOINTS.STUDIO.CONTENT_ESTIMATE(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId
      ),
      {},
      { params: { itemCount } }
    );
    return res.data;
  },

  async generateContent(
    scope: BrandScope,
    campaignId: string,
    payload: {
      formatType: CreativeFormatType;
      channel: string;
      conceptId?: string;
      templateId?: string;
      tone?: string;
      instructions?: string;
    }
  ): Promise<StudioLaunchResult> {
    const res = await apiClient.post<StudioLaunchResult>(
      API_ENDPOINTS.STUDIO.CONTENT_GENERATE(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId
      ),
      payload,
      withIdempotencyKey()
    );
    return res.data;
  },

  async regenerateItem(
    scope: BrandScope,
    itemId: string,
    payload?: { instructions?: string; tone?: string; baseRevisionNo?: number }
  ): Promise<StudioLaunchResult> {
    const res = await apiClient.post<StudioLaunchResult>(
      API_ENDPOINTS.STUDIO.ITEM_REGENERATE(scope.orgId, scope.workspaceId, scope.brandId, itemId),
      payload ?? {},
      withIdempotencyKey()
    );
    return res.data;
  },

  async createVariation(
    scope: BrandScope,
    itemId: string,
    payload: {
      variationType?: VariationType;
      targetChannel?: string;
      tone?: string;
      instructions?: string;
    }
  ): Promise<StudioLaunchResult> {
    const res = await apiClient.post<StudioLaunchResult>(
      API_ENDPOINTS.STUDIO.ITEM_VARIATIONS(scope.orgId, scope.workspaceId, scope.brandId, itemId),
      payload,
      withIdempotencyKey()
    );
    return res.data;
  },

  async listBrandCreativeItems(
    scope: BrandScope,
    page = 0,
    size = 50
  ): Promise<PageResponse<CreativeItem>> {
    const res = await apiClient.get<PageResponse<CreativeItem>>(
      API_ENDPOINTS.STUDIO.ITEMS_LIST(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async listRevisions(scope: BrandScope, itemId: string): Promise<CreativeRevision[]> {
    const res = await apiClient.get<CreativeRevision[]>(
      API_ENDPOINTS.STUDIO.ITEM_REVISIONS(scope.orgId, scope.workspaceId, scope.brandId, itemId)
    );
    return res.data;
  },

  async approveItem(
    scope: BrandScope,
    itemId: string,
    payload: { revisionNo: number; lockVersion: number; reasonTags?: string[]; reasonText?: string }
  ): Promise<CreativeItem> {
    const res = await apiClient.post<CreativeItem>(
      API_ENDPOINTS.STUDIO.ITEM_APPROVE(scope.orgId, scope.workspaceId, scope.brandId, itemId),
      payload
    );
    return res.data;
  },

  async rejectItem(
    scope: BrandScope,
    itemId: string,
    payload: { revisionNo: number; lockVersion: number; reasonTags?: string[]; reasonText?: string }
  ): Promise<CreativeItem> {
    const res = await apiClient.post<CreativeItem>(
      API_ENDPOINTS.STUDIO.ITEM_REJECT(scope.orgId, scope.workspaceId, scope.brandId, itemId),
      payload
    );
    return res.data;
  },

  async deleteItem(scope: BrandScope, itemId: string): Promise<CreativeItem> {
    const res = await apiClient.delete<CreativeItem>(
      API_ENDPOINTS.STUDIO.ITEM_BY_ID(scope.orgId, scope.workspaceId, scope.brandId, itemId)
    );
    return res.data;
  },

  async renameItem(
    scope: BrandScope,
    itemId: string,
    title: string | null
  ): Promise<CreativeItem> {
    const res = await apiClient.patch<CreativeItem>(
      API_ENDPOINTS.STUDIO.ITEM_BY_ID(scope.orgId, scope.workspaceId, scope.brandId, itemId),
      { title }
    );
    return res.data;
  },

  async createNextRevision(
    scope: BrandScope,
    itemId: string,
    payload: {
      parentRevisionNo?: number;
      changeSummary?: string;
      textPayload?: Record<string, unknown>;
      assetId?: string;
      assetVersionNo?: number;
      assetSha256Checksum?: string;
      overlaySpec?: Record<string, unknown>;
    }
  ): Promise<CreativeRevision> {
    const res = await apiClient.post<CreativeRevision>(
      API_ENDPOINTS.REVISIONS.CREATE_NEXT(scope.orgId, scope.workspaceId, scope.brandId, itemId),
      payload
    );
    return res.data;
  },

  // ---- Image Studio ----
  async estimateImageCost(
    scope: BrandScope,
    campaignId: string,
    imageCount = 1
  ): Promise<CostEstimateView> {
    const res = await apiClient.post<CostEstimateView>(
      API_ENDPOINTS.STUDIO.IMAGE_ESTIMATE(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId
      ),
      {},
      { params: { imageCount } }
    );
    return res.data;
  },

  async generateImage(
    scope: BrandScope,
    campaignId: string,
    payload: {
      formatType: CreativeFormatType;
      channel?: string;
      aspectRatio?: string;
      prompt: string;
      conceptId?: string;
      templateId?: string;
      sourceAssetId?: string;
      parentItemId?: string;
    }
  ): Promise<StudioLaunchResult> {
    const res = await apiClient.post<StudioLaunchResult>(
      API_ENDPOINTS.STUDIO.IMAGE_GENERATE(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId
      ),
      payload,
      withIdempotencyKey()
    );
    return res.data;
  },

  async editImage(
    scope: BrandScope,
    itemId: string,
    payload: { instructionPrompt: string; editMode?: string }
  ): Promise<StudioLaunchResult> {
    const res = await apiClient.post<StudioLaunchResult>(
      API_ENDPOINTS.STUDIO.IMAGE_EDIT(scope.orgId, scope.workspaceId, scope.brandId, itemId),
      payload,
      withIdempotencyKey()
    );
    return res.data;
  },

  async adaptImageSizes(
    scope: BrandScope,
    itemId: string,
    aspectRatios: string[]
  ): Promise<StudioLaunchResult[]> {
    const res = await apiClient.post<StudioLaunchResult[]>(
      API_ENDPOINTS.STUDIO.IMAGE_ADAPT_SIZES(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        itemId
      ),
      { aspectRatios }
    );
    return res.data;
  },

  async applyTypography(
    scope: BrandScope,
    itemId: string,
    payload: ApplyTypographyPayload
  ): Promise<CreativeRevision> {
    const res = await apiClient.post<CreativeRevision>(
      API_ENDPOINTS.STUDIO.IMAGE_APPLY_TYPOGRAPHY(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        itemId
      ),
      payload
    );
    return res.data;
  },

  // ---- Cost Summary & Export ----
  async getCostSummary(scope: BrandScope, campaignId: string): Promise<CampaignCostSummaryView> {
    const res = await apiClient.get<CampaignCostSummaryView>(
      API_ENDPOINTS.STUDIO.COST_SUMMARY(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId
      )
    );
    return res.data;
  },

  async requestExport(
    scope: BrandScope,
    campaignId: string,
    approvedOnly = false
  ): Promise<ExportLaunchResult> {
    const res = await apiClient.post<ExportLaunchResult>(
      API_ENDPOINTS.STUDIO.EXPORTS(scope.orgId, scope.workspaceId, scope.brandId, campaignId),
      {},
      { params: { format: 'ZIP', approvedOnly } }
    );
    return res.data;
  },

  async getExportDownloadUrl(scope: BrandScope, exportId: string): Promise<ExportDownloadView> {
    const res = await apiClient.get<ExportDownloadView>(
      API_ENDPOINTS.STUDIO.EXPORT_DOWNLOAD(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        exportId
      )
    );
    return res.data;
  },
};
