import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { apiClient } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type {
  ApproveContentPlanPayload,
  BrandContentOperationView,
  ContentPlanDetailView,
  ContentPlanItemView,
  GenerateContentPlanPayload,
  UpsertPlanItemPayload,
} from '../types/content-plan.types';

export const contentPlanService = {
  async listPlans(scope: BrandScope, campaignId: string): Promise<ContentPlanDetailView[]> {
    const res = await apiClient.get<ContentPlanDetailView[]>(
      API_ENDPOINTS.CAMPAIGNS.CONTENT_PLANS(scope.orgId, scope.workspaceId, scope.brandId, campaignId)
    );
    return res.data;
  },

  async generatePlan(
    scope: BrandScope,
    campaignId: string,
    payload: GenerateContentPlanPayload
  ): Promise<ContentPlanDetailView> {
    const res = await apiClient.post<ContentPlanDetailView>(
      API_ENDPOINTS.CAMPAIGNS.CONTENT_PLAN_GENERATE(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId
      ),
      payload
    );
    return res.data;
  },

  async updateItem(
    scope: BrandScope,
    campaignId: string,
    planId: string,
    itemId: string,
    payload: UpsertPlanItemPayload
  ): Promise<ContentPlanItemView> {
    const res = await apiClient.put<ContentPlanItemView>(
      API_ENDPOINTS.CAMPAIGNS.CONTENT_PLAN_ITEM_BY_ID(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId,
        planId,
        itemId
      ),
      payload
    );
    return res.data;
  },

  async linkCreative(
    scope: BrandScope,
    campaignId: string,
    planId: string,
    itemId: string,
    payload: { creativeItemId: string; visualItemId?: string | null }
  ): Promise<ContentPlanItemView> {
    const res = await apiClient.post<ContentPlanItemView>(
      API_ENDPOINTS.CAMPAIGNS.CONTENT_PLAN_ITEM_LINK_CREATIVE(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId,
        planId,
        itemId
      ),
      payload
    );
    return res.data;
  },

  async retryItem(
    scope: BrandScope,
    campaignId: string,
    planId: string,
    itemId: string
  ): Promise<ContentPlanItemView> {
    const res = await apiClient.post<ContentPlanItemView>(
      API_ENDPOINTS.CAMPAIGNS.CONTENT_PLAN_ITEM_RETRY(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId,
        planId,
        itemId
      )
    );
    return res.data;
  },

  async deleteItem(
    scope: BrandScope,
    campaignId: string,
    planId: string,
    itemId: string
  ): Promise<void> {
    await apiClient.delete(
      API_ENDPOINTS.CAMPAIGNS.CONTENT_PLAN_ITEM_BY_ID(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId,
        planId,
        itemId
      )
    );
  },

  async approvePlan(
    scope: BrandScope,
    campaignId: string,
    planId: string,
    payload: ApproveContentPlanPayload
  ): Promise<ContentPlanDetailView> {
    const res = await apiClient.post<ContentPlanDetailView>(
      API_ENDPOINTS.CAMPAIGNS.CONTENT_PLAN_APPROVE(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId,
        planId
      ),
      payload
    );
    return res.data;
  },

  async producePlan(
    scope: BrandScope,
    campaignId: string,
    planId: string
  ): Promise<ContentPlanDetailView> {
    const res = await apiClient.post<ContentPlanDetailView>(
      API_ENDPOINTS.CAMPAIGNS.CONTENT_PLAN_PRODUCE(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId,
        planId
      )
    );
    return res.data;
  },

  async generateNextCycle(
    scope: BrandScope,
    campaignId: string,
    planId: string
  ): Promise<ContentPlanDetailView> {
    const res = await apiClient.post<ContentPlanDetailView>(
      API_ENDPOINTS.CAMPAIGNS.CONTENT_PLAN_NEXT_CYCLE(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        campaignId,
        planId
      )
    );
    return res.data;
  },

  async listBrandContentOperations(scope: BrandScope): Promise<BrandContentOperationView[]> {
    const res = await apiClient.get<BrandContentOperationView[]>(
      API_ENDPOINTS.CAMPAIGNS.BRAND_CONTENT_OPERATIONS(scope.orgId, scope.workspaceId, scope.brandId)
    );
    return res.data;
  },
};
