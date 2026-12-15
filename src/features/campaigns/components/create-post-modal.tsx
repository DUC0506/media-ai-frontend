'use client';

import * as React from 'react';
import Link from 'next/link';
import { FileText, Film, Image as ImageIcon, Loader2, Sparkles } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ApiError } from '@/lib/api/api-error';
import { humanizeChannel } from '@/lib/i18n/human-labels';
import { notify } from '@/stores/notification.store';
import { CostPill } from './cost-pill';
import type { CreativeConcept, CreativeFormatType, CreativeItem } from '../types/campaign.types';

export type CreationMode = 'post_with_image' | 'text_only' | 'image_only' | 'video';

const CHANNELS = ['FACEBOOK', 'INSTAGRAM', 'TIKTOK', 'SHOPEE', 'ZALO_OA'] as const;

const GOAL_PRESETS = [
  {
    id: 'sales',
    viLabel: 'Đẩy doanh số / Khuyến mãi',
    enLabel: 'Drive Sales & Promo',
    format: 'AD_COPY' as CreativeFormatType,
    viHint: 'Nhấn mạnh ưu đãi hấp dẫn, lợi ích nổi bật và kêu gọi mua ngay',
    enHint: 'Highlight promo offer, key benefits, and strong call-to-action',
  },
  {
    id: 'product',
    viLabel: 'Giới thiệu sản phẩm',
    enLabel: 'Product Spotlight',
    format: 'CAPTION' as CreativeFormatType,
    viHint: 'Giới thiệu công dụng chính của sản phẩm một cách gần gũi, dễ hiểu',
    enHint: 'Showcase main product benefits in a clear, friendly tone',
  },
  {
    id: 'story',
    viLabel: 'Kể chuyện thương hiệu',
    enLabel: 'Brand Storytelling',
    format: 'STORYTELLING' as CreativeFormatType,
    viHint: 'Chia sẻ câu chuyện cảm xúc gắn với nhu cầu hàng ngày của khách hàng',
    enHint: 'Share an emotional everyday story connecting with customers',
  },
  {
    id: 'engage',
    viLabel: 'Tăng tương tác',
    enLabel: 'Boost Engagement',
    format: 'CAPTION' as CreativeFormatType,
    viHint: 'Đặt câu hỏi gợi mở để khách hàng bình luận và chia sẻ',
    enHint: 'Ask an engaging question to spark comments and shares',
  },
] as const;

export function CreatePostModal({
  open,
  onOpenChange,
  initialMode = 'post_with_image',
  initialConceptId = null,
  initialChannel = null,
  initialFormatType = null,
  initialNote = null,
  initialSlotOrder = null,
  initialVisualCount = 1,
  campaignName,
  concepts,
  locale,
  estimateContentCost,
  estimateImageCost,
  generateContent,
  generateImage,
  isPending,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialMode?: CreationMode;
  initialConceptId?: string | null;
  initialChannel?: string | null;
  initialFormatType?: string | null;
  initialNote?: string | null;
  initialSlotOrder?: string | null;
  initialVisualCount?: number;
  campaignName: string;
  concepts: CreativeConcept[];
  locale: string;
  estimateContentCost: () => Promise<{
    estimatedCredits: number;
    estimatedCostMicroUsd: number;
    campaignWithinCap: boolean;
    organizationCreditLimit: number;
  }>;
  estimateImageCost: () => Promise<{
    estimatedCredits: number;
    estimatedCostMicroUsd: number;
    campaignWithinCap: boolean;
    organizationCreditLimit: number;
  }>;
  generateContent: (payload: {
    formatType: CreativeFormatType;
    channel: string;
    conceptId?: string;
    tone?: string;
    instructions?: string;
  }) => Promise<{ item: CreativeItem }>;
  generateImage: (payload: {
    formatType: CreativeFormatType;
    channel?: string;
    aspectRatio?: string;
    prompt: string;
    conceptId?: string;
    parentItemId?: string;
  }) => Promise<{ item: CreativeItem }>;
  isPending: boolean;
  onCreated: (items: CreativeItem[], primaryItem: CreativeItem) => void;
}) {
  const t = useTranslations('campaigns.studio');
  const tCommon = useTranslations('common');
  const isEn = locale === 'en';

  const [channel, setChannel] = React.useState<string>(() => initialChannel || 'FACEBOOK');
  const [modeOverride, setModeOverride] = React.useState<CreationMode | null>(null);
  const mode = modeOverride ?? initialMode;
  const [goalId, setGoalId] = React.useState<string>(() => {
    if (initialFormatType === 'AD_COPY') return 'sales';
    if (initialFormatType === 'STORYTELLING') return 'story';
    if (initialFormatType === 'CAPTION') return 'product';
    return 'sales';
  });
  const [note, setNote] = React.useState<string>(() => initialNote || '');
  const [aspectRatio, setAspectRatio] = React.useState<string>('1:1');
  const [imageCount, setImageCount] = React.useState<number>(() =>
    Math.min(4, Math.max(1, initialVisualCount || 1))
  );
  const [conceptIdOverride, setConceptIdOverride] = React.useState<string | null>(null);
  const conceptId = conceptIdOverride ?? initialConceptId ?? '';

  React.useEffect(() => {
    if (!open) return;
    if (initialChannel) setChannel(initialChannel);
    if (initialFormatType === 'AD_COPY') setGoalId('sales');
    else if (initialFormatType === 'STORYTELLING') setGoalId('story');
    else if (initialFormatType === 'CAPTION') setGoalId('product');
    if (initialNote !== null && initialNote !== undefined) setNote(initialNote);
    if (initialVisualCount && initialVisualCount >= 1) {
      setImageCount(Math.min(4, initialVisualCount));
    }
  }, [open, initialChannel, initialFormatType, initialNote, initialVisualCount]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setModeOverride(null);
      setConceptIdOverride(null);
    }
    onOpenChange(nextOpen);
  };

  const selectedGoal = GOAL_PRESETS.find((g) => g.id === goalId) ?? GOAL_PRESETS[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const goalPrompt = isEn ? selectedGoal.enHint : selectedGoal.viHint;
    const combinedInstructions = note.trim() ? `${goalPrompt}. ${note.trim()}` : goalPrompt;

    try {
      if (mode === 'image_only') {
        const imgRes = await generateImage({
          formatType: 'PRODUCT_AD_IMAGE',
          channel,
          aspectRatio: channel === 'TIKTOK' ? '9:16' : aspectRatio,
          prompt: note.trim() || `${campaignName} - ${goalPrompt}`,
          conceptId: conceptId || undefined,
        });
        onCreated([imgRes.item], imgRes.item);
        handleOpenChange(false);
        setNote('');
        notify.success(t('queuedTitle'), t('imageQueuedMsg'));
        return;
      }

      const formatType: CreativeFormatType = mode === 'video' ? 'VIDEO_SCRIPT' : selectedGoal.format;
      const contentRes = await generateContent({
        formatType,
        channel,
        conceptId: conceptId || undefined,
        instructions: combinedInstructions,
      });

      const created: CreativeItem[] = [contentRes.item];
      if (mode === 'post_with_image') {
        const angleHints = [
          'Main hero visual',
          'Close-up product benefit detail',
          'Lifestyle usage scene',
          'Offer & CTA highlight',
        ];
        const totalImages = Math.min(4, Math.max(1, imageCount));
        for (let idx = 0; idx < totalImages; idx += 1) {
          const baseImgPrompt = note.trim() || `${campaignName} - ${goalPrompt}`;
          const shotPrompt =
            totalImages === 1
              ? baseImgPrompt
              : `${baseImgPrompt} — Shot ${idx + 1}/${totalImages}: ${angleHints[idx % angleHints.length]}`;
          const imgRes = await generateImage({
            formatType: 'SOCIAL_POST_IMAGE',
            channel,
            aspectRatio: channel === 'TIKTOK' ? '9:16' : aspectRatio,
            prompt: shotPrompt,
            conceptId: conceptId || undefined,
            parentItemId: contentRes.item.id,
          });
          created.push(imgRes.item);
        }
      }

      onCreated(created, contentRes.item);
      handleOpenChange(false);
      setNote('');
      notify.success(t('queuedTitle'), t('contentQueuedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogHeader>
        <DialogTitle className="flex flex-wrap items-center gap-2">
          <span>
            {isEn ? 'Create New Post in 30 Seconds' : 'Tạo bài đăng mới trong 30 giây'}
          </span>
          {initialSlotOrder && (
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              {isEn ? `From Content Plan · Post #${initialSlotOrder}` : `Từ Kế hoạch · Bài #${initialSlotOrder}`}
            </span>
          )}
        </DialogTitle>
        <DialogDescription>
          {isEn
            ? 'Pick a channel, format, and goal — AI already knows your Brand Brain.'
            : 'Chỉ cần chọn kênh, kiểu bài và mục tiêu — AI đã tự nhớ thông tin thương hiệu của bạn.'}
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-4">
        {/* 1. Channel */}
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[var(--text-primary)]">
            {isEn ? '1. Where will you post?' : '1. Bạn muốn đăng lên đâu?'}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {CHANNELS.map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setChannel(ch)}
                className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  channel === ch
                    ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-body)]'
                }`}
              >
                {humanizeChannel(ch, locale)}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Creation Type */}
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[var(--text-primary)]">
            {isEn ? '2. What do you want to create?' : '2. Bạn muốn tạo kiểu gì?'}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[
              {
                id: 'post_with_image' as const,
                icon: Sparkles,
                title: isEn ? 'Post + AI Image' : 'Bài viết + Ảnh AI',
                sub: isEn ? 'Recommended' : 'Khuyên dùng',
              },
              {
                id: 'text_only' as const,
                icon: FileText,
                title: isEn ? 'Text Post Only' : 'Chỉ viết bài (Text)',
                sub: isEn ? 'Fast caption' : 'Viết nhanh',
              },
              {
                id: 'image_only' as const,
                icon: ImageIcon,
                title: isEn ? 'Product Image' : 'Thiết kế Ảnh',
                sub: isEn ? 'Visual & text' : 'Ảnh bán hàng',
              },
              {
                id: 'video' as const,
                icon: Film,
                title: isEn ? 'Short Video' : 'Video ngắn',
                sub: isEn ? 'Script & scenes' : 'Kịch bản video',
              },
            ].map((opt) => {
              const Icon = opt.icon;
              const active = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setModeOverride(opt.id)}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-[12px] border p-2.5 text-left transition-colors ${
                    active
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)]/5 ring-1 ring-[var(--brand-primary)]/30'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--brand-accent)]'
                  }`}
                >
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-accent-ink)]" />
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">{opt.title}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">{opt.sub}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {mode === 'post_with_image' && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-medium text-[var(--text-primary)]">
                {isEn ? 'Number of images:' : 'Số ảnh tạo ra:'}
              </span>
              {[1, 2, 3, 4].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setImageCount(cnt)}
                  className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    imageCount === cnt
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-body)]'
                  }`}
                >
                  {isEn ? `${cnt} img` : `${cnt} ảnh`}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 3. Goal Presets */}
        {mode !== 'image_only' && (
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              {isEn ? '3. Pick a quick goal' : '3. Chọn mục tiêu bài viết'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {GOAL_PRESETS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGoalId(g.id)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    goalId === g.id
                      ? 'bg-[var(--brand-accent)] text-white'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-body)]'
                  }`}
                >
                  {isEn ? g.enLabel : g.viLabel}
                </button>
              ))}
            </div>
          </div>
        )}

        {(mode === 'post_with_image' || mode === 'image_only') && (
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-semibold text-[var(--text-primary)]">
              {isEn ? 'Image Aspect Ratio' : 'Khung hình ảnh'}
            </label>
            <select
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value)}
              className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold"
            >
              <option value="1:1">1:1 (Vuông)</option>
              <option value="4:5">4:5 (Dọc Facebook/IG)</option>
              <option value="9:16">9:16 (Dọc TikTok/Story)</option>
              <option value="16:9">16:9 (Ngang)</option>
            </select>
          </div>
        )}

        {concepts.length > 0 && (
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-[var(--text-primary)]">
              {t('conceptLabel')}
            </label>
            <select
              value={conceptId}
              onChange={(e) => setConceptIdOverride(e.target.value)}
              className="flex h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs"
            >
              <option value="">{t('noConcept')}</option>
              {concepts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-[var(--text-primary)]">
            {isEn
              ? 'Anything specific to highlight? (optional)'
              : 'Bạn muốn nhấn mạnh điều gì? (không bắt buộc)'}
          </label>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={
              isEn
                ? 'e.g., 20% off until Sunday, free shipping...'
                : 'VD: Giảm 20% cuối tuần, freeship toàn quốc...'
            }
            className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
          />
        </div>

        <CostPill
          estimateKey={`modal:${mode}:${channel}:${goalId}`}
          estimate={mode === 'image_only' ? estimateImageCost : estimateContentCost}
        />

        {mode === 'video' && (
          <div className="text-right">
            <Link
              href="/video-studio"
              className="text-xs font-semibold text-[var(--brand-accent-ink)] underline"
            >
              {isEn ? 'Or open full Video Studio →' : 'Hoặc mở Video Studio đầy đủ →'}
            </Link>
          </div>
        )}

        <DialogFooter>
          <Button type="button" variant="soft" size="sm" onClick={() => handleOpenChange(false)}>
            {tCommon('cancel')}
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={isPending}>
            {isPending ? (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
            )}
            {isEn ? 'Create Now' : 'Tạo bài ngay'}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
