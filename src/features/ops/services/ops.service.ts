import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { apiClient } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { PageResponse } from '@/types/common.types';
import type {
  DigestApprovalResult,
  GenerateReportPayload,
  OpsProgressReport,
  WeeklyApprovalStreak,
  WeeklyPlanDigest,
} from '../types/ops.types';

export const opsService = {
  async listReports(
    scope: BrandScope,
    page = 0,
    size = 20
  ): Promise<PageResponse<OpsProgressReport>> {
    const res = await apiClient.get<PageResponse<OpsProgressReport>>(
      API_ENDPOINTS.OPS.REPORTS(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async generateReport(
    scope: BrandScope,
    payload: GenerateReportPayload
  ): Promise<OpsProgressReport> {
    const res = await apiClient.post<OpsProgressReport>(
      API_ENDPOINTS.OPS.REPORTS(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async getCurrentWeeklyDigest(scope: BrandScope): Promise<WeeklyPlanDigest> {
    const res = await apiClient.get<WeeklyPlanDigest>(
      API_ENDPOINTS.OPS.WEEKLY_DIGEST_CURRENT(scope.orgId, scope.workspaceId, scope.brandId)
    );
    return res.data;
  },

  async approveWeeklyDigest(
    scope: BrandScope,
    digestId: string
  ): Promise<DigestApprovalResult> {
    const res = await apiClient.post<DigestApprovalResult>(
      API_ENDPOINTS.OPS.WEEKLY_DIGEST_APPROVE(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        digestId
      )
    );
    return res.data;
  },

  async getApprovalStreak(scope: BrandScope): Promise<WeeklyApprovalStreak> {
    const res = await apiClient.get<WeeklyApprovalStreak>(
      API_ENDPOINTS.OPS.WEEKLY_STREAK(scope.orgId, scope.workspaceId, scope.brandId)
    );
    return res.data;
  },
};
