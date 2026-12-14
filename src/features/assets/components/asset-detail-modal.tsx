'use client';

import * as React from 'react';
import { Download, Link2, Trash2, Unlink, Upload } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useCampaigns } from '@/features/campaigns/hooks/use-campaigns';
import { humanizeAssetLinkTarget } from '@/lib/i18n/human-labels';
import {
  useAssetLinks,
  useAssetVersions,
  useDeleteAsset,
  useDownloadAssetUrl,
  useLinkAsset,
  useUnlinkAsset,
  useUpdateAsset,
  useUploadAssetVersion,
} from '../hooks/use-assets';
import type { AssetFolderView, AssetLinkTargetType, AssetView } from '../types/asset.types';

interface AssetDetailModalProps {
  scope: BrandScope;
  asset: AssetView;
  folders: AssetFolderView[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AssetDetailModal({
  scope,
  asset,
  folders,
  open,
  onOpenChange,
}: AssetDetailModalProps) {
  const t = useTranslations('assets.detail');
  const locale = useLocale();
  const [title, setTitle] = React.useState(asset.title);
  const [folderId, setFolderId] = React.useState(asset.folderId ?? '');
  const [tagsInput, setTagsInput] = React.useState(asset.tags.join(', '));
  const [activeTab, setActiveTab] = React.useState<'info' | 'versions' | 'links'>('info');
  const [downloadLink, setDownloadLink] = React.useState<string | null>(null);
  const [targetType, setTargetType] = React.useState<AssetLinkTargetType>('CAMPAIGN');
  const [targetId, setTargetId] = React.useState('');
  const [linkRole, setLinkRole] = React.useState('REFERENCE');
  const [confirmDelete, setConfirmDelete] = React.useState(false);

  const versionsQuery = useAssetVersions(scope, asset.id);
  const linksQuery = useAssetLinks(scope, asset.id);
  const campaignsQuery = useCampaigns(scope);

  const updateMutation = useUpdateAsset(scope);
  const deleteMutation = useDeleteAsset(scope);
  const downloadMutation = useDownloadAssetUrl(scope);
  const uploadVersionMutation = useUploadAssetVersion(scope);
  const linkMutation = useLinkAsset(scope);
  const unlinkMutation = useUnlinkAsset(scope);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const tags = tagsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    try {
      await updateMutation.mutateAsync({
        assetId: asset.id,
        payload: {
          title: title.trim() || asset.title,
          updateFolder: true,
          folderId: folderId || null,
          tags,
        },
      });
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handleDownload = async (versionNo?: number) => {
    try {
      const result = await downloadMutation.mutateAsync({ assetId: asset.id, versionNo });
      setDownloadLink(result.downloadUrl);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handleVersionFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await uploadVersionMutation.mutateAsync({ assetId: asset.id, file });
    } catch {
      // Handled globally via QueryProvider MutationCache
    } finally {
      e.target.value = '';
    }
  };

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetId.trim()) return;
    try {
      await linkMutation.mutateAsync({
        assetId: asset.id,
        payload: {
          targetType,
          targetId: targetId.trim(),
          linkRole: linkRole.trim() || undefined,
        },
      });
      setTargetId('');
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(asset.id);
      onOpenChange(false);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const campaigns = campaignsQuery.data?.content ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader>
        <div className="flex flex-wrap items-center gap-2 pr-6">
          <DialogTitle className="truncate">{asset.title}</DialogTitle>
          <Badge variant="mint">{asset.assetType}</Badge>
          <Badge variant="outline">v{asset.currentVersionNo}</Badge>
        </div>
        <DialogDescription className="font-mono text-xs">{asset.id}</DialogDescription>
      </DialogHeader>

      <div className="mt-4 flex gap-1.5 border-b border-[var(--border-subtle)] pb-2">
        {(['info', 'versions', 'links'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`rounded-[8px] px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === tab
                ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                : 'text-[var(--text-body)] hover:bg-[var(--bg-elevated)]'
            }`}
          >
            {t(`tabs.${tab}`)}
          </button>
        ))}
      </div>

      {activeTab === 'info' && (
        <form onSubmit={(e) => void handleSave(e)} className="mt-4 space-y-3">
          <div className="space-y-1">
            <label htmlFor="detail-title" className="text-xs font-medium text-[var(--text-primary)]">
              {t('titleLabel')}
            </label>
            <Input
              id="detail-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="detail-folder" className="text-xs font-medium text-[var(--text-primary)]">
              {t('folderLabel')}
            </label>
            <select
              id="detail-folder"
              value={folderId}
              onChange={(e) => setFolderId(e.target.value)}
              className="h-10 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
            >
              <option value="">{t('noFolder')}</option>
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="detail-tags" className="text-xs font-medium text-[var(--text-primary)]">
              {t('tagsLabel')}
            </label>
            <Input
              id="detail-tags"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />
          </div>

          {downloadLink && (
            <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-mint)]/40 p-2.5 text-xs">
              <p className="font-semibold text-[var(--text-primary)]">{t('presignedReady')}</p>
              <a
                href={downloadLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 block truncate font-mono text-[11px] underline"
              >
                {downloadLink}
              </a>
            </div>
          )}

          <DialogFooter className="pt-2">
            <div className="flex flex-1 items-center gap-2">
              {!confirmDelete ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 className="mr-1 h-3.5 w-3.5" />
                  {t('deleteBtn')}
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={deleteMutation.isPending}
                  onClick={() => void handleDelete()}
                >
                  {t('confirmDeleteBtn')}
                </Button>
              )}
              <Button
                type="button"
                variant="soft"
                size="sm"
                disabled={downloadMutation.isPending}
                onClick={() => void handleDownload()}
              >
                <Download className="mr-1 h-3.5 w-3.5" />
                {t('downloadBtn')}
              </Button>
            </div>
            <Button type="submit" variant="primary" size="sm" disabled={updateMutation.isPending}>
              {t('saveBtn')}
            </Button>
          </DialogFooter>
        </form>
      )}

      {activeTab === 'versions' && (
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-[var(--text-muted)]">{t('versionsHint')}</p>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:opacity-90">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploadVersionMutation.isPending ? t('uploading') : t('uploadVersionBtn')}</span>
              <input
                type="file"
                className="hidden"
                disabled={uploadVersionMutation.isPending}
                onChange={(e) => void handleVersionFile(e)}
              />
            </label>
          </div>

          <div className="max-h-60 space-y-2 overflow-y-auto">
            {(versionsQuery.data ?? []).map((v) => (
              <div
                key={v.id}
                className="flex items-center justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold">v{v.versionNo}</span>
                    <Badge variant="outline">{v.status}</Badge>
                    <span className="text-[var(--text-muted)]">
                      {Math.max(1, Math.round(v.sizeBytes / 1024))} KB
                    </span>
                  </div>
                  <p className="truncate font-mono text-[11px] text-[var(--text-muted)]">
                    {v.contentType}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="soft"
                  size="sm"
                  onClick={() => void handleDownload(v.versionNo)}
                >
                  <Download className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'links' && (
        <div className="mt-4 space-y-3">
          <form onSubmit={(e) => void handleAddLink(e)} className="grid gap-2 sm:grid-cols-3">
            <select
              value={targetType}
              onChange={(e) => {
                setTargetType(e.target.value as AssetLinkTargetType);
                setTargetId('');
              }}
              aria-label={t('targetTypeLabel')}
              className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
            >
              <option value="CAMPAIGN">{humanizeAssetLinkTarget('CAMPAIGN', locale)}</option>
              <option value="TASK">{humanizeAssetLinkTarget('TASK', locale)}</option>
            </select>

            {targetType === 'CAMPAIGN' && campaigns.length > 0 ? (
              <select
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                aria-label={t('targetIdLabel')}
                className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
              >
                <option value="">{t('selectCampaign')}</option>
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            ) : (
              <Input
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                placeholder={t('targetIdPlaceholder')}
                className="h-9 text-xs"
              />
            )}

            <div className="flex gap-1.5">
              <Input
                value={linkRole}
                onChange={(e) => setLinkRole(e.target.value)}
                placeholder="REFERENCE"
                className="h-9 text-xs"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={!targetId.trim() || linkMutation.isPending}
              >
                <Link2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </form>

          <div className="max-h-52 space-y-2 overflow-y-auto">
            {(linksQuery.data ?? []).length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">{t('noLinks')}</p>
            ) : (
              (linksQuery.data ?? []).map((lnk) => (
                <div
                  key={lnk.id}
                  className="flex items-center justify-between gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-mono font-semibold">{lnk.targetType}</span>{' '}
                    <span className="truncate font-mono text-[var(--text-muted)]">
                      {lnk.targetId}
                    </span>
                    {lnk.linkRole && (
                      <Badge variant="outline" className="ml-2">
                        {lnk.linkRole}
                      </Badge>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      unlinkMutation.mutate({ assetId: asset.id, linkId: lnk.id })
                    }
                    aria-label={t('unlinkBtn')}
                    className="rounded p-1 text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                  >
                    <Unlink className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </Dialog>
  );
}
