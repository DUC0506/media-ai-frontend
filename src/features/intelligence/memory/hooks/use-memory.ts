import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { queryKeys } from '@/lib/api/query-keys';
import { memoryService } from '../services/memory.service';
import type {
  ComputeEffectivenessRequest,
  CreateMemoryItemRequest,
  MemoryLifecycleStatus,
  PreviewContextRequest,
  UpdateMemorySettingsRequest,
} from '../types/memory.types';

export function useMemoryItems(scope: BrandScope, lifecycleStatus?: MemoryLifecycleStatus) {
  return useQuery({
    queryKey: queryKeys.memory.items(scope.brandId, lifecycleStatus),
    queryFn: () => memoryService.listItems(scope, lifecycleStatus),
  });
}

export function useCreateMemoryCandidate(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateMemoryItemRequest) => memoryService.createCandidate(scope, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.memory.all });
    },
  });
}

export function useConfirmMemoryItem(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, reason }: { itemId: string; reason?: string }) =>
      memoryService.confirmItem(scope, itemId, reason),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.memory.all });
    },
  });
}

export function useRejectMemoryItem(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, reason }: { itemId: string; reason?: string }) =>
      memoryService.rejectItem(scope, itemId, reason),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.memory.all });
    },
  });
}

export function useDeprecateMemoryItem(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, reason }: { itemId: string; reason?: string }) =>
      memoryService.deprecateItem(scope, itemId, reason),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.memory.all });
    },
  });
}

export function useDeleteMemoryItem(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, reason }: { itemId: string; reason?: string }) =>
      memoryService.deleteItem(scope, itemId, reason),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.memory.all });
    },
  });
}

export function useUpdateMemoryLegalHold(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      itemId,
      legalHold,
      reason,
    }: {
      itemId: string;
      legalHold: boolean;
      reason?: string;
    }) => memoryService.updateLegalHold(scope, itemId, legalHold, reason),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.memory.all });
    },
  });
}

export function useMemorySettings(scope: BrandScope) {
  return useQuery({
    queryKey: queryKeys.memory.settings(scope.brandId),
    queryFn: () => memoryService.getSettings(scope),
  });
}

export function useUpdateMemorySettings(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateMemorySettingsRequest) =>
      memoryService.updateSettings(scope, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.memory.settings(scope.brandId) });
    },
  });
}

export function useMemoryAuditEvents(scope: BrandScope) {
  return useQuery({
    queryKey: queryKeys.memory.auditEvents(scope.brandId),
    queryFn: () => memoryService.listAuditEvents(scope),
  });
}

export function usePreviewMemoryContext(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: PreviewContextRequest) => memoryService.previewContext(scope, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.memory.contextSnapshots(scope.brandId) });
    },
  });
}

export function useMemoryContextSnapshots(scope: BrandScope) {
  return useQuery({
    queryKey: queryKeys.memory.contextSnapshots(scope.brandId),
    queryFn: () => memoryService.listContextSnapshots(scope),
  });
}

export function useMemorySignals(scope: BrandScope) {
  return useQuery({
    queryKey: queryKeys.memory.signals(scope.brandId),
    queryFn: () => memoryService.listSignals(scope),
  });
}

export function useRevisionPatterns(scope: BrandScope) {
  return useQuery({
    queryKey: queryKeys.memory.revisionPatterns(scope.brandId),
    queryFn: () => memoryService.listRevisionPatterns(scope),
  });
}

export function useRuleSuggestions(scope: BrandScope) {
  return useQuery({
    queryKey: queryKeys.memory.ruleSuggestions(scope.brandId),
    queryFn: () => memoryService.listRuleSuggestions(scope),
  });
}

export function usePromoteRuleSuggestion(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (suggestionId: string) => memoryService.promoteRuleSuggestion(scope, suggestionId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.memory.ruleSuggestions(scope.brandId) });
    },
  });
}

export function useDismissRuleSuggestion(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ suggestionId, reason }: { suggestionId: string; reason?: string }) =>
      memoryService.dismissRuleSuggestion(scope, suggestionId, reason),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.memory.ruleSuggestions(scope.brandId) });
    },
  });
}

export function useCheckSimilarity(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ contentText, targetType }: { contentText: string; targetType?: string }) =>
      memoryService.checkSimilarity(scope, contentText, targetType),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.memory.similarityChecks(scope.brandId) });
    },
  });
}

export function useRecentSimilarityChecks(scope: BrandScope) {
  return useQuery({
    queryKey: queryKeys.memory.similarityChecks(scope.brandId),
    queryFn: () => memoryService.listSimilarityChecks(scope),
  });
}

export function useLatestDiversitySnapshot(scope: BrandScope) {
  return useQuery({
    queryKey: queryKeys.memory.diversityLatest(scope.brandId),
    queryFn: () => memoryService.getLatestDiversity(scope),
  });
}

export function useReusableAssets(scope: BrandScope) {
  return useQuery({
    queryKey: queryKeys.memory.reusableAssets(scope.brandId),
    queryFn: () => memoryService.listReusableAssets(scope),
  });
}

export function useLatestEffectivenessSnapshot(scope: BrandScope) {
  return useQuery({
    queryKey: queryKeys.memory.effectivenessLatest(scope.brandId),
    queryFn: () => memoryService.getLatestEffectiveness(scope),
  });
}

export function useComputeEffectivenessSnapshot(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ComputeEffectivenessRequest) =>
      memoryService.computeEffectiveness(scope, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.memory.effectivenessLatest(scope.brandId) });
    },
  });
}

export function useRetentionPurgeRuns(scope: BrandScope) {
  return useQuery({
    queryKey: queryKeys.memory.purgeRuns(scope.brandId),
    queryFn: () => memoryService.listPurgeRuns(scope),
  });
}

export function useTriggerRetentionPurge(scope: BrandScope) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ dryRun, triggerReason }: { dryRun?: boolean; triggerReason?: string }) =>
      memoryService.triggerPurgeRun(scope, dryRun, triggerReason),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.memory.purgeRuns(scope.brandId) });
    },
  });
}
