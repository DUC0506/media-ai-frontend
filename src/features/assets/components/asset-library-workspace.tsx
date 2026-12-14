'use client';

import * as React from 'react';
import {
  Download,
  FileText,
  Film,
  FolderLock,
  Image as ImageIcon,
  Music,
  Search,
  SlidersHorizontal,
  UploadCloud,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { BrandSelectionGuard } from '@/features/brand-brain/components/provenance-badge';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { humanizeAssetStatus, humanizeAssetType } from '@/lib/i18n/human-labels';
import {
  useAssetFolders,
  useAssets,
  useCreateFolder,
  useDeleteFolder,
  useDownloadAssetUrl,
  useRenameFolder,
  useUploadAssetDirect,
  useUploadAssetPresigned,
} from '../hooks/use-assets';
import type { AssetStatus, AssetType, AssetView } from '../types/asset.types';
import { AssetDetailModal } from './asset-detail-modal';
import { AssetUploadDialog } from './asset-upload-dialog';
import { FolderSidebar } from './folder-sidebar';

function getAssetIcon(assetType: string) {
  switch (assetType) {
    case 'IMAGE':
      return ImageIcon;
    case 'VIDEO':
      return Film;
    case 'AUDIO':
      return Music;
    default:
      return FileText;
  }
}

function AssetLibraryContent({ scope }: { scope: BrandScope }) {
  const t = useTranslations('assets');
  const locale = useLocale();
  const [selectedFolderId, setSelectedFolderId] = React.useState<string | null>(null);
  const [assetTypeFilter, setAssetTypeFilter] = React.useState<AssetType | ''>('');
  const [statusFilter, setStatusFilter] = React.useState<AssetStatus | ''>('');
  const [tagFilter, setTagFilter] = React.useState('');
  const [page, setPage] = React.useState(0);
  const [uploadOpen, setUploadOpen] = React.useState(false);
  const [selectedAsset, setSelectedAsset] = React.useState<AssetView | null>(null);
  const [quickDownloadUrl, setQuickDownloadUrl] = React.useState<string | null>(null);

  const foldersQuery = useAssetFolders(scope);
  const assetsQuery = useAssets(scope, {
    folderId: selectedFolderId,
    assetType: assetTypeFilter,
    status: statusFilter,
    tag: tagFilter,
    page,
    size: 12,
  });

  const createFolder = useCreateFolder(scope);
  const renameFolder = useRenameFolder(scope);
  const deleteFolder = useDeleteFolder(scope);
  const uploadPresigned = useUploadAssetPresigned(scope);
  const uploadDirect = useUploadAssetDirect(scope);
  const downloadMutation = useDownloadAssetUrl(scope);

  const folders = foldersQuery.data?.content ?? [];
  const assetsPage = assetsQuery.data;
  const assets = assetsPage?.content ?? [];

  const handleQuickDownload = async (assetId: string) => {
    try {
      const res = await downloadMutation.mutateAsync({ assetId });
      setQuickDownloadUrl(res.downloadUrl);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <FolderLock className="h-5 w-5 text-[var(--brand-accent)]" />
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {t('title')}
            </h1>
          </div>
          <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
        </div>

        <Button type="button" variant="primary" size="sm" onClick={() => setUploadOpen(true)}>
          <UploadCloud className="mr-1.5 h-4 w-4" />
          {t('uploadBtn')}
        </Button>
      </div>

      {quickDownloadUrl && (
        <div className="flex items-center justify-between gap-3 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-mint)]/50 px-4 py-2.5 text-xs">
          <div className="min-w-0">
            <span className="font-semibold text-[var(--text-primary)]">
              {t('detail.presignedReady')}:{' '}
            </span>
            <a
              href={quickDownloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="truncate font-mono underline"
            >
              {quickDownloadUrl}
            </a>
          </div>
          <button
            type="button"
            onClick={() => setQuickDownloadUrl(null)}
            className="shrink-0 font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {t('dismiss')}
          </button>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
        <FolderSidebar
          folders={folders}
          selectedFolderId={selectedFolderId}
          onSelectFolder={(id) => {
            setSelectedFolderId(id);
            setPage(0);
          }}
          onCreateFolder={async (name, parentFolderId) => {
            try {
              await createFolder.mutateAsync({ name, parentFolderId });
            } catch {
              // Handled globally via QueryProvider MutationCache
            }
          }}
          onRenameFolder={async (folderId, name) => {
            try {
              await renameFolder.mutateAsync({ folderId, name });
            } catch {
              // Handled globally via QueryProvider MutationCache
            }
          }}
          onDeleteFolder={async (folderId) => {
            try {
              await deleteFolder.mutateAsync(folderId);
              if (selectedFolderId === folderId) {
                setSelectedFolderId(null);
              }
            } catch {
              // Handled globally via QueryProvider MutationCache
            }
          }}
          isMutating={createFolder.isPending || renameFolder.isPending || deleteFolder.isPending}
        />

        <div className="space-y-4">
          {/* Filter bar */}
          <Card>
            <CardContent className="flex flex-wrap items-center gap-3 p-3">
              <div className="relative min-w-[180px] flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
                <Input
                  value={tagFilter}
                  onChange={(e) => {
                    setTagFilter(e.target.value);
                    setPage(0);
                  }}
                  placeholder={t('filters.tagPlaceholder')}
                  className="h-9 pl-8 text-xs"
                  aria-label={t('filters.tagPlaceholder')}
                />
              </div>

              <select
                value={assetTypeFilter}
                onChange={(e) => {
                  setAssetTypeFilter(e.target.value as AssetType | '');
                  setPage(0);
                }}
                aria-label={t('filters.typeLabel')}
                className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)]"
              >
                <option value="">{t('filters.allTypes')}</option>
                <option value="IMAGE">{humanizeAssetType('IMAGE', locale)}</option>
                <option value="VIDEO">{humanizeAssetType('VIDEO', locale)}</option>
                <option value="DOCUMENT">{humanizeAssetType('DOCUMENT', locale)}</option>
                <option value="AUDIO">{humanizeAssetType('AUDIO', locale)}</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as AssetStatus | '');
                  setPage(0);
                }}
                aria-label={t('filters.statusLabel')}
                className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)]"
              >
                <option value="">{t('filters.allStatuses')}</option>
                <option value="ACTIVE">{humanizeAssetStatus('ACTIVE', locale)}</option>
                <option value="PENDING_UPLOAD">
                  {humanizeAssetStatus('PENDING_UPLOAD', locale)}
                </option>
                <option value="ARCHIVED">{humanizeAssetStatus('ARCHIVED', locale)}</option>
              </select>
            </CardContent>
          </Card>

          {assetsQuery.isLoading ? (
            <LoadingSpinner text={t('loading')} />
          ) : assets.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{t('emptyTitle')}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{t('emptyDesc')}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {assets.map((asset) => {
                const Icon = getAssetIcon(asset.assetType);
                return (
                  <Card key={asset.id} className="flex flex-col justify-between">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[var(--surface-sage)] text-[var(--text-primary)]">
                            <Icon className="h-4 w-4" />
                          </div>
                          <CardTitle className="truncate text-sm">{asset.title}</CardTitle>
                        </div>
                        <Badge variant="outline" className="shrink-0 font-mono text-[10px]">
                          v{asset.currentVersionNo}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3 pt-1">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant={asset.status === 'ACTIVE' ? 'mint' : 'apricot'}>
                          {asset.status}
                        </Badge>
                        <Badge variant="outline">{asset.sourceType}</Badge>
                        {asset.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="outline" className="font-mono text-[10px]">
                            #{tag}
                          </Badge>
                        ))}
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5">
                        <Button
                          type="button"
                          variant="soft"
                          size="sm"
                          onClick={() => setSelectedAsset(asset)}
                        >
                          <SlidersHorizontal className="mr-1 h-3.5 w-3.5" />
                          {t('inspectBtn')}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={downloadMutation.isPending}
                          onClick={() => void handleQuickDownload(asset.id)}
                          aria-label={t('detail.downloadBtn')}
                        >
                          <Download className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          {assetsPage && assetsPage.totalPages > 1 && (
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>
                {t('pagination', {
                  page: assetsPage.page + 1,
                  totalPages: assetsPage.totalPages,
                  total: assetsPage.totalElements,
                })}
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={assetsPage.first}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                >
                  {t('prevPage')}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={assetsPage.last}
                  onClick={() => setPage((p) => p + 1)}
                >
                  {t('nextPage')}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      <AssetUploadDialog
        key={`upload-${selectedFolderId ?? 'root'}-${uploadOpen ? 'open' : 'closed'}`}
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        folders={folders}
        defaultFolderId={selectedFolderId}
        onUploadPresigned={(params) => uploadPresigned.mutateAsync(params)}
        onUploadDirect={(params) => uploadDirect.mutateAsync(params)}
        isUploading={uploadPresigned.isPending || uploadDirect.isPending}
      />

      {selectedAsset && (
        <AssetDetailModal
          key={selectedAsset.id}
          scope={scope}
          asset={selectedAsset}
          folders={folders}
          open={Boolean(selectedAsset)}
          onOpenChange={(isOpen) => {
            if (!isOpen) setSelectedAsset(null);
          }}
        />
      )}
    </div>
  );
}

export function AssetLibraryWorkspace() {
  const { activeOrgId, activeWorkspaceId, activeBrandId } = useTenantContext();

  return (
    <BrandSelectionGuard orgId={activeOrgId} workspaceId={activeWorkspaceId} brandId={activeBrandId}>
      {(scope) => <AssetLibraryContent scope={scope} />}
    </BrandSelectionGuard>
  );
}
