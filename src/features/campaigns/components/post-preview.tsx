'use client';

import * as React from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  Send,
  Share2,
  ShoppingBag,
  ThumbsUp,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { humanizeChannel, humanizeCreativeStatus } from '@/lib/i18n/human-labels';

export interface PreviewMediaSlide {
  url: string;
  mediaType: 'IMAGE' | 'VIDEO';
  overlayText?: string | null;
}

/**
 * Platform-oriented social post preview supporting single or multi-slide images & videos.
 * Presentation only: it never sends anything to the channel.
 */
export function PostPreview({
  channel,
  brandName,
  body,
  imageUrl,
  mediaType,
  mediaItems,
  overlayText,
  aspectRatio,
  reviewStatus,
}: {
  channel: string;
  brandName?: string | null;
  body?: string | null;
  imageUrl?: string | null;
  mediaType?: 'IMAGE' | 'VIDEO' | null;
  mediaItems?: PreviewMediaSlide[];
  overlayText?: string | null;
  aspectRatio?: string | null;
  reviewStatus?: string | null;
}) {
  const t = useTranslations('campaigns.studio');
  const locale = useLocale();
  const name = brandName?.trim() || t('previewBrandFallback');
  const normalizedChannel = channel.toUpperCase();
  const handle = `@${name.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'brand'}`;
  const isVertical = aspectRatio === '9:16' || normalizedChannel === 'TIKTOK';

  const slides: PreviewMediaSlide[] = React.useMemo(() => {
    if (mediaItems && mediaItems.length > 0) {
      return mediaItems;
    }
    if (imageUrl) {
      return [{ url: imageUrl, mediaType: mediaType === 'VIDEO' ? 'VIDEO' : 'IMAGE', overlayText }];
    }
    return [];
  }, [imageUrl, mediaItems, mediaType, overlayText]);

  const [slideIndex, setSlideIndex] = React.useState(0);
  const safeIndex = slides.length > 0 ? Math.min(slideIndex, slides.length - 1) : 0;
  const currentSlide = slides[safeIndex] ?? null;
  const activeOverlay = currentSlide?.overlayText ?? overlayText;

  const mediaBlock = currentSlide ? (
    <div className="relative overflow-hidden bg-[var(--bg-canvas)]">
      {currentSlide.mediaType === 'VIDEO' ? (
        <video
          src={currentSlide.url}
          controls
          className={`w-full object-cover ${isVertical ? 'aspect-[9/16] max-h-96' : 'max-h-80'}`}
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={currentSlide.url}
          alt=""
          className={`w-full object-cover ${isVertical ? 'aspect-[9/16] max-h-96' : 'max-h-80'}`}
        />
      )}

      {slides.length > 1 && (
        <>
          <span
            data-testid="preview-slide-counter"
            className="absolute right-2.5 top-2.5 rounded-full bg-black/65 px-2 py-0.5 font-mono text-[10px] font-semibold text-white"
          >
            {safeIndex + 1} / {slides.length}
          </span>
          <button
            type="button"
            aria-label={locale === 'en' ? 'Previous media' : 'Ảnh/video trước'}
            onClick={() => setSlideIndex((safeIndex - 1 + slides.length) % slides.length)}
            className="absolute left-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-black/55 p-1 text-white hover:bg-black/75"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label={locale === 'en' ? 'Next media' : 'Ảnh/video tiếp theo'}
            onClick={() => setSlideIndex((safeIndex + 1) % slides.length)}
            className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-black/55 p-1 text-white hover:bg-black/75"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </>
      )}

      {activeOverlay ? (
        <div className="pointer-events-none absolute inset-x-3 bottom-3 rounded-[10px] bg-black/65 px-3 py-1.5 text-center text-xs font-semibold text-white backdrop-blur-xs">
          {activeOverlay}
        </div>
      ) : null}
    </div>
  ) : overlayText ? (
    <div className="mx-3.5 mb-3 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-mint)]/40 px-3 py-2 text-xs font-semibold text-[var(--text-primary)]">
      {overlayText}
    </div>
  ) : null;

  if (normalizedChannel === 'TIKTOK') {
    return (
      <div
        data-testid="post-preview-tiktok"
        className="relative mx-auto flex h-[420px] w-full max-w-[260px] flex-col justify-between overflow-hidden rounded-[22px] border border-zinc-800 bg-zinc-950 text-white shadow-md"
      >
        {currentSlide &&
          (currentSlide.mediaType === 'VIDEO' ? (
            <video
              src={currentSlide.url}
              controls
              className="absolute inset-0 h-full w-full object-cover opacity-90"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={currentSlide.url}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-80"
            />
          ))}
        <div className="relative z-10 flex items-center justify-between px-3.5 pt-3 text-[11px]">
          <span className="rounded-full bg-black/50 px-2 py-0.5 font-semibold">
            TikTok{slides.length > 1 ? ` · ${safeIndex + 1}/${slides.length}` : ''}
          </span>
          {reviewStatus && (
            <Badge variant="outline" className="border-white/30 bg-black/50 text-[10px] text-white">
              {humanizeCreativeStatus(reviewStatus, locale)}
            </Badge>
          )}
        </div>

        <div className="relative z-10 flex items-end justify-between gap-2 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3.5 pt-10">
          <div className="min-w-0 flex-1 space-y-1">
            <p className="truncate text-xs font-bold">{handle}</p>
            {activeOverlay && (
              <p className="rounded bg-white/15 px-2 py-0.5 text-[11px] font-semibold">
                {activeOverlay}
              </p>
            )}
            <p className="line-clamp-4 whitespace-pre-wrap text-xs leading-snug text-zinc-100">
              {body || t('previewNoText')}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-center gap-3 text-[10px]">
            <Heart className="h-4 w-4" />
            <MessageCircle className="h-4 w-4" />
            <Bookmark className="h-4 w-4" />
            <Share2 className="h-4 w-4" />
          </div>
        </div>
      </div>
    );
  }

  if (normalizedChannel === 'INSTAGRAM') {
    return (
      <div
        data-testid="post-preview-instagram"
        className="mx-auto w-full max-w-sm overflow-hidden rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm"
      >
        <div className="flex items-center justify-between px-3.5 py-2.5">
          <div className="flex items-center gap-2.5">
            <div
              aria-hidden
              className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-xs font-bold text-white"
            >
              {name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-xs font-semibold text-[var(--text-primary)]">{handle}</p>
              <p className="text-[10px] text-[var(--text-muted)]">Instagram</p>
            </div>
          </div>
          {reviewStatus && (
            <Badge variant="outline" className="text-[10px]">
              {humanizeCreativeStatus(reviewStatus, locale)}
            </Badge>
          )}
        </div>

        {mediaBlock ?? (
          <div className="flex h-40 items-center justify-center bg-[var(--bg-canvas)] text-xs text-[var(--text-muted)]">
            Instagram Visual Frame ({aspectRatio || '1:1'})
          </div>
        )}

        <div className="flex items-center justify-between px-3.5 py-2 text-[var(--text-primary)]">
          <div className="flex items-center gap-3">
            <Heart className="h-4 w-4" />
            <MessageCircle className="h-4 w-4" />
            <Send className="h-4 w-4" />
          </div>
          <Bookmark className="h-4 w-4" />
        </div>

        <p className="whitespace-pre-wrap px-3.5 pb-3.5 text-xs leading-relaxed text-[var(--text-primary)]">
          <span className="mr-1.5 font-semibold">{handle}</span>
          {body || t('previewNoText')}
        </p>
      </div>
    );
  }

  if (normalizedChannel === 'SHOPEE') {
    return (
      <div
        data-testid="post-preview-shopee"
        className="mx-auto w-full max-w-sm overflow-hidden rounded-[16px] border border-orange-500/30 bg-[var(--bg-surface)] shadow-sm"
      >
        <div className="flex items-center justify-between bg-orange-500 px-3.5 py-2 text-white">
          <span className="flex items-center gap-1.5 text-xs font-bold">
            <ShoppingBag className="h-3.5 w-3.5" />
            Shopee Mall · {name}
          </span>
          {reviewStatus && (
            <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-semibold">
              {humanizeCreativeStatus(reviewStatus, locale)}
            </span>
          )}
        </div>

        {mediaBlock}

        <div className="space-y-2 p-3.5">
          <p className="whitespace-pre-wrap text-xs leading-relaxed text-[var(--text-primary)]">
            {body || t('previewNoText')}
          </p>
          <div className="flex gap-2 pt-1">
            <span className="flex-1 rounded-[8px] border border-orange-500 py-1.5 text-center text-[11px] font-semibold text-orange-600">
              {locale === 'en' ? 'Add to Cart' : 'Thêm vào giỏ'}
            </span>
            <span className="flex-1 rounded-[8px] bg-orange-500 py-1.5 text-center text-[11px] font-semibold text-white">
              {locale === 'en' ? 'Buy Now' : 'Mua ngay'}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (normalizedChannel === 'ZALO_OA') {
    return (
      <div
        data-testid="post-preview-zalo"
        className="mx-auto w-full max-w-sm overflow-hidden rounded-[16px] border border-sky-500/30 bg-[var(--bg-surface)] shadow-sm"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-sky-500/10 px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-600 text-[11px] font-bold text-white">
              OA
            </span>
            <div>
              <p className="text-xs font-semibold text-[var(--text-primary)]">{name}</p>
              <p className="text-[10px] text-sky-700 dark:text-sky-300">Zalo Official Account</p>
            </div>
          </div>
          {reviewStatus && (
            <Badge variant="outline" className="text-[10px]">
              {humanizeCreativeStatus(reviewStatus, locale)}
            </Badge>
          )}
        </div>

        {mediaBlock}

        <p className="whitespace-pre-wrap px-3.5 py-3 text-xs leading-relaxed text-[var(--text-primary)]">
          {body || t('previewNoText')}
        </p>

        <div className="border-t border-[var(--border-subtle)] px-3.5 py-2 text-center text-xs font-semibold text-sky-600">
          {locale === 'en' ? 'Learn more →' : 'Xem chi tiết →'}
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="post-preview-facebook"
      className="mx-auto w-full max-w-sm overflow-hidden rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm"
    >
      <div className="flex items-center justify-between gap-2 px-3.5 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            aria-hidden
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary)] text-sm font-semibold text-[var(--brand-primary-foreground)]"
          >
            {name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-[var(--text-primary)]">{name}</p>
            <p className="text-[11px] text-[var(--text-muted)]">
              {humanizeChannel(channel, locale)} · {t('previewJustNow')}
            </p>
          </div>
        </div>
        {reviewStatus && (
          <Badge variant="outline" className="shrink-0 text-[10px]">
            {humanizeCreativeStatus(reviewStatus, locale)}
          </Badge>
        )}
      </div>

      {body ? (
        <p className="whitespace-pre-wrap px-3.5 pb-3 text-sm leading-relaxed text-[var(--text-primary)]">
          {body}
        </p>
      ) : !currentSlide ? (
        <p className="px-3.5 pb-3 text-xs text-[var(--text-muted)]">{t('previewNoText')}</p>
      ) : null}

      {mediaBlock}

      <div className="flex justify-around border-t border-[var(--border-subtle)] px-3.5 py-2 text-[11px] font-semibold text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1">
          <ThumbsUp className="h-3.5 w-3.5" />
          {t('previewLike')}
        </span>
        <span className="inline-flex items-center gap-1">
          <MessageCircle className="h-3.5 w-3.5" />
          {t('previewComment')}
        </span>
        <span className="inline-flex items-center gap-1">
          <Share2 className="h-3.5 w-3.5" />
          {t('previewShare')}
        </span>
      </div>
    </div>
  );
}
