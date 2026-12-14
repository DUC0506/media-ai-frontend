import { useEffect, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { campaignResearchService } from '../services/research.service';
import type {
  ResearchMode,
  ResearchSelectionItemType,
  ResearchSelectionStatus,
  ResearchSourceCategory,
} from '../types/research.types';

export const RESEARCH_QUERY_KEYS = {
  workspace: (brandId: string, campaignId: string) =>
    ['campaign-research', brandId, campaignId, 'workspace'] as const,
  evidence: (brandId: string, campaignId: string, category?: ResearchSourceCategory) =>
    ['campaign-research', brandId, campaignId, 'evidence', category ?? 'ALL'] as const,
  insights: (brandId: string, campaignId: string) =>
    ['campaign-research', brandId, campaignId, 'insights'] as const,
  snapshots: (brandId: string, campaignId: string) =>
    ['campaign-research', brandId, campaignId, 'snapshots'] as const,
};

export function useResearchWorkspace(scope: BrandScope, campaignId: string) {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: RESEARCH_QUERY_KEYS.workspace(scope.brandId, campaignId),
    queryFn: () => campaignResearchService.getWorkspace(scope, campaignId),
    enabled: Boolean(scope.orgId && scope.workspaceId && scope.brandId && campaignId),
    refetchInterval: (q) => {
      const session = q.state.data?.session;
      const collecting = session?.status === 'COLLECTING';
      const synthesizing = session?.sourceStatus?.AI_SYNTHESIS?.status === 'RUNNING';
      return collecting || synthesizing ? 2500 : false;
    },
  });

  const prevCollectionStatus = useRef<string | undefined>(undefined);
  const prevSynthesisStatus = useRef<string | undefined>(undefined);
  const sessionStatus = query.data?.session?.status;
  const synthesisStatus = query.data?.session?.sourceStatus?.AI_SYNTHESIS?.status;

  useEffect(() => {
    if (prevCollectionStatus.current === 'COLLECTING' && sessionStatus && sessionStatus !== 'COLLECTING') {
      void qc.invalidateQueries({ queryKey: ['campaign-research', scope.brandId, campaignId, 'evidence'] });
      void qc.invalidateQueries({ queryKey: RESEARCH_QUERY_KEYS.insights(scope.brandId, campaignId) });
    }
    prevCollectionStatus.current = sessionStatus;
  }, [sessionStatus, qc, scope.brandId, campaignId]);

  useEffect(() => {
    if (prevSynthesisStatus.current === 'RUNNING' && synthesisStatus && synthesisStatus !== 'RUNNING') {
      void qc.invalidateQueries({ queryKey: RESEARCH_QUERY_KEYS.insights(scope.brandId, campaignId) });
    }
    prevSynthesisStatus.current = synthesisStatus;
  }, [synthesisStatus, qc, scope.brandId, campaignId]);

  return query;
}

export function useResearchEvidence(
  scope: BrandScope,
  campaignId: string,
  sourceCategory?: ResearchSourceCategory
) {
  return useQuery({
    queryKey: RESEARCH_QUERY_KEYS.evidence(scope.brandId, campaignId, sourceCategory),
    queryFn: () =>
      campaignResearchService.listEvidence(scope, campaignId, {
        sourceCategory,
        page: 0,
        size: 50,
      }),
    enabled: Boolean(scope.orgId && scope.workspaceId && scope.brandId && campaignId),
  });
}

export function useResearchInsights(scope: BrandScope, campaignId: string) {
  return useQuery({
    queryKey: RESEARCH_QUERY_KEYS.insights(scope.brandId, campaignId),
    queryFn: () => campaignResearchService.listInsights(scope, campaignId, 0, 50),
    enabled: Boolean(scope.orgId && scope.workspaceId && scope.brandId && campaignId),
  });
}

export function useResearchSnapshots(scope: BrandScope, campaignId: string) {
  return useQuery({
    queryKey: RESEARCH_QUERY_KEYS.snapshots(scope.brandId, campaignId),
    queryFn: () => campaignResearchService.listSnapshots(scope, campaignId),
    enabled: Boolean(scope.orgId && scope.workspaceId && scope.brandId && campaignId),
  });
}

export function useResearchMutations(scope: BrandScope, campaignId: string) {
  const qc = useQueryClient();
  const invalidateAll = () => {
    void qc.invalidateQueries({ queryKey: ['campaign-research', scope.brandId, campaignId] });
  };

  return {
    createSession: useMutation({
      mutationFn: (mode: ResearchMode) =>
        campaignResearchService.createSession(scope, campaignId, mode),
      onSuccess: invalidateAll,
    }),
    planResearch: useMutation({
      mutationFn: (payload?: {
        briefId?: string;
        market?: string;
        language?: string;
        requestedSourceCategories?: ResearchSourceCategory[];
      }) => campaignResearchService.planResearch(scope, campaignId, payload),
      onSuccess: invalidateAll,
    }),
    executeResearch: useMutation({
      mutationFn: (mode?: ResearchMode) =>
        campaignResearchService.executeResearch(scope, campaignId, mode),
      onSuccess: invalidateAll,
    }),
    synthesizeInsights: useMutation({
      mutationFn: () => campaignResearchService.synthesizeInsights(scope, campaignId),
      onSuccess: invalidateAll,
    }),
    addManualReference: useMutation({
      mutationFn: (payload: {
        title: string;
        contentSummary: string;
        sourceUrl?: string;
        note?: string;
      }) => campaignResearchService.addManualReference(scope, campaignId, payload),
      onSuccess: invalidateAll,
    }),
    updateSelections: useMutation({
      mutationFn: (payload: {
        clearAll?: boolean;
        items?: Array<{
          itemType: ResearchSelectionItemType;
          itemId: string;
          selectionStatus: ResearchSelectionStatus;
          selectionReason?: string;
        }>;
      }) => campaignResearchService.updateSelections(scope, campaignId, payload),
      onSuccess: invalidateAll,
    }),
    createSnapshot: useMutation({
      mutationFn: (payload?: { briefId?: string; userInstructions?: string }) =>
        campaignResearchService.createContextSnapshot(scope, campaignId, payload),
      onSuccess: invalidateAll,
    }),
  };
}
