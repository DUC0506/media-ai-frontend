export type AssetType = 'IMAGE' | 'VIDEO' | 'DOCUMENT' | 'AUDIO';
export type AssetStatus = 'PENDING_UPLOAD' | 'ACTIVE' | 'ARCHIVED' | 'DELETED';
export type AssetSourceType = 'UPLOADED' | 'AI_GENERATED' | 'IMPORTED';
export type AssetLinkTargetType = 'CAMPAIGN' | 'TASK';

export interface AssetView {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  folderId: string | null;
  title: string;
  assetType: AssetType | string;
  status: AssetStatus | string;
  sourceType: AssetSourceType | string;
  provenance: Record<string, unknown> | null;
  rights: Record<string, unknown> | null;
  tags: string[];
  metadata: Record<string, unknown> | null;
  currentVersionNo: number;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AssetVersionView {
  id: string;
  assetId: string;
  versionNo: number;
  storageVisibility: string;
  storageBucket: string;
  storageKey: string;
  contentType: string;
  sizeBytes: number;
  sha256Checksum: string | null;
  provenance: Record<string, unknown> | null;
  status: string;
  createdBy: string | null;
  createdAt: string;
}

export interface UploadInitResult {
  asset: AssetView;
  version: AssetVersionView;
  presignedUploadUrl: string;
  expiresInSeconds: number;
}

export interface DownloadUrlView {
  assetId: string;
  versionNo: number;
  contentType: string;
  sizeBytes: number;
  downloadUrl: string;
  expiresInSeconds: number;
}

export interface AssetLinkView {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  assetId: string;
  targetType: AssetLinkTargetType | string;
  targetId: string;
  linkRole: string | null;
  createdBy: string | null;
  createdAt: string;
}

export interface AssetFolderView {
  id: string;
  organizationId: string;
  workspaceId: string;
  brandId: string;
  parentFolderId: string | null;
  name: string;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface InitUploadRequest {
  title: string;
  folderId?: string | null;
  contentType: string;
  expectedSizeBytes: number;
  sourceType?: AssetSourceType;
  provenance?: Record<string, unknown>;
  rights?: Record<string, unknown>;
  tags?: string[];
  metadata?: Record<string, unknown>;
}

export interface CompleteUploadRequest {
  versionNo?: number | null;
  sha256Checksum?: string | null;
}

export interface InitVersionUploadRequest {
  contentType: string;
  expectedSizeBytes: number;
  provenance?: Record<string, unknown>;
}

export interface UpdateAssetRequest {
  title?: string;
  updateFolder?: boolean;
  folderId?: string | null;
  rights?: Record<string, unknown>;
  tags?: string[];
  metadata?: Record<string, unknown>;
}

export interface LinkAssetRequest {
  targetType: AssetLinkTargetType;
  targetId: string;
  linkRole?: string | null;
}

export interface AssetListFilters {
  folderId?: string | null;
  assetType?: AssetType | '';
  status?: AssetStatus | '';
  tag?: string;
  page?: number;
  size?: number;
}
