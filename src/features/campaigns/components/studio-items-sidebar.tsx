'use client';

import * as React from 'react';
import {
  ArrowUpDown,
  FileText,
  Film,
  Image as ImageIcon,
  Lightbulb,
  Plus,
  Trash2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { humanizeChannel, humanizeCreativeStatus } from '@/lib/i18n/human-labels';
import { formatVariantLabel } from '../lib/studio-item-helpers';
import type { CreativeConcept, CreativeItem } from '../types/campaign.types';

const CHANNELS = ['FACEBOOK', 'INSTAGRAM', 'TIKTOK', 'SHOPEE', 'ZALO_OA'] as const;

function formatShortTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  return `${hh}:${mm} · ${dd}/${mo}`;
}

export function StudioItemsSidebar({
  items,
  allItems,
  concepts,
  activeItemId,
  filterChannel,
  filterConceptId,
  sortOrder,
  locale,
  onFilterChannelChange,
  onFilterConceptChange,
  onSortOrderChange,
  onSelectItem,
  onOpenCreate,
  onRequestDelete,
}: {
  items: CreativeItem[];
  allItems: CreativeItem[];
  concepts: CreativeConcept[];
  activeItemId: string | null;
  filterChannel: string;
  filterConceptId: string;
  sortOrder: 'newest' | 'oldest';
  locale: string;
  onFilterChannelChange: (channel: string) => void;
  onFilterConceptChange: (conceptId: string) => void;
  onSortOrderChange: (order: 'newest' | 'oldest') => void;
  onSelectItem: (item: CreativeItem) => void;
  onOpenCreate: () => void;
  onRequestDelete: (item: CreativeItem) => void;
}) {
  const isEn = locale === 'en';

  const conceptMap = React.useMemo(() => {
    const map = new Map<string, CreativeConcept>();
    for (const c of concepts) map.set(c.id, c);
    return map;
  }, [concepts]);

  const newestItemId = React.useMemo(() => {
    let bestId: string | null = null;
    let bestTime = -1;
    for (const it of allItems) {
      const t = new Date(it.createdAt).getTime();
      if (t > bestTime) {
        bestTime = t;
        bestId = it.id;
      }
    }
    return bestId;
  }, [allItems]);

  const unlinkedCount = React.useMemo(
    () => allItems.filter((it) => !it.conceptId).length,
    [allItems]
  );

  return (
    <div className="space-y-3 rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
      <Button
        type="button"
        variant="primary"
        size="sm"
        className="w-full"
        onClick={onOpenCreate}
      >
        <Plus className="mr-1.5 h-4 w-4" />
        {isEn ? 'Create New Post' : 'Tạo bài đăng mới'}
      </Button>

      {/* Channel filter pills */}
      <div className="flex flex-wrap gap-1">
        <button
          type="button"
          onClick={() => onFilterChannelChange('ALL')}
          className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
            filterChannel === 'ALL'
              ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
              : 'bg-[var(--bg-canvas)] text-[var(--text-body)] hover:text-[var(--text-primary)]'
          }`}
        >
          {isEn ? 'All' : 'Tất cả'} ({allItems.length})
        </button>
        {CHANNELS.map((ch) => {
          const count = allItems.filter((i) => i.channel === ch).length;
          if (count === 0) return null;
          return (
            <button
              key={ch}
              type="button"
              onClick={() => onFilterChannelChange(ch)}
              className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                filterChannel === ch
                  ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                  : 'bg-[var(--bg-canvas)] text-[var(--text-body)] hover:text-[var(--text-primary)]'
              }`}
            >
              {humanizeChannel(ch, locale)} ({count})
            </button>
          );
        })}
      </div>

      {/* Concept filter + Chronological sort */}
      <div className="flex items-center gap-1.5">
        <select
          value={filterConceptId}
          onChange={(e) => onFilterConceptChange(e.target.value)}
          className="h-8 min-w-0 flex-1 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-[11px] text-[var(--text-primary)]"
          aria-label={isEn ? 'Filter by concept' : 'Lọc theo Concept'}
        >
          <option value="ALL">
            {isEn ? 'All Concepts' : 'Tất cả Concept'} ({allItems.length})
          </option>
          {concepts.map((c) => {
            const count = allItems.filter((it) => it.conceptId === c.id).length;
            if (count === 0) return null;
            return (
              <option key={c.id} value={c.id}>
                {c.title} ({count})
              </option>
            );
          })}
          {unlinkedCount > 0 && (
            <option value="NONE">
              {isEn ? `No concept (${unlinkedCount})` : `Chưa gắn Concept (${unlinkedCount})`}
            </option>
          )}
        </select>

        <button
          type="button"
          onClick={() => onSortOrderChange(sortOrder === 'newest' ? 'oldest' : 'newest')}
          title={isEn ? 'Toggle chronological order' : 'Đổi thứ tự mới / cũ'}
          className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-[11px] font-medium text-[var(--text-body)] hover:border-[var(--brand-primary)] hover:text-[var(--text-primary)]"
        >
          <ArrowUpDown className="h-3 w-3" />
          {sortOrder === 'newest'
            ? isEn
              ? 'Newest'
              : 'Mới nhất'
            : isEn
              ? 'Oldest'
              : 'Cũ nhất'}
        </button>
      </div>

      <div className="max-h-[520px] space-y-2 overflow-y-auto pr-0.5">
        {items.map((item) => {
          const isActive = item.id === activeItemId;
          const isNewest = item.id === newestItemId;
          const canDelete = item.status !== 'GENERATING' && item.status !== 'READY_TO_PUBLISH';
          const linkedConcept = item.conceptId ? conceptMap.get(item.conceptId) : undefined;
          const Icon =
            item.studioType === 'IMAGE'
              ? ImageIcon
              : item.formatType === 'VIDEO_SCRIPT' || item.studioType === 'VIDEO'
                ? Film
                : FileText;

          return (
            <div
              key={item.id}
              className={`group flex items-start justify-between gap-2 rounded-[12px] border p-2.5 transition-colors ${
                isActive
                  ? 'border-[var(--brand-primary)] border-l-4 border-l-[var(--brand-primary)] bg-[var(--brand-primary)]/5 ring-1 ring-[var(--brand-primary)]/20'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--brand-accent)]'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectItem(item)}
                className="min-w-0 flex-1 cursor-pointer text-left"
              >
                {/* Row 1: Title + Newest badge + Revision */}
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--brand-accent-ink)]" />
                    <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                      {formatVariantLabel(item, allItems, concepts, locale)}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {isNewest && (
                      <Badge variant="mint" className="px-1.5 py-0 text-[9px]">
                        {isEn ? 'New' : 'Mới nhất'}
                      </Badge>
                    )}
                    <span className="font-mono text-[10px] text-[var(--text-muted)]">
                      v{item.currentRevisionNo}
                    </span>
                  </div>
                </div>

                {/* Row 2: Dedicated Concept Line */}
                <div className="mt-1 flex items-center gap-1 text-[11px] text-[var(--text-body)]">
                  <Lightbulb className="h-3 w-3 shrink-0 text-amber-500" />
                  <span
                    className="truncate"
                    title={
                      linkedConcept?.title ??
                      (isEn ? 'No concept linked' : 'Chưa gắn Concept')
                    }
                  >
                    {linkedConcept?.title ??
                      (isEn ? 'No concept linked' : 'Chưa gắn Concept')}
                  </span>
                </div>

                {/* Row 3: Channel, Status, and Creation Time */}
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex flex-wrap items-center gap-1">
                    <Badge variant="outline" className="text-[10px]">
                      {humanizeChannel(item.channel, locale)}
                    </Badge>
                    <Badge
                      variant={
                        item.status === 'APPROVED' || item.status === 'READY_TO_PUBLISH'
                          ? 'mint'
                          : item.status === 'FAILED' || item.status === 'REJECTED'
                            ? 'danger'
                            : 'default'
                      }
                      className="text-[10px]"
                    >
                      {humanizeCreativeStatus(item.status, locale)}
                    </Badge>
                  </div>
                  <span className="font-mono text-[10px] text-[var(--text-muted)]">
                    {formatShortTimestamp(item.createdAt)}
                  </span>
                </div>
              </button>

              {canDelete && (
                <button
                  type="button"
                  aria-label={isEn ? 'Delete variant' : 'Xóa biến thể'}
                  onClick={() => onRequestDelete(item)}
                  className="cursor-pointer rounded-md p-1 text-[var(--text-muted)] opacity-70 transition-opacity hover:bg-rose-500/10 hover:text-rose-600 group-hover:opacity-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
