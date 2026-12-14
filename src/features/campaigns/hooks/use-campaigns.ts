'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { queryKeys } from '@/lib/api/query-keys';
import { useStudioItemsStore } from '@/stores/studio-items.store';
import { campaignService } from '../services/campaign.service';
import type {
  ApplyTypographyPayload,
  CampaignStatus,
  CreativeFormatType,
  VariationType,
} from '../types/campaign.types';

export function useCampaigns(scope: BrandScope | null) {
  return useQuery({
    queryKey: queryKeys.campaigns.list(scope?.brandId ?? 'none'),
    queryFn: () => campaignService.listCampaigns(scope!, 0, 20),
    enabled: Boolean(scope),
  });
}

export function useSeasonalSuggestions(orgId: string | null) {
  return useQuery({
    queryKey: queryKeys.seasonal.suggestions(orgId ?? 'none'),
    queryFn: () => campaignService.getSeasonalSuggestions(orgId!, 90),
    enabled: Boolean(orgId),
    staleTime: 300_000,
  });
}

export function useCampaignWorkspace(scope: BrandScope | null, campaignId: string) {
  return useQuery({
    queryKey: queryKeys.campaigns.workspace(scope?.brandId ?? 'none', campaignId),
    queryFn: () => campaignService.getWorkspace(scope!, campaignId),
    enabled: Boolean(scope && campaignId),
    refetchInterval: (query) => {
      const data = query.state.data;
      if (!data) return false;
      const hasPendingStrategy = data.strategies.some(
        (s) => s.status === 'GENERATING' || s.status === 'QUEUED' || s.status === 'PENDING'
      );
      return hasPendingStrategy ? 2500 : false;
    },
  });
}

export function useCampaignCostSummary(scope: BrandScope | null, campaignId: string) {
  return useQuery({
    queryKey: queryKeys.campaigns.costSummary(scope?.brandId ?? 'none', campaignId),
    queryFn: () => campaignService.getCostSummary(scope!, campaignId),
    enabled: Boolean(scope && campaignId),
  });
}

export function useBrandCreativeItems(scope: BrandScope | null) {
  return useQuery({
    queryKey: queryKeys.studio.brandItems(scope?.brandId ?? 'none'),
    queryFn: () => campaignService.listBrandCreativeItems(scope!, 0, 50),
    enabled: Boolean(scope),
    retry: false,
  });
}

export function useCreativeRevisions(scope: BrandScope | null, itemId: string | null) {
  return useQuery({
    queryKey: queryKeys.studio.revisions(scope?.brandId ?? 'none', itemId ?? 'none'),
    queryFn: () => campaignService.listRevisions(scope!, itemId!),
    enabled: Boolean(scope && itemId),
    refetchInterval: (query) => {
      const revs = query.state.data;
      if (!revs || revs.length === 0) return 2500;
      const hasPending = revs.some(
        (r) => r.status === 'GENERATING' || r.status === 'QUEUED' || r.status === 'PENDING'
      );
      return hasPending ? 2500 : false;
    },
  });
}

export function useCreateCampaign(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { name: string; campaignCreditCap?: number | null }) =>
      campaignService.createCampaign(scope!, payload),
    onSuccess: async () => {
      if (scope) {
        await qc.invalidateQueries({ queryKey: queryKeys.campaigns.list(scope.brandId) });
      }
    },
  });
}

export function useCampaignMutations(scope: BrandScope | null, campaignId: string) {
  const qc = useQueryClient();

  const invalidateCampaign = async () => {
    if (!scope) return;
    await qc.invalidateQueries({ queryKey: queryKeys.campaigns.list(scope.brandId) });
    await qc.invalidateQueries({
      queryKey: queryKeys.campaigns.workspace(scope.brandId, campaignId),
    });
    await qc.invalidateQueries({
      queryKey: queryKeys.campaigns.costSummary(scope.brandId, campaignId),
    });
    await qc.invalidateQueries({ queryKey: queryKeys.subscription.credits(scope.orgId) });
  };

  const updateCampaign = useMutation({
    mutationFn: (payload: {
      name?: string;
      status?: CampaignStatus;
      campaignCreditCap?: number | null;
      updateCreditCap?: boolean;
    }) => campaignService.updateCampaign(scope!, campaignId, payload),
    onSuccess: invalidateCampaign,
  });

  const createBrief = useMutation({
    mutationFn: (payload: {
      objective: string;
      focusProductIds?: string[];
      channels?: string[];
      keyMessages?: string[];
      budgetNotes?: string;
    }) => campaignService.createBrief(scope!, campaignId, payload),
    onSuccess: invalidateCampaign,
  });

  const estimateStrategyCost = useMutation({
    mutationFn: () => campaignService.estimateStrategyCost(scope!, campaignId),
  });

  const generateStrategy = useMutation({
    mutationFn: (payload?: { briefId?: string; conceptCount?: number; creativeContextId?: string }) =>
      campaignService.generateStrategy(scope!, campaignId, payload),
    onSuccess: invalidateCampaign,
  });

  const selectConcept = useMutation({
    mutationFn: ({ conceptId, selected }: { conceptId: string; selected: boolean }) =>
      campaignService.selectConcept(scope!, conceptId, selected),
    onSuccess: invalidateCampaign,
  });

  const requestExport = useMutation({
    mutationFn: (approvedOnly: boolean) =>
      campaignService.requestExport(scope!, campaignId, approvedOnly),
  });

  return {
    updateCampaign,
    createBrief,
    estimateStrategyCost,
    generateStrategy,
    selectConcept,
    requestExport,
  };
}

export function useStudioMutations(scope: BrandScope | null, campaignId: string) {
  const qc = useQueryClient();

  const invalidateStudio = async (itemId?: string) => {
    if (!scope) return;
    await qc.invalidateQueries({
      queryKey: queryKeys.campaigns.workspace(scope.brandId, campaignId),
    });
    await qc.invalidateQueries({
      queryKey: queryKeys.studio.brandItems(scope.brandId),
    });
    await qc.invalidateQueries({
      queryKey: queryKeys.campaigns.costSummary(scope.brandId, campaignId),
    });
    await qc.invalidateQueries({ queryKey: queryKeys.subscription.credits(scope.orgId) });
    if (itemId) {
      await qc.invalidateQueries({
        queryKey: queryKeys.studio.revisions(scope.brandId, itemId),
      });
    }
  };

  const estimateContentCost = useMutation({
    mutationFn: (itemCount: number = 1) =>
      campaignService.estimateContentCost(scope!, campaignId, itemCount),
  });

  const generateContent = useMutation({
    mutationFn: (payload: {
      formatType: CreativeFormatType;
      channel: string;
      conceptId?: string;
      templateId?: string;
      tone?: string;
      instructions?: string;
    }) => campaignService.generateContent(scope!, campaignId, payload),
    onSuccess: (res) => invalidateStudio(res.item.id),
  });

  const regenerateItem = useMutation({
    mutationFn: ({
      itemId,
      instructions,
      tone,
      baseRevisionNo,
    }: {
      itemId: string;
      instructions?: string;
      tone?: string;
      baseRevisionNo?: number;
    }) => campaignService.regenerateItem(scope!, itemId, { instructions, tone, baseRevisionNo }),
    onSuccess: (res) => invalidateStudio(res.item.id),
  });

  const createVariation = useMutation({
    mutationFn: ({
      itemId,
      variationType,
      targetChannel,
      tone,
      instructions,
    }: {
      itemId: string;
      variationType?: VariationType;
      targetChannel?: string;
      tone?: string;
      instructions?: string;
    }) =>
      campaignService.createVariation(scope!, itemId, {
        variationType,
        targetChannel,
        tone,
        instructions,
      }),
    onSuccess: (res) => invalidateStudio(res.item.id),
  });

  const approveItem = useMutation({
    mutationFn: ({
      itemId,
      revisionNo,
      lockVersion,
      reasonText,
    }: {
      itemId: string;
      revisionNo: number;
      lockVersion: number;
      reasonText?: string;
    }) => campaignService.approveItem(scope!, itemId, { revisionNo, lockVersion, reasonText }),
    onSuccess: (item) => invalidateStudio(item.id),
  });

  const rejectItem = useMutation({
    mutationFn: ({
      itemId,
      revisionNo,
      lockVersion,
      reasonText,
    }: {
      itemId: string;
      revisionNo: number;
      lockVersion: number;
      reasonText?: string;
    }) => campaignService.rejectItem(scope!, itemId, { revisionNo, lockVersion, reasonText }),
    onSuccess: (item) => invalidateStudio(item.id),
  });

  const estimateImageCost = useMutation({
    mutationFn: (imageCount: number = 1) =>
      campaignService.estimateImageCost(scope!, campaignId, imageCount),
  });

  const generateImage = useMutation({
    mutationFn: (payload: {
      formatType: CreativeFormatType;
      channel?: string;
      aspectRatio?: string;
      prompt: string;
      conceptId?: string;
      parentItemId?: string;
    }) => campaignService.generateImage(scope!, campaignId, payload),
    onSuccess: (res) => invalidateStudio(res.item.id),
  });

  const editImage = useMutation({
    mutationFn: ({
      itemId,
      instructionPrompt,
      editMode,
    }: {
      itemId: string;
      instructionPrompt: string;
      editMode?: string;
    }) => campaignService.editImage(scope!, itemId, { instructionPrompt, editMode }),
    onSuccess: (res) => invalidateStudio(res.item.id),
  });

  const adaptImageSizes = useMutation({
    mutationFn: ({ itemId, aspectRatios }: { itemId: string; aspectRatios: string[] }) =>
      campaignService.adaptImageSizes(scope!, itemId, aspectRatios),
    onSuccess: () => invalidateStudio(),
  });

  const applyTypography = useMutation({
    mutationFn: ({
      itemId,
      payload,
    }: {
      itemId: string;
      payload: ApplyTypographyPayload;
    }) => campaignService.applyTypography(scope!, itemId, payload),
    onSuccess: (rev) => invalidateStudio(rev.creativeItemId),
  });

  const deleteItem = useMutation({
    mutationFn: (itemId: string) => campaignService.deleteItem(scope!, itemId),
    onSuccess: async (_res, itemId) => {
      useStudioItemsStore.getState().removeItem(campaignId, itemId);
      await invalidateStudio(itemId);
    },
  });

  const renameItem = useMutation({
    mutationFn: ({ itemId, title }: { itemId: string; title: string | null }) =>
      campaignService.renameItem(scope!, itemId, title),
    onSuccess: (updated) => invalidateStudio(updated.id),
  });

  const saveManualRevision = useMutation({
    mutationFn: ({
      itemId,
      payload,
    }: {
      itemId: string;
      payload: {
        parentRevisionNo?: number;
        changeSummary?: string;
        textPayload?: Record<string, unknown>;
        assetId?: string;
        assetVersionNo?: number;
        assetSha256Checksum?: string;
        overlaySpec?: Record<string, unknown>;
      };
    }) => campaignService.createNextRevision(scope!, itemId, payload),
    onSuccess: (rev) => invalidateStudio(rev.creativeItemId),
  });

  return {
    estimateContentCost,
    generateContent,
    regenerateItem,
    createVariation,
    approveItem,
    rejectItem,
    estimateImageCost,
    generateImage,
    editImage,
    adaptImageSizes,
    applyTypography,
    deleteItem,
    renameItem,
    saveManualRevision,
  };
}
