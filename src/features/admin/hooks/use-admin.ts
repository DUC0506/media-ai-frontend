import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/api/query-keys';
import { adminService } from '../services/admin.service';
import type {
  AdjustCreditsRequest,
  ChangeOrgPlanRequest,
  EntityStatus,
  MarketPolicyApprovalStatus,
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

export function useAdminPlans(enabled = true) {
  return useQuery({
    queryKey: queryKeys.admin.plans(),
    queryFn: () => adminService.listPlans(),
    enabled,
  });
}

export function useUpdateAdminPlanQuota() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ planId, payload }: { planId: string; payload: UpdatePlanQuotaRequest }) =>
      adminService.updatePlanQuota(planId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.admin.plans() });
    },
  });
}

export function useChangeAdminOrgPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ orgId, payload }: { orgId: string; payload: ChangeOrgPlanRequest }) =>
      adminService.changeOrganizationPlan(orgId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.admin.organizations() });
    },
  });
}

export function useAdminOrganizations() {
  return useQuery({
    queryKey: queryKeys.admin.organizations(),
    queryFn: () => adminService.listOrganizations(),
  });
}

export function useUpdateAdminOrgStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ orgId, status }: { orgId: string; status: EntityStatus }) =>
      adminService.updateOrganizationStatus(orgId, status),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.admin.organizations() });
    },
  });
}

export function useUpsertAdminQuota() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ orgId, payload }: { orgId: string; payload: UpsertQuotaOverrideRequest }) =>
      adminService.upsertQuotaOverride(orgId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.admin.organizations() });
    },
  });
}

export function useUpsertAdminEntitlement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      orgId,
      payload,
    }: {
      orgId: string;
      payload: UpsertEntitlementOverrideRequest;
    }) => adminService.upsertEntitlementOverride(orgId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.admin.organizations() });
    },
  });
}

export function useAdjustAdminCredits() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ orgId, payload }: { orgId: string; payload: AdjustCreditsRequest }) =>
      adminService.adjustCredits(orgId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.admin.organizations() });
    },
  });
}

export function useAdminUsers() {
  return useQuery({
    queryKey: queryKeys.admin.users(),
    queryFn: () => adminService.listUsers(),
  });
}

export function useUpdateAdminUserStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, status }: { userId: string; status: UserStatus }) =>
      adminService.updateUserStatus(userId, status),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.admin.users() });
    },
  });
}

export function useAdminAiProviders() {
  return useQuery({
    queryKey: queryKeys.admin.aiProviders(),
    queryFn: () => adminService.listAiProviders(),
  });
}

export function useUpdateAdminAiProvider() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      profileId,
      payload,
    }: {
      profileId: string;
      payload: UpdateAiProviderRequest;
    }) => adminService.updateAiProvider(profileId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.admin.aiProviders() });
    },
  });
}

export function useAdminDeadLetters() {
  return useQuery({
    queryKey: queryKeys.admin.deadLetters(),
    queryFn: () => adminService.listDeadLetters(),
  });
}

export function useAdminAuditLogs(filter: { organizationId?: string; action?: string }) {
  const filtersKey = `${filter.organizationId || ''}:${filter.action || ''}`;
  return useQuery({
    queryKey: queryKeys.admin.auditLogs(filtersKey),
    queryFn: () => adminService.listAuditLogs(filter),
  });
}

export function useAdminBrandBrainReconciliations() {
  return useQuery({
    queryKey: queryKeys.admin.brandBrainReconciliations(),
    queryFn: () => adminService.listBrandBrainReconciliations(),
  });
}

export function useResolveAdminBrandBrain() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      proposalId,
      payload,
    }: {
      proposalId: string;
      payload: ResolveBrandBrainRequest;
    }) => adminService.resolveBrandBrainReconciliation(proposalId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.admin.brandBrainReconciliations() });
    },
  });
}

export function useReconcileStudioReservation() {
  return useMutation({
    mutationFn: ({
      reservationId,
      payload,
    }: {
      reservationId: string;
      payload: ReconcileStudioRequest;
    }) => adminService.reconcileStudioReservation(reservationId, payload),
  });
}

export function useResolveVocUncertain() {
  return useMutation({
    mutationFn: ({
      runId,
      attemptId,
      payload,
    }: {
      runId: string;
      attemptId: string;
      payload: ResolveVocUncertainRequest;
    }) => adminService.resolveVocUncertainAttempt(runId, attemptId, payload),
  });
}

export function useAdminMarketPolicies() {
  return useQuery({
    queryKey: queryKeys.admin.marketPolicies(),
    queryFn: () => adminService.listMarketPolicies(),
  });
}

export function useUpsertAdminMarketPolicy() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpsertMarketPolicyRequest) => adminService.upsertMarketPolicy(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.admin.marketPolicies() });
    },
  });
}

export function useUpdateAdminMarketPolicyStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      policyId,
      approvalStatus,
    }: {
      policyId: string;
      approvalStatus: MarketPolicyApprovalStatus;
    }) => adminService.updateMarketPolicyStatus(policyId, approvalStatus),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.admin.marketPolicies() });
    },
  });
}

export function useAdminGovernanceRules() {
  return useQuery({
    queryKey: queryKeys.admin.governanceRules(),
    queryFn: () => adminService.listGovernanceRules(),
  });
}

export function useApproveAdminGovernanceVersion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      versionId,
      expectedLockVersion,
      changeReason,
    }: {
      versionId: string;
      expectedLockVersion: number;
      changeReason: string;
    }) =>
      adminService.approveGovernanceVersion(versionId, expectedLockVersion, changeReason),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.admin.governanceRules() });
    },
  });
}
