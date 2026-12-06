'use client';

import * as React from 'react';
import { Folder, FolderOpen, FolderPlus, Pencil, Trash2, Check, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { AssetFolderView } from '../types/asset.types';

interface FolderSidebarProps {
  folders: AssetFolderView[];
  selectedFolderId: string | null;
  onSelectFolder: (folderId: string | null) => void;
  onCreateFolder: (name: string, parentFolderId?: string | null) => Promise<void>;
  onRenameFolder: (folderId: string, name: string) => Promise<void>;
  onDeleteFolder: (folderId: string) => Promise<void>;
  isMutating?: boolean;
}

export function FolderSidebar({
  folders,
  selectedFolderId,
  onSelectFolder,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  isMutating = false,
}: FolderSidebarProps) {
  const t = useTranslations('assets.folders');
  const [newName, setNewName] = React.useState('');
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editName, setEditName] = React.useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    await onCreateFolder(trimmed, selectedFolderId);
    setNewName('');
  };

  const handleRenameSubmit = async (folderId: string) => {
    const trimmed = editName.trim();
    if (!trimmed) return;
    await onRenameFolder(folderId, trimmed);
    setEditingId(null);
    setEditName('');
  };

  return (
    <aside className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xs">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          {t('title')}
        </h2>
      </div>

      <div className="space-y-1">
        <button
          type="button"
          onClick={() => onSelectFolder(null)}
          className={`flex w-full items-center gap-2 rounded-[10px] px-3 py-2 text-left text-[13px] font-medium transition-colors cursor-pointer ${
            selectedFolderId === null
              ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
              : 'text-[var(--text-body)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
          }`}
        >
          <FolderOpen className="h-4 w-4 shrink-0" />
          <span className="truncate">{t('allAssets')}</span>
        </button>

        {folders.map((folder) => {
          const isSelected = selectedFolderId === folder.id;
          const isEditing = editingId === folder.id;

          if (isEditing) {
            return (
              <div key={folder.id} className="flex items-center gap-1 py-1">
                <Input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="h-8 text-xs"
                  aria-label={t('renameLabel')}
                />
                <button
                  type="button"
                  onClick={() => void handleRenameSubmit(folder.id)}
                  disabled={isMutating}
                  aria-label={t('saveRename')}
                  className="rounded-lg p-1.5 text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  aria-label={t('cancelRename')}
                  className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          }

          return (
            <div
              key={folder.id}
              className={`group flex items-center justify-between gap-1 rounded-[10px] px-2.5 py-1.5 text-[13px] transition-colors ${
                isSelected
                  ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                  : 'text-[var(--text-body)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectFolder(folder.id)}
                className="flex min-w-0 flex-1 items-center gap-2 text-left font-medium cursor-pointer"
              >
                <Folder className="h-4 w-4 shrink-0" />
                <span className="truncate">
                  {folder.parentFolderId ? `↳ ${folder.name}` : folder.name}
                </span>
              </button>
              <div className="flex shrink-0 items-center gap-0.5 opacity-80 group-hover:opacity-100">
                <button
                  type="button"
                  aria-label={t('renameBtn')}
                  onClick={() => {
                    setEditingId(folder.id);
                    setEditName(folder.name);
                  }}
                  className="rounded p-1 hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                >
                  <Pencil className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  aria-label={t('deleteBtn')}
                  disabled={isMutating}
                  onClick={() => void onDeleteFolder(folder.id)}
                  className="rounded p-1 hover:bg-rose-500/20 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={(e) => void handleCreate(e)} className="mt-4 flex items-center gap-1.5">
        <Input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder={t('newPlaceholder')}
          className="h-9 text-xs"
          aria-label={t('newPlaceholder')}
        />
        <Button
          type="submit"
          variant="soft"
          size="sm"
          disabled={isMutating || !newName.trim()}
          aria-label={t('createBtn')}
          className="h-9 px-2.5"
        >
          <FolderPlus className="h-4 w-4" />
        </Button>
      </form>
    </aside>
  );
}
