'use client';

import * as React from 'react';
import { UploadCloud } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import type { AssetFolderView } from '../types/asset.types';

interface AssetUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  folders: AssetFolderView[];
  defaultFolderId: string | null;
  onUploadPresigned: (params: {
    file: File;
    title?: string;
    folderId?: string | null;
    tags?: string[];
    onProgress?: (percent: number) => void;
  }) => Promise<unknown>;
  onUploadDirect: (params: {
    file: File;
    title?: string;
    folderId?: string | null;
    tags?: string[];
  }) => Promise<unknown>;
  isUploading: boolean;
}

export function AssetUploadDialog({
  open,
  onOpenChange,
  folders,
  defaultFolderId,
  onUploadPresigned,
  onUploadDirect,
  isUploading,
}: AssetUploadDialogProps) {
  const t = useTranslations('assets.upload');
  const [file, setFile] = React.useState<File | null>(null);
  const [title, setTitle] = React.useState('');
  const [folderId, setFolderId] = React.useState<string>(defaultFolderId ?? '');
  const [tagsInput, setTagsInput] = React.useState('');
  const [mode, setMode] = React.useState<'presigned' | 'direct'>('presigned');
  const [progress, setProgress] = React.useState(0);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setErrorMsg(null);
    setProgress(0);

    const parsedTags = tagsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      if (mode === 'presigned') {
        await onUploadPresigned({
          file,
          title: title.trim() || undefined,
          folderId: folderId || null,
          tags: parsedTags.length > 0 ? parsedTags : undefined,
          onProgress: (pct) => setProgress(pct),
        });
      } else {
        await onUploadDirect({
          file,
          title: title.trim() || undefined,
          folderId: folderId || null,
          tags: parsedTags.length > 0 ? parsedTags : undefined,
        });
      }
      onOpenChange(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t('errorFallback'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader>
        <DialogTitle>{t('title')}</DialogTitle>
        <DialogDescription>{t('description')}</DialogDescription>
      </DialogHeader>

      <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="asset-file-input" className="text-xs font-medium text-[var(--text-primary)]">
            {t('fileLabel')}
          </label>
          <Input
            id="asset-file-input"
            type="file"
            onChange={(e) => {
              const selected = e.target.files?.[0] ?? null;
              setFile(selected);
              if (selected && !title.trim()) {
                setTitle(selected.name);
              }
            }}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="asset-title-input" className="text-xs font-medium text-[var(--text-primary)]">
            {t('titleLabel')}
          </label>
          <Input
            id="asset-title-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t('titlePlaceholder')}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="asset-folder-select" className="text-xs font-medium text-[var(--text-primary)]">
              {t('folderLabel')}
            </label>
            <select
              id="asset-folder-select"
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

          <div className="space-y-1.5">
            <label htmlFor="asset-tags-input" className="text-xs font-medium text-[var(--text-primary)]">
              {t('tagsLabel')}
            </label>
            <Input
              id="asset-tags-input"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder={t('tagsPlaceholder')}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2">
          <button
            type="button"
            onClick={() => setMode('presigned')}
            className={`flex-1 rounded-[8px] px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'presigned'
                ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                : 'text-[var(--text-body)] hover:bg-[var(--bg-elevated)]'
            }`}
          >
            {t('modePresigned')}
          </button>
          <button
            type="button"
            onClick={() => setMode('direct')}
            className={`flex-1 rounded-[8px] px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'direct'
                ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                : 'text-[var(--text-body)] hover:bg-[var(--bg-elevated)]'
            }`}
          >
            {t('modeDirect')}
          </button>
        </div>

        {isUploading && mode === 'presigned' && (
          <div className="space-y-1">
            <div className="flex justify-between font-mono text-[11px] text-[var(--text-muted)]">
              <span>{t('uploading')}</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
              <div
                className="h-full bg-[var(--brand-accent)] transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {errorMsg && (
          <p className="rounded-[10px] border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
            {errorMsg}
          </p>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t('cancelBtn')}
          </Button>
          <Button type="submit" variant="primary" disabled={!file || isUploading}>
            <UploadCloud className="mr-1.5 h-4 w-4" />
            {isUploading ? t('uploading') : t('submitBtn')}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
