import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { apiClient } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import { uploadFileToPresignedUrl } from '@/lib/api/upload';
import type { PageResponse } from '@/types/common.types';
import type {
  AssetFolderView,
  AssetLinkView,
  AssetListFilters,
  AssetVersionView,
  AssetView,
  CompleteUploadRequest,
  DownloadUrlView,
  InitUploadRequest,
  InitVersionUploadRequest,
  LinkAssetRequest,
  UpdateAssetRequest,
  UploadInitResult,
} from '../types/asset.types';

export const assetService = {
  async listFolders(scope: BrandScope, page = 0, size = 100): Promise<PageResponse<AssetFolderView>> {
    const res = await apiClient.get<PageResponse<AssetFolderView>>(
      API_ENDPOINTS.FOLDERS.LIST(scope.orgId, scope.workspaceId, scope.brandId),
      { params: { page, size } }
    );
    return res.data;
  },

  async createFolder(
    scope: BrandScope,
    payload: { name: string; parentFolderId?: string | null }
  ): Promise<AssetFolderView> {
    const res = await apiClient.post<AssetFolderView>(
      API_ENDPOINTS.FOLDERS.LIST(scope.orgId, scope.workspaceId, scope.brandId),
      {
        name: payload.name,
        parentFolderId: payload.parentFolderId || null,
      }
    );
    return res.data;
  },

  async renameFolder(scope: BrandScope, folderId: string, name: string): Promise<AssetFolderView> {
    const res = await apiClient.patch<AssetFolderView>(
      API_ENDPOINTS.FOLDERS.BY_ID(scope.orgId, scope.workspaceId, scope.brandId, folderId),
      { name }
    );
    return res.data;
  },

  async deleteFolder(scope: BrandScope, folderId: string): Promise<void> {
    await apiClient.delete(
      API_ENDPOINTS.FOLDERS.BY_ID(scope.orgId, scope.workspaceId, scope.brandId, folderId)
    );
  },

  async listAssets(scope: BrandScope, filters: AssetListFilters = {}): Promise<PageResponse<AssetView>> {
    const res = await apiClient.get<PageResponse<AssetView>>(
      API_ENDPOINTS.ASSETS.LIST(scope.orgId, scope.workspaceId, scope.brandId),
      {
        params: {
          ...(filters.folderId ? { folderId: filters.folderId } : {}),
          ...(filters.assetType ? { assetType: filters.assetType } : {}),
          ...(filters.status ? { status: filters.status } : {}),
          ...(filters.tag?.trim() ? { tag: filters.tag.trim() } : {}),
          page: filters.page ?? 0,
          size: filters.size ?? 20,
        },
      }
    );
    return res.data;
  },

  async getAsset(scope: BrandScope, assetId: string): Promise<AssetView> {
    const res = await apiClient.get<AssetView>(
      API_ENDPOINTS.ASSETS.BY_ID(scope.orgId, scope.workspaceId, scope.brandId, assetId)
    );
    return res.data;
  },

  async initUpload(scope: BrandScope, payload: InitUploadRequest): Promise<UploadInitResult> {
    const res = await apiClient.post<UploadInitResult>(
      API_ENDPOINTS.ASSETS.UPLOAD_INIT(scope.orgId, scope.workspaceId, scope.brandId),
      payload
    );
    return res.data;
  },

  async completeUpload(
    scope: BrandScope,
    assetId: string,
    payload: CompleteUploadRequest = {}
  ): Promise<AssetView> {
    const res = await apiClient.post<AssetView>(
      API_ENDPOINTS.ASSETS.UPLOAD_COMPLETE(scope.orgId, scope.workspaceId, scope.brandId, assetId),
      payload
    );
    return res.data;
  },

  async uploadViaPresigned(
    scope: BrandScope,
    params: {
      file: File;
      title?: string;
      folderId?: string | null;
      tags?: string[];
      onProgress?: (percent: number) => void;
    }
  ): Promise<AssetView> {
    const contentType = params.file.type || 'application/octet-stream';
    const title = params.title?.trim() || params.file.name || 'Untitled Asset';
    const init = await this.initUpload(scope, {
      title,
      folderId: params.folderId || null,
      contentType,
      expectedSizeBytes: Math.max(1, params.file.size),
      sourceType: 'UPLOADED',
      tags: params.tags,
    });

    await uploadFileToPresignedUrl({
      url: init.presignedUploadUrl,
      file: params.file,
      contentType,
      onProgress: params.onProgress,
    });

    return this.completeUpload(scope, init.asset.id, {
      versionNo: init.version.versionNo,
    });
  },

  async uploadDirect(
    scope: BrandScope,
    params: {
      file: File;
      title?: string;
      folderId?: string | null;
      tags?: string[];
    }
  ): Promise<AssetView> {
    const formData = new FormData();
    formData.append('file', params.file);
    if (params.title?.trim()) {
      formData.append('title', params.title.trim());
    }
    if (params.folderId) {
      formData.append('folderId', params.folderId);
    }
    if (params.tags && params.tags.length > 0) {
      for (const tag of params.tags) {
        formData.append('tags', tag);
      }
    }
    const res = await apiClient.post<AssetView>(
      API_ENDPOINTS.ASSETS.UPLOAD_DIRECT(scope.orgId, scope.workspaceId, scope.brandId),
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return res.data;
  },

  async updateAsset(
    scope: BrandScope,
    assetId: string,
    payload: UpdateAssetRequest
  ): Promise<AssetView> {
    const res = await apiClient.patch<AssetView>(
      API_ENDPOINTS.ASSETS.BY_ID(scope.orgId, scope.workspaceId, scope.brandId, assetId),
      payload
    );
    return res.data;
  },

  async deleteAsset(scope: BrandScope, assetId: string): Promise<void> {
    await apiClient.delete(
      API_ENDPOINTS.ASSETS.BY_ID(scope.orgId, scope.workspaceId, scope.brandId, assetId)
    );
  },

  async getDownloadUrl(
    scope: BrandScope,
    assetId: string,
    versionNo?: number
  ): Promise<DownloadUrlView> {
    const res = await apiClient.get<DownloadUrlView>(
      API_ENDPOINTS.ASSETS.DOWNLOAD_URL(scope.orgId, scope.workspaceId, scope.brandId, assetId),
      { params: versionNo ? { versionNo } : undefined }
    );
    return res.data;
  },

  async listVersions(scope: BrandScope, assetId: string): Promise<AssetVersionView[]> {
    const res = await apiClient.get<AssetVersionView[]>(
      API_ENDPOINTS.ASSETS.VERSIONS(scope.orgId, scope.workspaceId, scope.brandId, assetId)
    );
    return res.data;
  },

  async initVersionUpload(
    scope: BrandScope,
    assetId: string,
    payload: InitVersionUploadRequest
  ): Promise<UploadInitResult> {
    const res = await apiClient.post<UploadInitResult>(
      API_ENDPOINTS.ASSETS.VERSION_UPLOAD_INIT(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        assetId
      ),
      payload
    );
    return res.data;
  },

  async uploadVersionViaPresigned(
    scope: BrandScope,
    assetId: string,
    file: File,
    onProgress?: (percent: number) => void
  ): Promise<AssetView> {
    const contentType = file.type || 'application/octet-stream';
    const init = await this.initVersionUpload(scope, assetId, {
      contentType,
      expectedSizeBytes: Math.max(1, file.size),
    });

    await uploadFileToPresignedUrl({
      url: init.presignedUploadUrl,
      file,
      contentType,
      onProgress,
    });

    return this.completeUpload(scope, assetId, {
      versionNo: init.version.versionNo,
    });
  },

  async listLinks(scope: BrandScope, assetId: string): Promise<AssetLinkView[]> {
    const res = await apiClient.get<AssetLinkView[]>(
      API_ENDPOINTS.ASSETS.LINKS(scope.orgId, scope.workspaceId, scope.brandId, assetId)
    );
    return res.data;
  },

  async linkAsset(
    scope: BrandScope,
    assetId: string,
    payload: LinkAssetRequest
  ): Promise<AssetLinkView> {
    const res = await apiClient.post<AssetLinkView>(
      API_ENDPOINTS.ASSETS.LINKS(scope.orgId, scope.workspaceId, scope.brandId, assetId),
      payload
    );
    return res.data;
  },

  async unlinkAsset(scope: BrandScope, assetId: string, linkId: string): Promise<void> {
    await apiClient.delete(
      API_ENDPOINTS.ASSETS.LINK_BY_ID(
        scope.orgId,
        scope.workspaceId,
        scope.brandId,
        assetId,
        linkId
      )
    );
  },
};
