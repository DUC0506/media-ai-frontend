'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/api/query-keys';
import { brandBrainService } from '../services/brand-brain.service';
import type {
  BrandScope,
  DirectEditPayload,
  ManualSetupPayload,
  ProposalDecision,
} from '../types/brand-brain.types';

// ---- Onboarding Hooks ----

export function useOnboardingSessions(scope: BrandScope | null) {
  return useQuery({
    queryKey: queryKeys.onboarding.sessions(scope?.brandId ?? 'none'),
    queryFn: () => brandBrainService.listOnboardingSessions(scope!, 0, 20),
    enabled: Boolean(scope),
  });
}

export function useOnboardingSessionDetail(scope: BrandScope | null, sessionId: string | null) {
  return useQuery({
    queryKey: queryKeys.onboarding.session(scope?.brandId ?? 'none', sessionId ?? 'none'),
    queryFn: () => brandBrainService.getOnboardingSession(scope!, sessionId!),
    enabled: Boolean(scope && sessionId),
    refetchInterval: (query) => {
      const status = query.state.data?.session?.status;
      return status === 'ANALYZING' ? 2500 : false;
    },
  });
}

export function useCreateOnboardingSession(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (initialUrl?: string) =>
      brandBrainService.createOnboardingSession(scope!, initialUrl),
    onSuccess: async () => {
      if (scope) {
        await qc.invalidateQueries({ queryKey: queryKeys.onboarding.sessions(scope.brandId) });
      }
    },
  });
}

export function useAddOnboardingSource(scope: BrandScope | null, sessionId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { url?: string; assetId?: string; connectionId?: string }) =>
      brandBrainService.addOnboardingSource(scope!, sessionId!, payload),
    onSuccess: async () => {
      if (scope && sessionId) {
        await qc.invalidateQueries({
          queryKey: queryKeys.onboarding.session(scope.brandId, sessionId),
        });
      }
    },
  });
}

export function useUploadOnboardingFile(scope: BrandScope | null, sessionId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ file, title }: { file: File; title?: string }) =>
      brandBrainService.uploadOnboardingFile(scope!, sessionId!, file, title),
    onSuccess: async () => {
      if (scope && sessionId) {
        await qc.invalidateQueries({
          queryKey: queryKeys.onboarding.session(scope.brandId, sessionId),
        });
      }
    },
  });
}

export function useSkipOnboardingSource(scope: BrandScope | null, sessionId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ sourceId, reason }: { sourceId: string; reason?: string }) =>
      brandBrainService.skipOnboardingSource(scope!, sessionId!, sourceId, reason),
    onSuccess: async () => {
      if (scope && sessionId) {
        await qc.invalidateQueries({
          queryKey: queryKeys.onboarding.session(scope.brandId, sessionId),
        });
      }
    },
  });
}

export function useRetryOnboardingSource(scope: BrandScope | null, sessionId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (sourceId: string) =>
      brandBrainService.retryOnboardingSource(scope!, sessionId!, sourceId),
    onSuccess: async () => {
      if (scope && sessionId) {
        await qc.invalidateQueries({
          queryKey: queryKeys.onboarding.session(scope.brandId, sessionId),
        });
      }
    },
  });
}

export function useTriggerAnalysis(scope: BrandScope | null, sessionId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => brandBrainService.triggerAnalysis(scope!, sessionId!),
    onSuccess: async () => {
      if (scope && sessionId) {
        await qc.invalidateQueries({
          queryKey: queryKeys.onboarding.session(scope.brandId, sessionId),
        });
        await qc.invalidateQueries({ queryKey: queryKeys.brandBrain.versions(scope.brandId) });
      }
    },
  });
}

// ---- Brand Brain Review Hooks ----

export function useCurrentApprovedBrandBrain(scope: BrandScope | null) {
  return useQuery({
    queryKey: queryKeys.brandBrain.current(scope?.brandId ?? 'none'),
    queryFn: () => brandBrainService.getCurrentApproved(scope!),
    enabled: Boolean(scope),
    retry: false,
  });
}

export function useBrandBrainVersions(scope: BrandScope | null) {
  return useQuery({
    queryKey: queryKeys.brandBrain.versions(scope?.brandId ?? 'none'),
    queryFn: () => brandBrainService.listVersions(scope!),
    enabled: Boolean(scope),
  });
}

export function useBrandBrainVersionDetail(scope: BrandScope | null, versionId: string | null) {
  return useQuery({
    queryKey: queryKeys.brandBrain.version(scope?.brandId ?? 'none', versionId ?? 'none'),
    queryFn: () => brandBrainService.getVersionDetail(scope!, versionId!),
    enabled: Boolean(scope && versionId),
  });
}

export function useBrandBrainHistory(scope: BrandScope | null, versionId: string | null) {
  return useQuery({
    queryKey: queryKeys.brandBrain.history(scope?.brandId ?? 'none', versionId ?? 'none'),
    queryFn: () => brandBrainService.getChangeHistory(scope!, versionId!),
    enabled: Boolean(scope && versionId),
  });
}

export function useBrandBrainDiff(
  scope: BrandScope | null,
  targetVersionId: string | null,
  baseVersionId?: string | null,
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.brandBrain.diff(
      scope?.brandId ?? 'none',
      baseVersionId ?? null,
      targetVersionId ?? 'none'
    ),
    queryFn: () => brandBrainService.diffVersions(scope!, targetVersionId!, baseVersionId),
    enabled: Boolean(enabled && scope && targetVersionId),
  });
}

export function useBrandBrainReviewMutations(scope: BrandScope | null, versionId: string | null) {
  const qc = useQueryClient();

  const invalidateVersion = async () => {
    if (!scope) return;
    await qc.invalidateQueries({ queryKey: queryKeys.brandBrain.versions(scope.brandId) });
    await qc.invalidateQueries({ queryKey: queryKeys.brandBrain.current(scope.brandId) });
    if (versionId) {
      await qc.invalidateQueries({
        queryKey: queryKeys.brandBrain.version(scope.brandId, versionId),
      });
      await qc.invalidateQueries({
        queryKey: queryKeys.brandBrain.history(scope.brandId, versionId),
      });
    }
  };

  const createDraft = useMutation({
    mutationFn: (sourceVersionId?: string) =>
      brandBrainService.createDraftFromVersion(scope!, sourceVersionId),
    onSuccess: invalidateVersion,
  });

  const confirmOrEditAttribute = useMutation({
    mutationFn: ({
      attributeId,
      valueJson,
      reason,
      expectedLockVersion,
    }: {
      attributeId: string;
      valueJson?: Record<string, unknown>;
      reason?: string;
      expectedLockVersion: number;
    }) =>
      brandBrainService.confirmOrEditAttribute(scope!, versionId!, attributeId, {
        valueJson,
        reason,
        expectedLockVersion,
      }),
    onSuccess: invalidateVersion,
  });

  const rejectAttribute = useMutation({
    mutationFn: ({
      attributeId,
      reason,
      expectedLockVersion,
    }: {
      attributeId: string;
      reason?: string;
      expectedLockVersion: number;
    }) =>
      brandBrainService.rejectAttribute(scope!, versionId!, attributeId, {
        reason,
        expectedLockVersion,
      }),
    onSuccess: invalidateVersion,
  });

  const resolveAttributeProposal = useMutation({
    mutationFn: ({
      attributeId,
      decision,
      reason,
      expectedLockVersion,
    }: {
      attributeId: string;
      decision: ProposalDecision;
      reason?: string;
      expectedLockVersion: number;
    }) =>
      brandBrainService.resolveAttributeProposal(scope!, versionId!, attributeId, {
        decision,
        reason,
        expectedLockVersion,
      }),
    onSuccess: invalidateVersion,
  });

  const confirmOrEditProduct = useMutation({
    mutationFn: ({
      productId,
      ...payload
    }: {
      productId: string;
      name?: string;
      sku?: string;
      category?: string;
      priceText?: string;
      currency?: string;
      description?: string;
      benefits?: string[];
      productUrl?: string;
      reason?: string;
      expectedLockVersion: number;
    }) => brandBrainService.confirmOrEditProduct(scope!, versionId!, productId, payload),
    onSuccess: invalidateVersion,
  });

  const rejectProduct = useMutation({
    mutationFn: ({
      productId,
      reason,
      expectedLockVersion,
    }: {
      productId: string;
      reason?: string;
      expectedLockVersion: number;
    }) =>
      brandBrainService.rejectProduct(scope!, versionId!, productId, {
        reason,
        expectedLockVersion,
      }),
    onSuccess: invalidateVersion,
  });

  const resolveProductProposal = useMutation({
    mutationFn: ({
      productId,
      decision,
      reason,
      expectedLockVersion,
    }: {
      productId: string;
      decision: ProposalDecision;
      reason?: string;
      expectedLockVersion: number;
    }) =>
      brandBrainService.resolveProductProposal(scope!, versionId!, productId, {
        decision,
        reason,
        expectedLockVersion,
      }),
    onSuccess: invalidateVersion,
  });

  const confirmAllSourceVerified = useMutation({
    mutationFn: () => brandBrainService.confirmAllSourceVerified(scope!, versionId!),
    onSuccess: invalidateVersion,
  });

  const approveVersion = useMutation({
    mutationFn: (expectedLockVersion: number) =>
      brandBrainService.approveVersion(scope!, versionId!, expectedLockVersion),
    onSuccess: invalidateVersion,
  });

  const triggerRescan = useMutation({
    mutationFn: (urls?: string[]) =>
      brandBrainService.triggerRescan(scope!, urls?.length ? { urls } : {}),
    onSuccess: invalidateVersion,
  });

  const manualSetup = useMutation({
    mutationFn: (payload: ManualSetupPayload) => brandBrainService.manualSetup(scope!, payload),
    onSuccess: invalidateVersion,
  });

  const directEdit = useMutation({
    mutationFn: (payload: DirectEditPayload) => brandBrainService.directEdit(scope!, payload),
    onSuccess: async () => {
      if (!scope) return;
      await qc.invalidateQueries({ queryKey: queryKeys.brandBrain.versions(scope.brandId) });
      await qc.invalidateQueries({ queryKey: queryKeys.brandBrain.current(scope.brandId) });
      await qc.invalidateQueries({ queryKey: ['brandBrain', scope.brandId] });
    },
  });

  return {
    createDraft,
    confirmOrEditAttribute,
    rejectAttribute,
    resolveAttributeProposal,
    confirmOrEditProduct,
    rejectProduct,
    resolveProductProposal,
    confirmAllSourceVerified,
    approveVersion,
    triggerRescan,
    manualSetup,
    directEdit,
  };
}

// ---- First Creative Hooks ----

export function useFirstCreativeProposals(scope: BrandScope | null) {
  return useQuery({
    queryKey: queryKeys.firstCreative.list(scope?.brandId ?? 'none'),
    queryFn: () => brandBrainService.listFirstCreatives(scope!, 0, 20),
    enabled: Boolean(scope),
  });
}

export function useFirstCreativeProposal(scope: BrandScope | null, proposalId: string | null) {
  return useQuery({
    queryKey: queryKeys.firstCreative.detail(scope?.brandId ?? 'none', proposalId ?? 'none'),
    queryFn: () => brandBrainService.getFirstCreative(scope!, proposalId!),
    enabled: Boolean(scope && proposalId),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === 'DRAFT_GENERATING' || status === 'PREVIEW_GENERATING' ? 2500 : false;
    },
  });
}

export function useCreateFirstCreative(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      sessionId?: string;
      targetChannel: string;
      creativeType: string;
      objective?: string;
      focusProductId?: string;
    }) => brandBrainService.createFirstCreativeProposal(scope!, payload),
    onSuccess: async () => {
      if (scope) {
        await qc.invalidateQueries({ queryKey: queryKeys.firstCreative.list(scope.brandId) });
        await qc.invalidateQueries({ queryKey: queryKeys.subscription.credits(scope.orgId) });
      }
    },
  });
}

export function useConfirmFirstCreativePreview(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (proposalId: string) =>
      brandBrainService.confirmFirstCreativePreview(scope!, proposalId),
    onSuccess: async (res) => {
      if (scope) {
        await qc.invalidateQueries({ queryKey: queryKeys.firstCreative.list(scope.brandId) });
        await qc.invalidateQueries({
          queryKey: queryKeys.firstCreative.detail(scope.brandId, res.proposal.id),
        });
        await qc.invalidateQueries({ queryKey: queryKeys.subscription.credits(scope.orgId) });
      }
    },
  });
}
