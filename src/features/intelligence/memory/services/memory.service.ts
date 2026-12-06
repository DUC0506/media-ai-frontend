import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { apiClient } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { PageResponse } from '@/types/common.types';
import type {
  BrandDiversitySnapshot,
  BrandMemoryAuditEvent,
  BrandMemoryItem,
  BrandMemorySettings,
  ComputeEffectivenessRequest,
  ContextPreviewResult,
  CreateMemoryItemRequest,
  CreativeSimilarityCheck,
  MemoryContextSnapshot,
  MemoryEffectivenessSnapshot,
  MemoryLearningSignal,
  MemoryLifecycleStatus,
  MemoryRetentionPurgeRun,
  MemoryRuleSuggestion,
  PreviewContextRequest,
  PromoteRuleSuggestionResult,
  ReusableAssetRecommendation,
  RevisionPatternSummary,
  SimilarityCheckResult,
  UpdateMemorySettingsRequest,
} from '../types/memory.types';

export const memoryService = {
  async listItems(
    scope: BrandScope,
    lifecycleStatus?: MemoryLifecycleStatus,
    page = 0,
    size = 20
  ): Promise<PageResponse<BrandMemoryItem>> {
    const res = await apiClient.get<PageResponse<BrandMemoryItem>>(
      API_ENDPOINTS.MEMORY.ITEMS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { lifecycleStatus, page, size } }
    );
    return res.data;
  },

  async createCandidate(
    scope: BrandScope,
    payload: CreateMemoryItemRequest
  ): Promise<BrandMemoryItem> {
    const res = await apiClient.post<BrandMemoryItem>(
      API_ENDPOINTS.MEMORY.ITEMS(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async confirmItem(scope: BrandScope, itemId: string, reason?: string): Promise<BrandMemoryItem> {
    const res = await apiClient.post<BrandMemoryItem>(
      API_ENDPOINTS.MEMORY.ITEM_ACTION(scope.orgId, scope.workspaceId, scope.brandId, itemId, 'confirm'),
      reason ? { reason } : {}
    );
    return res.data;
  },

  async rejectItem(scope: BrandScope, itemId: string, reason?: string): Promise<BrandMemoryItem> {
    const res = await apiClient.post<BrandMemoryItem>(
      API_ENDPOINTS.MEMORY.ITEM_ACTION(scope.orgId, scope.workspaceId, scope.brandId, itemId, 'reject'),
      reason ? { reason } : {}
    );
    return res.data;
  },

  async deprecateItem(
    scope: BrandScope,
    itemId: string,
    reason?: string
  ): Promise<BrandMemoryItem> {
    const res = await apiClient.post<BrandMemoryItem>(
      API_ENDPOINTS.MEMORY.ITEM_ACTION(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        itemId,
        'deprecate'
      ),
      reason ? { reason } : {}
    );
    return res.data;
  },

  async deleteItem(scope: BrandScope, itemId: string, reason?: string): Promise<BrandMemoryItem> {
    const res = await apiClient.delete<BrandMemoryItem>(
      API_ENDPOINTS.MEMORY.ITEM_BY_ID(scope.orgId, scope.workspaceId, scope.brandId, itemId),
      { params: reason ? { reason } : undefined }
    );
    return res.data;
  },

  async updateLegalHold(
    scope: BrandScope,
    itemId: string,
    legalHold: boolean,
    reason?: string
  ): Promise<BrandMemoryItem> {
    const res = await apiClient.put<BrandMemoryItem>(
      API_ENDPOINTS.MEMORY.ITEM_LEGAL_HOLD(scope.orgId, scope.workspaceId, scope.brandId, itemId),
      { legalHold, reason }
    );
    return res.data;
  },

  async getSettings(scope: BrandScope): Promise<BrandMemorySettings> {
    const res = await apiClient.get<BrandMemorySettings>(
      API_ENDPOINTS.MEMORY.SETTINGS(scope.orgId, scope.workspaceId, scope.brandId)
    );
    return res.data;
  },

  async updateSettings(
    scope: BrandScope,
    payload: UpdateMemorySettingsRequest
  ): Promise<BrandMemorySettings> {
    const res = await apiClient.put<BrandMemorySettings>(
      API_ENDPOINTS.MEMORY.SETTINGS(scope.orgId, scope.workspaceId, scope.brandId),
      { ...payload, crossBrandSharingAllowed: false }
    );
    return res.data;
  },

  async listAuditEvents(
    scope: BrandScope,
    page = 0,
    size = 20
  ): Promise<PageResponse<BrandMemoryAuditEvent>> {
    const res = await apiClient.get<PageResponse<BrandMemoryAuditEvent>>(
      API_ENDPOINTS.MEMORY.AUDIT_EVENTS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async previewContext(
    scope: BrandScope,
    payload: PreviewContextRequest
  ): Promise<ContextPreviewResult> {
    const res = await apiClient.post<ContextPreviewResult>(
      API_ENDPOINTS.MEMORY.CONTEXT_PREVIEW(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async listContextSnapshots(
    scope: BrandScope,
    page = 0,
    size = 20
  ): Promise<PageResponse<MemoryContextSnapshot>> {
    const res = await apiClient.get<PageResponse<MemoryContextSnapshot>>(
      API_ENDPOINTS.MEMORY.CONTEXT_SNAPSHOTS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async listSignals(
    scope: BrandScope,
    page = 0,
    size = 20
  ): Promise<PageResponse<MemoryLearningSignal>> {
    const res = await apiClient.get<PageResponse<MemoryLearningSignal>>(
      API_ENDPOINTS.MEMORY.SIGNALS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async listRevisionPatterns(
    scope: BrandScope,
    page = 0,
    size = 20
  ): Promise<PageResponse<RevisionPatternSummary>> {
    const res = await apiClient.get<PageResponse<RevisionPatternSummary>>(
      API_ENDPOINTS.MEMORY.REVISION_PATTERNS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async listRuleSuggestions(
    scope: BrandScope,
    page = 0,
    size = 20
  ): Promise<PageResponse<MemoryRuleSuggestion>> {
    const res = await apiClient.get<PageResponse<MemoryRuleSuggestion>>(
      API_ENDPOINTS.MEMORY.RULE_SUGGESTIONS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async promoteRuleSuggestion(
    scope: BrandScope,
    suggestionId: string
  ): Promise<PromoteRuleSuggestionResult> {
    const res = await apiClient.post<PromoteRuleSuggestionResult>(
      API_ENDPOINTS.MEMORY.RULE_SUGGESTION_ACTION(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        suggestionId,
        'promote'
      ),
      { mandatory: false, locale: 'vi-VN' }
    );
    return res.data;
  },

  async dismissRuleSuggestion(
    scope: BrandScope,
    suggestionId: string,
    reason?: string
  ): Promise<MemoryRuleSuggestion> {
    const res = await apiClient.post<MemoryRuleSuggestion>(
      API_ENDPOINTS.MEMORY.RULE_SUGGESTION_ACTION(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        suggestionId,
        'dismiss'
      ),
      reason ? { reason } : {}
    );
    return res.data;
  },

  async checkSimilarity(
    scope: BrandScope,
    contentText: string,
    targetType = 'CONTENT_DRAFT'
  ): Promise<SimilarityCheckResult> {
    const res = await apiClient.post<SimilarityCheckResult>(
      API_ENDPOINTS.MEMORY.SIMILARITY_CHECK(scope.orgId, scope.workspaceId, scope.brandId),
      { targetType, contentText, persistEmbedding: true }
    );
    return res.data;
  },

  async listSimilarityChecks(scope: BrandScope, limit = 10): Promise<CreativeSimilarityCheck[]> {
    const res = await apiClient.get<CreativeSimilarityCheck[]>(
      API_ENDPOINTS.MEMORY.SIMILARITY_CHECKS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { limit } }
    );
    return res.data;
  },

  async getLatestDiversity(scope: BrandScope): Promise<BrandDiversitySnapshot | null> {
    const res = await apiClient.get<BrandDiversitySnapshot | null>(
      API_ENDPOINTS.MEMORY.DIVERSITY_LATEST(scope.orgId, scope.workspaceId, scope.brandId)
    );
    return res.data;
  },

  async listReusableAssets(scope: BrandScope, limit = 10): Promise<ReusableAssetRecommendation[]> {
    const res = await apiClient.get<ReusableAssetRecommendation[]>(
      API_ENDPOINTS.MEMORY.REUSABLE_ASSETS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { limit } }
    );
    return res.data;
  },

  async getLatestEffectiveness(scope: BrandScope): Promise<MemoryEffectivenessSnapshot | null> {
    const res = await apiClient.get<MemoryEffectivenessSnapshot | null>(
      API_ENDPOINTS.MEMORY.EFFECTIVENESS_LATEST(scope.orgId, scope.workspaceId, scope.brandId)
    );
    return res.data;
  },

  async computeEffectiveness(
    scope: BrandScope,
    payload: ComputeEffectivenessRequest
  ): Promise<MemoryEffectivenessSnapshot> {
    const res = await apiClient.post<MemoryEffectivenessSnapshot>(
      API_ENDPOINTS.MEMORY.EFFECTIVENESS_SNAPSHOTS(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async listPurgeRuns(scope: BrandScope, limit = 10): Promise<MemoryRetentionPurgeRun[]> {
    const res = await apiClient.get<MemoryRetentionPurgeRun[]>(
      API_ENDPOINTS.MEMORY.RETENTION_PURGE_RUNS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { limit } }
    );
    return res.data;
  },

  async triggerPurgeRun(
    scope: BrandScope,
    dryRun = true,
    triggerReason = 'MANUAL_UI_DRY_RUN'
  ): Promise<MemoryRetentionPurgeRun> {
    const res = await apiClient.post<MemoryRetentionPurgeRun>(
      API_ENDPOINTS.MEMORY.RETENTION_PURGE_RUNS(scope.orgId, scope.workspaceId, scope.brandId),
      { dryRun, triggerReason, batchSize: 100 }
    );
    return res.data;
  },
};
