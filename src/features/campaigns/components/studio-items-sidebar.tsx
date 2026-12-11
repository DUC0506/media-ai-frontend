'use client';

import * as React from 'react';
import { FileText, Film, Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { humanizeChannel, humanizeCreativeStatus } from '@/lib/i18n/human-labels';
import { formatVariantLabel } from '../lib/studio-item-helpers';
import type { CreativeConcept, CreativeItem } from '../types/campaign.types';

const CHANNELS = ['FACEBOOK', 'INSTAGRAM', 'TIKTOK', 'SHOPEE', 'ZALO_OA'] as const;

export function StudioItemsSidebar({
  items,
  allItems,
  concepts,
  activeItemId,
  filterChannel,
  locale,
  onFilterChannelChange,
  onSelectItem,
  onOpenCreate,
  onRequestDelete,
}: {
  items: CreativeItem[];
  allItems: CreativeItem[];
  concepts: CreativeConcept[];
  activeItemId: string | null;
  filterChannel: string;
  locale: string;
  onFilterChannelChange: (channel: string) => void;
  onSelectItem: (item: CreativeItem) => void;
  onOpenCreate: () => void;
  onRequestDelete: (item: CreativeItem) => void;
}) {
  const isEn = locale === 'en';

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

      <div className="max-h-[520px] space-y-2 overflow-y-auto pr-0.5">
        {items.map((item) => {
          const isActive = item.id === activeItemId;
          const canDelete = item.status !== 'GENERATING' && item.status !== 'READY_TO_PUBLISH';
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
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)]/5 ring-1 ring-[var(--brand-primary)]/20'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--brand-accent)]'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectItem(item)}
                className="min-w-0 flex-1 cursor-pointer text-left"
              >
                <div className="flex items-center gap-1.5">
                  <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--brand-accent-ink)]" />
                  <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                    {formatVariantLabel(item, allItems, concepts, locale)}
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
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
