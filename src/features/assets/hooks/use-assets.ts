'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { queryKeys } from '@/lib/api/query-keys';
import { assetService } from '../services/asset.service';
import type {
  AssetListFilters,
  LinkAssetRequest,
  UpdateAssetRequest,
} from '../types/asset.types';

export function useAssetFolders(scope: BrandScope | null) {
  return useQuery({
    queryKey: queryKeys.folders.list(scope?.brandId ?? 'none'),
    queryFn: () => assetService.listFolders(scope!),
    enabled: Boolean(scope),
  });
}

export function useCreateFolder(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { name: string; parentFolderId?: string | null }) =>
      assetService.createFolder(scope!, payload),
    onSuccess: async () => {
      if (scope) {
        await qc.invalidateQueries({ queryKey: queryKeys.folders.list(scope.brandId) });
      }
    },
  });
}

export function useRenameFolder(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { folderId: string; name: string }) =>
      assetService.renameFolder(scope!, payload.folderId, payload.name),
    onSuccess: async () => {
      if (scope) {
        await qc.invalidateQueries({ queryKey: queryKeys.folders.list(scope.brandId) });
      }
    },
  });
}

export function useDeleteFolder(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (folderId: string) => assetService.deleteFolder(scope!, folderId),
    onSuccess: async () => {
      if (scope) {
        await qc.invalidateQueries({ queryKey: queryKeys.folders.list(scope.brandId) });
        await qc.invalidateQueries({ queryKey: queryKeys.assets.all });
      }
    },
  });
}

export function useAssets(scope: BrandScope | null, filters: AssetListFilters) {
  const filtersKey = JSON.stringify(filters);
  return useQuery({
    queryKey: queryKeys.assets.list(scope?.brandId ?? 'none', filtersKey),
    queryFn: () => assetService.listAssets(scope!, filters),
    enabled: Boolean(scope),
  });
}

export function useAssetVersions(scope: BrandScope | null, assetId: string | null) {
  return useQuery({
    queryKey: queryKeys.assets.versions(scope?.brandId ?? 'none', assetId ?? 'none'),
    queryFn: () => assetService.listVersions(scope!, assetId!),
    enabled: Boolean(scope && assetId),
  });
}

export function useAssetLinks(scope: BrandScope | null, assetId: string | null) {
  return useQuery({
    queryKey: queryKeys.assets.links(scope?.brandId ?? 'none', assetId ?? 'none'),
    queryFn: () => assetService.listLinks(scope!, assetId!),
    enabled: Boolean(scope && assetId),
  });
}

export function useUploadAssetPresigned(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: {
      file: File;
      title?: string;
      folderId?: string | null;
      tags?: string[];
      onProgress?: (percent: number) => void;
    }) => assetService.uploadViaPresigned(scope!, params),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.assets.all });
    },
  });
}

export function useUploadAssetDirect(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: {
      file: File;
      title?: string;
      folderId?: string | null;
      tags?: string[];
    }) => assetService.uploadDirect(scope!, params),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.assets.all });
    },
  });
}

export function useUpdateAsset(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { assetId: string; payload: UpdateAssetRequest }) =>
      assetService.updateAsset(scope!, params.assetId, params.payload),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.assets.all });
    },
  });
}

export function useDeleteAsset(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (assetId: string) => assetService.deleteAsset(scope!, assetId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: queryKeys.assets.all });
    },
  });
}

export function useDownloadAssetUrl(scope: BrandScope | null) {
  return useMutation({
    mutationFn: (params: { assetId: string; versionNo?: number }) =>
      assetService.getDownloadUrl(scope!, params.assetId, params.versionNo),
  });
}

export function useUploadAssetVersion(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: {
      assetId: string;
      file: File;
      onProgress?: (percent: number) => void;
    }) => assetService.uploadVersionViaPresigned(scope!, params.assetId, params.file, params.onProgress),
    onSuccess: async (_data, vars) => {
      if (scope) {
        await qc.invalidateQueries({
          queryKey: queryKeys.assets.versions(scope.brandId, vars.assetId),
        });
      }
      await qc.invalidateQueries({ queryKey: queryKeys.assets.all });
    },
  });
}

export function useLinkAsset(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { assetId: string; payload: LinkAssetRequest }) =>
      assetService.linkAsset(scope!, params.assetId, params.payload),
    onSuccess: async (_data, vars) => {
      if (scope) {
        await qc.invalidateQueries({
          queryKey: queryKeys.assets.links(scope.brandId, vars.assetId),
        });
      }
    },
  });
}

export function useUnlinkAsset(scope: BrandScope | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { assetId: string; linkId: string }) =>
      assetService.unlinkAsset(scope!, params.assetId, params.linkId),
    onSuccess: async (_data, vars) => {
      if (scope) {
        await qc.invalidateQueries({
          queryKey: queryKeys.assets.links(scope.brandId, vars.assetId),
        });
      }
    },
  });
}
