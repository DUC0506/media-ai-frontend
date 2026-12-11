import type { AuditLogEntry } from '@/features/settings/audit-logs/types/audit-logs.types';
import { apiClient, generateRequestId, withIdempotencyKey } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { PageResponse } from '@/types/common.types';
import type {
  AdjustCreditsRequest,
  AdminGovernanceRuleView,
  AdminOrganizationView,
  AdminPlanCatalogView,
  AdminPlanQuotaLimit,
  AdminUserView,
  AiProviderProfile,
  ChangeOrgPlanRequest,
  EntityStatus,
  JobDeadLetter,
  MarketPolicyApprovalStatus,
  MarketSourcePolicy,
  PendingBrandBrainProposal,
  ReconcileStudioRequest,
  ResolveBrandBrainRequest,
  ResolveVocUncertainRequest,
  UpdateAiProviderRequest,
  UpdatePlanQuotaRequest,
  UpsertEntitlementOverrideRequest,
  UpsertMarketPolicyRequest,
  UpsertQuotaOverrideRequest,
  UserStatus,
} from '../types/admin.types';

export const adminService = {
  async listPlans(): Promise<AdminPlanCatalogView[]> {
    const res = await apiClient.get<AdminPlanCatalogView[]>(API_ENDPOINTS.ADMIN.PLANS);
    return res.data;
  },

  async updatePlanQuota(
    planId: string,
    payload: UpdatePlanQuotaRequest
  ): Promise<AdminPlanQuotaLimit> {
    const res = await apiClient.put<AdminPlanQuotaLimit>(
      API_ENDPOINTS.ADMIN.PLAN_QUOTAS(planId),
      payload
    );
    return res.data;
  },

  async changeOrganizationPlan(orgId: string, payload: ChangeOrgPlanRequest): Promise<void> {
    await apiClient.put(API_ENDPOINTS.ADMIN.ORG_PLAN(orgId), payload);
  },

  async listOrganizations(page = 0, size = 20): Promise<PageResponse<AdminOrganizationView>> {
    const res = await apiClient.get<PageResponse<AdminOrganizationView>>(
      API_ENDPOINTS.ADMIN.ORGANIZATIONS,
      { params: { page, size } }
    );
    return res.data;
  },

  async updateOrganizationStatus(
    orgId: string,
    status: EntityStatus
  ): Promise<AdminOrganizationView> {
    const res = await apiClient.patch<AdminOrganizationView>(
      API_ENDPOINTS.ADMIN.ORG_STATUS(orgId),
      { status }
    );
    return res.data;
  },

  async upsertQuotaOverride(orgId: string, payload: UpsertQuotaOverrideRequest): Promise<void> {
    await apiClient.put(API_ENDPOINTS.ADMIN.ORG_QUOTAS(orgId), payload);
  },

  async upsertEntitlementOverride(
    orgId: string,
    payload: UpsertEntitlementOverrideRequest
  ): Promise<void> {
    await apiClient.put(API_ENDPOINTS.ADMIN.ORG_ENTITLEMENTS(orgId), payload);
  },

  async adjustCredits(orgId: string, payload: AdjustCreditsRequest): Promise<void> {
    await apiClient.post(API_ENDPOINTS.ADMIN.ORG_CREDITS_ADJUST(orgId), {
      ...payload,
      idempotencyKey: payload.idempotencyKey ?? generateRequestId(),
    });
  },

  async listUsers(page = 0, size = 20): Promise<PageResponse<AdminUserView>> {
    const res = await apiClient.get<PageResponse<AdminUserView>>(API_ENDPOINTS.ADMIN.USERS, {
      params: { page, size },
    });
    return res.data;
  },

  async updateUserStatus(userId: string, status: UserStatus): Promise<AdminUserView> {
    const res = await apiClient.patch<AdminUserView>(API_ENDPOINTS.ADMIN.USER_STATUS(userId), {
      status,
    });
    return res.data;
  },

  async listAiProviders(): Promise<AiProviderProfile[]> {
    const res = await apiClient.get<AiProviderProfile[]>(API_ENDPOINTS.ADMIN.AI_PROVIDERS);
    return res.data;
  },

  async updateAiProvider(
    profileId: string,
    payload: UpdateAiProviderRequest
  ): Promise<AiProviderProfile> {
    const res = await apiClient.patch<AiProviderProfile>(
      API_ENDPOINTS.ADMIN.AI_PROVIDER_BY_ID(profileId),
      payload
    );
    return res.data;
  },

  async listDeadLetters(page = 0, size = 20): Promise<PageResponse<JobDeadLetter>> {
    const res = await apiClient.get<PageResponse<JobDeadLetter>>(API_ENDPOINTS.ADMIN.DEAD_LETTERS, {
      params: { page, size },
    });
    return res.data;
  },

  async listAuditLogs(
    filter: { organizationId?: string; action?: string } = {},
    page = 0,
    size = 20
  ): Promise<PageResponse<AuditLogEntry>> {
    const res = await apiClient.get<PageResponse<AuditLogEntry>>(API_ENDPOINTS.ADMIN.AUDIT_LOGS, {
      params: {
        organizationId: filter.organizationId?.trim() || undefined,
        action: filter.action?.trim() || undefined,
        page,
        size,
      },
    });
    return res.data;
  },

  async listBrandBrainReconciliations(
    page = 0,
    size = 20
  ): Promise<PageResponse<PendingBrandBrainProposal>> {
    const res = await apiClient.get<PageResponse<PendingBrandBrainProposal>>(
      API_ENDPOINTS.ADMIN.BRAND_BRAIN_RECONCILIATIONS,
      { params: { page, size } }
    );
    return res.data;
  },

  async resolveBrandBrainReconciliation(
    proposalId: string,
    payload: ResolveBrandBrainRequest
  ): Promise<PendingBrandBrainProposal> {
    const res = await apiClient.post<PendingBrandBrainProposal>(
      API_ENDPOINTS.ADMIN.BRAND_BRAIN_RESOLVE(proposalId),
      payload
    );
    return res.data;
  },

  async reconcileStudioReservation(
    reservationId: string,
    payload: ReconcileStudioRequest
  ): Promise<unknown> {
    const res = await apiClient.post(
      API_ENDPOINTS.ADMIN.STUDIO_RECONCILE(reservationId),
      payload
    );
    return res.data;
  },

  async resolveVocUncertainAttempt(
    runId: string,
    attemptId: string,
    payload: ResolveVocUncertainRequest
  ): Promise<unknown> {
    const res = await apiClient.post(
      API_ENDPOINTS.ADMIN.VOC_RESOLVE_UNCERTAIN(runId, attemptId),
      payload,
      withIdempotencyKey()
    );
    return res.data;
  },

  async listMarketPolicies(): Promise<MarketSourcePolicy[]> {
    const res = await apiClient.get<MarketSourcePolicy[]>(
      API_ENDPOINTS.ADMIN.MARKET_SOURCE_POLICIES
    );
    return res.data;
  },

  async upsertMarketPolicy(payload: UpsertMarketPolicyRequest): Promise<MarketSourcePolicy> {
    const res = await apiClient.post<MarketSourcePolicy>(
      API_ENDPOINTS.ADMIN.MARKET_SOURCE_POLICIES,
      payload
    );
    return res.data;
  },

  async updateMarketPolicyStatus(
    policyId: string,
    approvalStatus: MarketPolicyApprovalStatus
  ): Promise<MarketSourcePolicy> {
    const res = await apiClient.patch<MarketSourcePolicy>(
      API_ENDPOINTS.ADMIN.MARKET_POLICY_STATUS(policyId),
      { approvalStatus }
    );
    return res.data;
  },

  async listGovernanceRules(): Promise<AdminGovernanceRuleView[]> {
    const res = await apiClient.get<AdminGovernanceRuleView[]>(
      API_ENDPOINTS.ADMIN.GOVERNANCE_RULES
    );
    return res.data;
  },

  async approveGovernanceVersion(
    versionId: string,
    expectedLockVersion: number,
    changeReason: string
  ): Promise<unknown> {
    const res = await apiClient.post(API_ENDPOINTS.ADMIN.GOVERNANCE_APPROVE_VERSION(versionId), {
      expectedLockVersion,
      changeReason,
      confirmProvenance: true,
    });
    return res.data;
  },
};
