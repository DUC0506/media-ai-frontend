import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { apiClient } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { PageResponse } from '@/types/common.types';
import type {
  IngestFeedbackBatchPayload,
  VocContentOpportunity,
  VocConvertToBriefResult,
  VocIngestionBatch,
  VocInsight,
  VocTopicCluster,
} from '../types/voc.types';

export const vocService = {
  async ingestFeedbackBatch(
    scope: BrandScope,
    payload: IngestFeedbackBatchPayload
  ): Promise<VocIngestionBatch> {
    const res = await apiClient.post<VocIngestionBatch>(
      API_ENDPOINTS.VOC.FEEDBACK(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async listBatches(scope: BrandScope, page = 0, size = 20): Promise<PageResponse<VocIngestionBatch>> {
    const res = await apiClient.get<PageResponse<VocIngestionBatch>>(
      API_ENDPOINTS.VOC.BATCHES(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async startAnalysisRun(scope: BrandScope): Promise<{ id: string; status: string }> {
    const res = await apiClient.post<{ id: string; status: string }>(
      API_ENDPOINTS.VOC.ANALYSIS_RUNS(scope.orgId, scope.workspaceId, scope.brandId),
      {}
    );
    return res.data;
  },

  async listClusters(scope: BrandScope, page = 0, size = 20): Promise<PageResponse<VocTopicCluster>> {
    const res = await apiClient.get<PageResponse<VocTopicCluster>>(
      API_ENDPOINTS.VOC.CLUSTERS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async listInsights(scope: BrandScope, page = 0, size = 20): Promise<PageResponse<VocInsight>> {
    const res = await apiClient.get<PageResponse<VocInsight>>(
      API_ENDPOINTS.VOC.INSIGHTS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async generateOpportunities(
    scope: BrandScope,
    insightId: string
  ): Promise<VocContentOpportunity[]> {
    const res = await apiClient.post<VocContentOpportunity[]>(
      API_ENDPOINTS.VOC.INSIGHT_OPPORTUNITIES(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        insightId
      )
    );
    return res.data;
  },

  async listOpportunities(
    scope: BrandScope,
    page = 0,
    size = 20
  ): Promise<PageResponse<VocContentOpportunity>> {
    const res = await apiClient.get<PageResponse<VocContentOpportunity>>(
      API_ENDPOINTS.VOC.OPPORTUNITIES(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async dismissOpportunity(scope: BrandScope, oppId: string): Promise<VocContentOpportunity> {
    const res = await apiClient.post<VocContentOpportunity>(
      API_ENDPOINTS.VOC.OPPORTUNITY_DISMISS(scope.orgId, scope.workspaceId, scope.brandId, oppId)
    );
    return res.data;
  },

  async convertToBrief(
    scope: BrandScope,
    oppId: string,
    payload: { targetCampaignId?: string; newCampaignName?: string; acknowledgeStaleEvidence?: boolean }
  ): Promise<VocConvertToBriefResult> {
    const res = await apiClient.post<VocConvertToBriefResult>(
      API_ENDPOINTS.VOC.OPPORTUNITY_CONVERT(scope.orgId, scope.workspaceId, scope.brandId, oppId),
      payload
    );
    return res.data;
  },
};
