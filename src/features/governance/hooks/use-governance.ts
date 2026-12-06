'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { queryKeys } from '@/lib/api/query-keys';
import { governanceService } from '../services/governance.service';
import type {
  ApproveRuleVersionPayload,
  CreateComplianceRulePayload,
  CreateGovernanceRulePayload,
  EvaluatePreviewPayload,
  GrantExceptionPayload,
} from '../types/governance.types';

export function useBrandGovernanceRules(scope: BrandScope | null) {
  return useQuery({
    queryKey: queryKeys.governance.brandRules(scope?.brandId ?? 'none'),
    queryFn: () => governanceService.listBrandRules(scope!),
    enabled: Boolean(scope),
  });
}

export function useOrgGovernanceRules(orgId: string | null) {
  return useQuery({
    queryKey: queryKeys.governance.orgRules(orgId ?? 'none'),
    queryFn: () => governanceService.listOrgRules(orgId!),
    enabled: Boolean(orgId),
  });
}

export function useCreateBrandRule(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateGovernanceRulePayload) =>
      governanceService.createBrandRule(scope!, payload),
    onSuccess: async () => {
      if (scope) {
        await qc.invalidateQueries({ queryKey: queryKeys.governance.brandRules(scope.brandId) });
      }
    },
  });
}

export function useCreateOrgRule(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateGovernanceRulePayload) =>
      governanceService.createOrgRule(orgId!, payload),
    onSuccess: async () => {
      if (orgId) {
        await qc.invalidateQueries({ queryKey: queryKeys.governance.orgRules(orgId) });
      }
    },
  });
}

export function useSubmitBrandVersion(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { versionId: string; expectedLockVersion?: number | null }) =>
      governanceService.submitBrandVersion(scope!, params.versionId, params.expectedLockVersion),
    onSuccess: async () => {
      if (scope) {
        await qc.invalidateQueries({ queryKey: queryKeys.governance.brandRules(scope.brandId) });
      }
    },
  });
}

export function useApproveBrandVersion(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { versionId: string; payload: ApproveRuleVersionPayload }) =>
      governanceService.approveBrandVersion(scope!, params.versionId, params.payload),
    onSuccess: async () => {
      if (scope) {
        await qc.invalidateQueries({ queryKey: queryKeys.governance.brandRules(scope.brandId) });
      }
    },
  });
}

export function useSuspendBrandVersion(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { versionId: string; expectedLockVersion: number }) =>
      governanceService.suspendBrandVersion(scope!, params.versionId, params.expectedLockVersion),
    onSuccess: async () => {
      if (scope) {
        await qc.invalidateQueries({ queryKey: queryKeys.governance.brandRules(scope.brandId) });
      }
    },
  });
}

export function useVerifyBrandEvidence(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { versionId: string; expectedLockVersion: number; reviewNote?: string }) =>
      governanceService.verifyBrandEvidence(
        scope!,
        params.versionId,
        params.expectedLockVersion,
        params.reviewNote
      ),
    onSuccess: async () => {
      if (scope) {
        await qc.invalidateQueries({ queryKey: queryKeys.governance.brandRules(scope.brandId) });
      }
    },
  });
}

export function useSubmitOrgVersion(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { versionId: string; expectedLockVersion?: number | null }) =>
      governanceService.submitOrgVersion(orgId!, params.versionId, params.expectedLockVersion),
    onSuccess: async () => {
      if (orgId) {
        await qc.invalidateQueries({ queryKey: queryKeys.governance.orgRules(orgId) });
      }
    },
  });
}

export function useApproveOrgVersion(orgId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { versionId: string; payload: ApproveRuleVersionPayload }) =>
      governanceService.approveOrgVersion(orgId!, params.versionId, params.payload),
    onSuccess: async () => {
      if (orgId) {
        await qc.invalidateQueries({ queryKey: queryKeys.governance.orgRules(orgId) });
      }
    },
  });
}

export function useGovernanceExceptions(scope: BrandScope | null) {
  return useQuery({
    queryKey: queryKeys.governance.exceptions(scope?.brandId ?? 'none'),
    queryFn: () => governanceService.listExceptions(scope!),
    enabled: Boolean(scope),
  });
}

export function useGrantGovernanceException(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: GrantExceptionPayload) =>
      governanceService.grantException(scope!, payload),
    onSuccess: async () => {
      if (scope) {
        await qc.invalidateQueries({ queryKey: queryKeys.governance.exceptions(scope.brandId) });
      }
    },
  });
}

export function useRevokeGovernanceException(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (exceptionId: string) => governanceService.revokeException(scope!, exceptionId),
    onSuccess: async () => {
      if (scope) {
        await qc.invalidateQueries({ queryKey: queryKeys.governance.exceptions(scope.brandId) });
      }
    },
  });
}

export function useEvaluateGovernancePreview(scope: BrandScope | null) {
  return useMutation({
    mutationFn: (payload: EvaluatePreviewPayload) =>
      governanceService.evaluatePreview(scope!, payload),
  });
}

export function useComplianceRules(scope: BrandScope | null) {
  return useQuery({
    queryKey: queryKeys.compliance.list(scope?.brandId ?? 'none'),
    queryFn: () => governanceService.listComplianceRules(scope!),
    enabled: Boolean(scope),
  });
}

export function useCreateComplianceRule(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateComplianceRulePayload) =>
      governanceService.createComplianceRule(scope!, payload),
    onSuccess: async () => {
      if (scope) {
        await qc.invalidateQueries({ queryKey: queryKeys.compliance.list(scope.brandId) });
      }
    },
  });
}

export function useApproveComplianceRule(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ruleId: string) => governanceService.approveComplianceRule(scope!, ruleId),
    onSuccess: async () => {
      if (scope) {
        await qc.invalidateQueries({ queryKey: queryKeys.compliance.list(scope.brandId) });
      }
    },
  });
}
