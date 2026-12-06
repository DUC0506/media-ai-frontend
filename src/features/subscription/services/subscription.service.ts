import { apiClient } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type {
  OrganizationSubscriptionView,
  UsageCreditsView,
} from '../types/subscription.types';

export const subscriptionService = {
  async getOrganizationSubscription(orgId: string): Promise<OrganizationSubscriptionView> {
    const response = await apiClient.get<OrganizationSubscriptionView>(
      API_ENDPOINTS.SUBSCRIPTION.BY_ORG(orgId)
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
