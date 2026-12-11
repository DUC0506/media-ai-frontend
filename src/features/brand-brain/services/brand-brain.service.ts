import { apiClient, withIdempotencyKey } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { PageResponse } from '@/types/common.types';
import type {
  ApprovedBrandBrainSnapshot,
  BrandBrainAttributeView,
  BrandBrainChangeEventView,
  BrandBrainDiffView,
  BrandBrainVersionDetailView,
  BrandBrainVersionSummaryView,
  BrandProductProfileView,
  BrandScope,
  ConfirmPreviewResult,
  CreateProposalResult,
  DirectEditPayload,
  FirstCreativeProposalView,
  ManualSetupPayload,
  OnboardingSessionDetailView,
  OnboardingSessionSummaryView,
  OnboardingSourceView,
  ProposalDecision,
  TriggerAnalysisResult,
} from '../types/brand-brain.types';

export const brandBrainService = {
  // ---- Onboarding ----
  async listOnboardingSessions(
    scope: BrandScope,
    page = 0,
    size = 20
  ): Promise<PageResponse<OnboardingSessionSummaryView>> {
    const res = await apiClient.get<PageResponse<OnboardingSessionSummaryView>>(
      API_ENDPOINTS.ONBOARDING.SESSIONS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async createOnboardingSession(
    scope: BrandScope,
    initialUrl?: string
  ): Promise<OnboardingSessionDetailView> {
    const res = await apiClient.post<OnboardingSessionDetailView>(
      API_ENDPOINTS.ONBOARDING.SESSIONS(scope.orgId, scope.workspaceId, scope.brandId),
      initialUrl ? { initialUrl } : {}
    );
    return res.data;
  },

  async getOnboardingSession(
    scope: BrandScope,
    sessionId: string
  ): Promise<OnboardingSessionDetailView> {
    const res = await apiClient.get<OnboardingSessionDetailView>(
      API_ENDPOINTS.ONBOARDING.SESSION(scope.orgId, scope.workspaceId, scope.brandId, sessionId)
    );
    return res.data;
  },

  async addOnboardingSource(
    scope: BrandScope,
    sessionId: string,
    payload: { url?: string; assetId?: string; connectionId?: string }
  ): Promise<OnboardingSourceView> {
    const res = await apiClient.post<OnboardingSourceView>(
      API_ENDPOINTS.ONBOARDING.SOURCES(scope.orgId, scope.workspaceId, scope.brandId, sessionId),
      payload
    );
    return res.data;
  },

  async uploadOnboardingFile(
    scope: BrandScope,
    sessionId: string,
    file: File,
    title?: string
  ): Promise<OnboardingSourceView> {
    const formData = new FormData();
    formData.append('file', file);
    if (title?.trim()) {
      formData.append('title', title.trim());
    }
    const res = await apiClient.post<OnboardingSourceView>(
      API_ENDPOINTS.ONBOARDING.SOURCE_UPLOAD(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        sessionId
      ),
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return res.data;
  },

  async skipOnboardingSource(
    scope: BrandScope,
    sessionId: string,
    sourceId: string,
    reason?: string
  ): Promise<OnboardingSourceView> {
    const res = await apiClient.post<OnboardingSourceView>(
      API_ENDPOINTS.ONBOARDING.SOURCE_SKIP(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        sessionId,
        sourceId
      ),
      reason ? { reason } : {}
    );
    return res.data;
  },

  async retryOnboardingSource(
    scope: BrandScope,
    sessionId: string,
    sourceId: string
  ): Promise<OnboardingSourceView> {
    const res = await apiClient.post<OnboardingSourceView>(
      API_ENDPOINTS.ONBOARDING.SOURCE_RETRY(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        sessionId,
        sourceId
      ),
      {}
    );
    return res.data;
  },

  async triggerAnalysis(scope: BrandScope, sessionId: string): Promise<TriggerAnalysisResult> {
    const res = await apiClient.post<TriggerAnalysisResult>(
      API_ENDPOINTS.ONBOARDING.ANALYZE(scope.orgId, scope.workspaceId, scope.brandId, sessionId),
      {},
      withIdempotencyKey()
    );
    return res.data;
  },

  // ---- Brand Brain Review ----
  async getCurrentApproved(scope: BrandScope): Promise<ApprovedBrandBrainSnapshot> {
    const res = await apiClient.get<ApprovedBrandBrainSnapshot>(
      API_ENDPOINTS.BRAND_BRAIN.CURRENT(scope.orgId, scope.workspaceId, scope.brandId)
    );
    return res.data;
  },

  async listVersions(scope: BrandScope): Promise<BrandBrainVersionSummaryView[]> {
    const res = await apiClient.get<BrandBrainVersionSummaryView[]>(
      API_ENDPOINTS.BRAND_BRAIN.VERSIONS(scope.orgId, scope.workspaceId, scope.brandId)
    );
    return res.data;
  },

  async createDraftFromVersion(
    scope: BrandScope,
    sourceVersionId?: string
  ): Promise<BrandBrainVersionDetailView> {
    const res = await apiClient.post<BrandBrainVersionDetailView>(
      API_ENDPOINTS.BRAND_BRAIN.CREATE_DRAFT(scope.orgId, scope.workspaceId, scope.brandId),
      sourceVersionId ? { sourceVersionId } : {}
    );
    return res.data;
  },

  async getVersionDetail(
    scope: BrandScope,
    versionId: string
  ): Promise<BrandBrainVersionDetailView> {
    const res = await apiClient.get<BrandBrainVersionDetailView>(
      API_ENDPOINTS.BRAND_BRAIN.VERSION(scope.orgId, scope.workspaceId, scope.brandId, versionId)
    );
    return res.data;
  },

  async getChangeHistory(
    scope: BrandScope,
    versionId: string
  ): Promise<BrandBrainChangeEventView[]> {
    const res = await apiClient.get<BrandBrainChangeEventView[]>(
      API_ENDPOINTS.BRAND_BRAIN.HISTORY(scope.orgId, scope.workspaceId, scope.brandId, versionId)
    );
    return res.data;
  },

  async diffVersions(
    scope: BrandScope,
    targetVersionId: string,
    baseVersionId?: string | null
  ): Promise<BrandBrainDiffView> {
    const res = await apiClient.get<BrandBrainDiffView>(
      API_ENDPOINTS.BRAND_BRAIN.DIFF(scope.orgId, scope.workspaceId, scope.brandId),
      {
        params: {
          targetVersionId,
          ...(baseVersionId ? { baseVersionId } : {}),
        },
      }
    );
    return res.data;
  },

  async confirmOrEditAttribute(
    scope: BrandScope,
    versionId: string,
    attributeId: string,
    payload: {
      valueJson?: Record<string, unknown>;
      reason?: string;
      expectedLockVersion: number;
    }
  ): Promise<BrandBrainAttributeView> {
    const res = await apiClient.patch<BrandBrainAttributeView>(
      API_ENDPOINTS.BRAND_BRAIN.ATTRIBUTE(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        versionId,
        attributeId
      ),
      payload
    );
    return res.data;
  },

  async rejectAttribute(
    scope: BrandScope,
    versionId: string,
    attributeId: string,
    payload: { reason?: string; expectedLockVersion: number }
  ): Promise<BrandBrainAttributeView> {
    const res = await apiClient.post<BrandBrainAttributeView>(
      API_ENDPOINTS.BRAND_BRAIN.ATTRIBUTE_REJECT(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        versionId,
        attributeId
      ),
      payload
    );
    return res.data;
  },

  async resolveAttributeProposal(
    scope: BrandScope,
    versionId: string,
    attributeId: string,
    payload: { decision: ProposalDecision; reason?: string; expectedLockVersion: number }
  ): Promise<BrandBrainAttributeView> {
    const res = await apiClient.post<BrandBrainAttributeView>(
      API_ENDPOINTS.BRAND_BRAIN.ATTRIBUTE_PROPOSAL(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        versionId,
        attributeId
      ),
      payload
    );
    return res.data;
  },

  async confirmOrEditProduct(
    scope: BrandScope,
    versionId: string,
    productId: string,
    payload: {
      name?: string;
      sku?: string;
      category?: string;
      priceText?: string;
      currency?: string;
      description?: string;
      benefits?: string[];
      productUrl?: string;
      reason?: string;
      expectedLockVersion: number;
    }
  ): Promise<BrandProductProfileView> {
    const res = await apiClient.patch<BrandProductProfileView>(
      API_ENDPOINTS.BRAND_BRAIN.PRODUCT(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        versionId,
        productId
      ),
      payload
    );
    return res.data;
  },

  async rejectProduct(
    scope: BrandScope,
    versionId: string,
    productId: string,
    payload: { reason?: string; expectedLockVersion: number }
  ): Promise<BrandProductProfileView> {
    const res = await apiClient.post<BrandProductProfileView>(
      API_ENDPOINTS.BRAND_BRAIN.PRODUCT_REJECT(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        versionId,
        productId
      ),
      payload
    );
    return res.data;
  },

  async resolveProductProposal(
    scope: BrandScope,
    versionId: string,
    productId: string,
    payload: { decision: ProposalDecision; reason?: string; expectedLockVersion: number }
  ): Promise<BrandProductProfileView> {
    const res = await apiClient.post<BrandProductProfileView>(
      API_ENDPOINTS.BRAND_BRAIN.PRODUCT_PROPOSAL(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        versionId,
        productId
      ),
      payload
    );
    return res.data;
  },

  async confirmAllSourceVerified(
    scope: BrandScope,
    versionId: string
  ): Promise<BrandBrainVersionDetailView> {
    const res = await apiClient.post<BrandBrainVersionDetailView>(
      API_ENDPOINTS.BRAND_BRAIN.CONFIRM_ALL_SOURCE_VERIFIED(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        versionId
      ),
      {}
    );
    return res.data;
  },

  async approveVersion(
    scope: BrandScope,
    versionId: string,
    expectedLockVersion: number
  ): Promise<BrandBrainVersionDetailView> {
    const res = await apiClient.post<BrandBrainVersionDetailView>(
      API_ENDPOINTS.BRAND_BRAIN.APPROVE(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        versionId
      ),
      { expectedLockVersion }
    );
    return res.data;
  },

  async triggerRescan(
    scope: BrandScope,
    payload?: { sessionId?: string; urls?: string[] }
  ): Promise<TriggerAnalysisResult> {
    const res = await apiClient.post<TriggerAnalysisResult>(
      API_ENDPOINTS.BRAND_BRAIN.RESCAN(scope.orgId, scope.workspaceId, scope.brandId),
      payload ?? {},
      withIdempotencyKey()
    );
    return res.data;
  },

  async manualSetup(
    scope: BrandScope,
    payload: ManualSetupPayload
  ): Promise<BrandBrainVersionDetailView> {
    const res = await apiClient.post<BrandBrainVersionDetailView>(
      API_ENDPOINTS.BRAND_BRAIN.MANUAL_SETUP(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async directEdit(
    scope: BrandScope,
    payload: DirectEditPayload
  ): Promise<BrandBrainVersionDetailView> {
    const res = await apiClient.post<BrandBrainVersionDetailView>(
      API_ENDPOINTS.BRAND_BRAIN.DIRECT_EDIT(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  // ---- First Creative ----
  async listFirstCreatives(
    scope: BrandScope,
    page = 0,
    size = 20
  ): Promise<PageResponse<FirstCreativeProposalView>> {
    const res = await apiClient.get<PageResponse<FirstCreativeProposalView>>(
      API_ENDPOINTS.FIRST_CREATIVE.LIST(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async getFirstCreative(
    scope: BrandScope,
    proposalId: string
  ): Promise<FirstCreativeProposalView> {
    const res = await apiClient.get<FirstCreativeProposalView>(
      API_ENDPOINTS.FIRST_CREATIVE.DETAIL(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        proposalId
      )
    );
    return res.data;
  },

  async createFirstCreativeProposal(
    scope: BrandScope,
    payload: {
      sessionId?: string;
      targetChannel: string;
      creativeType: string;
      objective?: string;
      focusProductId?: string;
    }
  ): Promise<CreateProposalResult> {
    const res = await apiClient.post<CreateProposalResult>(
      API_ENDPOINTS.FIRST_CREATIVE.LIST(scope.orgId, scope.workspaceId, scope.brandId),
      payload,
      withIdempotencyKey()
    );
    return res.data;
  },

  async confirmFirstCreativePreview(
    scope: BrandScope,
    proposalId: string
  ): Promise<ConfirmPreviewResult> {
    const res = await apiClient.post<ConfirmPreviewResult>(
      API_ENDPOINTS.FIRST_CREATIVE.CONFIRM_PREVIEW(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        proposalId
      ),
      {},
      withIdempotencyKey()
    );
    return res.data;
  },

  async getAssetDownloadUrl(
    scope: BrandScope,
    assetId: string
  ): Promise<{ downloadUrl: string; expiresInSeconds?: number }> {
    const res = await apiClient.get<{ downloadUrl: string; expiresInSeconds?: number }>(
      API_ENDPOINTS.ASSETS.DOWNLOAD_URL(scope.orgId, scope.workspaceId, scope.brandId, assetId)
    );
    return res.data;
  },
};
