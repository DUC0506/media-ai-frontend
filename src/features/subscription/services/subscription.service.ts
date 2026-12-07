import { apiClient } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type {
  OrganizationSubscriptionView,
  PlanCatalogView,
  UsageCreditsView,
} from '../types/subscription.types';

export const subscriptionService = {
  async listPlans(): Promise<PlanCatalogView[]> {
    const response = await apiClient.get<PlanCatalogView[]>(API_ENDPOINTS.SUBSCRIPTION.PLANS);
    return response.data;
  },

  async getOrganizationSubscription(orgId: string): Promise<OrganizationSubscriptionView> {
    const response = await apiClient.get<OrganizationSubscriptionView>(
      API_ENDPOINTS.SUBSCRIPTION.BY_ORG(orgId)
    );
    return response.data;
  },

  async changePlan(orgId: string, targetPlanCode: string): Promise<OrganizationSubscriptionView> {
    const response = await apiClient.post<OrganizationSubscriptionView>(
      API_ENDPOINTS.SUBSCRIPTION.CHANGE_PLAN(orgId),
      { targetPlanCode }
    );
    return response.data;
  },

  async getUsageCredits(orgId: string, page = 0, size = 10): Promise<UsageCreditsView> {
    const response = await apiClient.get<UsageCreditsView>(
      API_ENDPOINTS.SUBSCRIPTION.CREDITS(orgId),
      { params: { page, size } }
    );
    return response.data;
  },
};
