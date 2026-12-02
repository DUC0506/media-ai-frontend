import { envConfig } from '@/config/env.config';
import { apiClient } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { HealthStatus } from '../types/health.types';

export const healthService = {
  async check(): Promise<HealthStatus> {
    const response = await apiClient.get<HealthStatus>(API_ENDPOINTS.HEALTH, {
      baseURL: envConfig.apiOrigin,
    });
    return response.data;
  },
};
