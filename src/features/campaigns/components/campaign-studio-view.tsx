'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  Image as ImageIcon,
  Layers,
  Loader2,
  RefreshCw,
  Sparkles,
  Type,
  Wand2,
  XCircle,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BrandSelectionGuard } from '@/features/brand-brain/components/provenance-badge';
import { brandBrainService } from '@/features/brand-brain/services/brand-brain.service';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { ApiError } from '@/lib/api/api-error';
import { notify } from '@/stores/notification.store';
import { useStudioItemsStore } from '@/stores/studio-items.store';
import {
  useCampaignWorkspace,
  useCreativeRevisions,
  useStudioMutations,
} from '../hooks/use-campaigns';
import type {
  CostEstimateView,
  CreativeFormatType,
  CreativeItem,
  TypographyAlignment,
  TypographyOverflowPolicy,
  VariationType,
} from '../types/campaign.types';

const CONTENT_FORMATS: CreativeFormatType[] = [
  'CAPTION',
  'AD_COPY',
  'PRODUCT_DESCRIPTION',
  'HEADLINE',
  'CTA',
  'STORYTELLING',
  'VIDEO_SCRIPT',
];

const IMAGE_FORMATS: CreativeFormatType[] = [
  'PRODUCT_AD_IMAGE',
  'LIFESTYLE_IMAGE',
  'SOCIAL_POST_IMAGE',
  'BANNER_THUMBNAIL',
];

const CHANNELS = ['FACEBOOK', 'TIKTOK', 'SHOPEE', 'ZALO_OA', 'INSTAGRAM'] as const;
const ASPECT_RATIOS = ['1:1', '4:5', '9:16', '16:9'] as const;

function CampaignStudioInner({
  scope,
  campaignId,
}: {
  scope: BrandScope;
  campaignId: string;
}) {
  const t = useTranslations('campaigns.studio');
  const tTypo = useTranslations('campaigns.typography');
  const tCommon = useTranslations('common');

  const hydrate = useStudioItemsStore((s) => s.hydrate);
  const upsertItems = useStudioItemsStore((s) => s.upsertItems);
  const itemsByCampaign = useStudioItemsStore((s) => s.itemsByCampaign);

  React.useEffect(() => {
    hydrate();
  }, [hydrate]);

  const items: CreativeItem[] = React.useMemo(
    () => itemsByCampaign[campaignId] ?? [],
    [campaignId, itemsByCampaign]
  );

  const [selectedItemId, setSelectedItemId] = React.useState<string | null>(null);
  const activeItem = items.find((i) => i.id === selectedItemId) ?? items[0] ?? null;

  const workspaceQuery = useCampaignWorkspace(scope, campaignId);
  const revisionsQuery = useCreativeRevisions(scope, activeItem?.id ?? null);
  const studio = useStudioMutations(scope, campaignId);

  // Content generator state
  const [contentFormat, setContentFormat] = React.useState<CreativeFormatType>('CAPTION');
  const [contentChannel, setContentChannel] = React.useState<string>('FACEBOOK');
  const [contentConceptId, setContentConceptId] = React.useState<string>('');
  const [contentTone, setContentTone] = React.useState<string>('');
  const [contentInstructions, setContentInstructions] = React.useState<string>('');
  const [contentEstimate, setContentEstimate] = React.useState<CostEstimateView | null>(null);

  // Image generator state
  const [imageFormat, setImageFormat] = React.useState<CreativeFormatType>('PRODUCT_AD_IMAGE');
  const [imageChannel, setImageChannel] = React.useState<string>('FACEBOOK');
  const [imageRatio, setImageRatio] = React.useState<string>('1:1');
  const [imagePrompt, setImagePrompt] = React.useState<string>('');
  const [imageEstimate, setImageEstimate] = React.useState<CostEstimateView | null>(null);

  // Action dialogs
  const [regenOpen, setRegenOpen] = React.useState(false);
  const [regenInstructions, setRegenInstructions] = React.useState('');

  const [editImgOpen, setEditImgOpen] = React.useState(false);
  const [editImgPrompt, setEditImgPrompt] = React.useState('');

  const [typoOpen, setTypoOpen] = React.useState(false);
  const [typoText, setTypoText] = React.useState('');
  const [typoFont, setTypoFont] = React.useState('BeVietnamPro');
  const [typoSize, setTypoSize] = React.useState(48);
  const [typoAlignment, setTypoAlignment] = React.useState<TypographyAlignment>('CENTER');
  const [typoPosition, setTypoPosition] = React.useState<'TOP' | 'CENTER' | 'BOTTOM'>('BOTTOM');
  const [typoAutoScrim, setTypoAutoScrim] = React.useState(true);
  const [typoOverflow, setTypoOverflow] =
    React.useState<TypographyOverflowPolicy>('AUTO_SHRINK_TO_MIN_FONT');

  const [assetUrls, setAssetUrls] = React.useState<Record<string, string>>({});

  const concepts = workspaceQuery.data?.concepts ?? [];
  const revisions = revisionsQuery.data ?? [];
  const latestRevision = revisions[revisions.length - 1] ?? null;

  const handleEstimateContent = async () => {
    try {
      const est = await studio.estimateContentCost.mutateAsync(1);
      setContentEstimate(est);
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleGenerateContent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await studio.generateContent.mutateAsync({
        formatType: contentFormat,
        channel: contentChannel,
        conceptId: contentConceptId || undefined,
        tone: contentTone.trim() || undefined,
        instructions: contentInstructions.trim() || undefined,
      });
      upsertItems(campaignId, [res.item]);
      setSelectedItemId(res.item.id);
      notify.success(t('queuedTitle'), t('contentQueuedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleEstimateImage = async () => {
    try {
      const est = await studio.estimateImageCost.mutateAsync(1);
      setImageEstimate(est);
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleGenerateImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imagePrompt.trim()) return;
    try {
      const res = await studio.generateImage.mutateAsync({
        formatType: imageFormat,
        channel: imageChannel,
        aspectRatio: imageRatio,
        prompt: imagePrompt.trim(),
        conceptId: contentConceptId || undefined,
      });
      upsertItems(campaignId, [res.item]);
      setSelectedItemId(res.item.id);
      notify.success(t('queuedTitle'), t('imageQueuedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleApplyTypography = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem || !typoText.trim()) return;
    try {
      await studio.applyTypography.mutateAsync({
        itemId: activeItem.id,
        payload: {
          text: typoText.trim(),
          fontFamily: typoFont,
          fontSizePx: typoSize,
          alignment: typoAlignment,
          positionPreset: typoPosition,
          autoScrim: typoAutoScrim,
          overflowPolicy: typoOverflow,
        },
      });
      setTypoOpen(false);
      setTypoText('');
      notify.success(tTypo('appliedTitle'), tTypo('appliedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleLoadAssetUrl = async (assetId: string) => {
    try {
      const res = await brandBrainService.getAssetDownloadUrl(scope, assetId);
      setAssetUrls((prev) => ({ ...prev, [assetId]: res.downloadUrl }));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <Link
            href={`/campaigns/${campaignId}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t('backToWorkspace')}
          </Link>
          <h1 className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {t('title', { campaign: workspaceQuery.data?.campaign.name ?? campaignId })}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Content & Image Generators */}
        <Card className="lg:col-span-5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">{t('generatorTitle')}</CardTitle>
            <CardDescription>{t('generatorDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="content">
              <TabsList className="w-full">
                <TabsTrigger value="content" className="flex-1">
                  {t('tabs.content')}
                </TabsTrigger>
                <TabsTrigger value="image" className="flex-1">
                  {t('tabs.image')}
                </TabsTrigger>
              </TabsList>

              {/* Content Generator */}
              <TabsContent value="content">
                <form onSubmit={(e) => void handleGenerateContent(e)} className="space-y-3.5 pt-2">
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold">{t('formatLabel')}</label>
                      <select
                        value={contentFormat}
                        onChange={(e) => setContentFormat(e.target.value as CreativeFormatType)}
                        className="flex h-10 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold"
                      >
                        {CONTENT_FORMATS.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold">{t('channelLabel')}</label>
                      <select
                        value={contentChannel}
                        onChange={(e) => setContentChannel(e.target.value)}
                        className="flex h-10 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold"
                      >
                        {CHANNELS.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {concepts.length > 0 && (
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold">{t('conceptLabel')}</label>
                      <select
                        value={contentConceptId}
                        onChange={(e) => setContentConceptId(e.target.value)}
                        className="flex h-10 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs"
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
                    <label className="block text-xs font-semibold">{t('toneLabel')}</label>
                    <Input
                      type="text"
                      value={contentTone}
                      onChange={(e) => setContentTone(e.target.value)}
                      placeholder={t('tonePlaceholder')}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold">{t('instructionsLabel')}</label>
                    <textarea
                      rows={3}
                      value={contentInstructions}
                      onChange={(e) => setContentInstructions(e.target.value)}
                      placeholder={t('instructionsPlaceholder')}
                      className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                    />
                  </div>

                  {contentEstimate && (
                    <div className="flex items-center justify-between rounded-[12px] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-xs">
                      <span>~{contentEstimate.estimatedCredits} credits</span>
                      <Badge variant={contentEstimate.campaignWithinCap ? 'mint' : 'danger'}>
                        {contentEstimate.campaignWithinCap ? 'Within cap' : 'Over cap'}
                      </Badge>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="soft"
                      size="sm"
                      onClick={() => void handleEstimateContent()}
                      disabled={studio.estimateContentCost.isPending}
                      className="flex-1"
                    >
                      {t('estimateBtn')}
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={studio.generateContent.isPending}
                      className="flex-1"
                    >
                      {studio.generateContent.isPending ? (
                        <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                      )}
                      {t('generateContentBtn')}
                    </Button>
                  </div>
                </form>
              </TabsContent>

              {/* Image Generator */}
              <TabsContent value="image">
                <form onSubmit={(e) => void handleGenerateImage(e)} className="space-y-3.5 pt-2">
                  <div className="grid gap-2.5 sm:grid-cols-3">
                    <div className="space-y-1 sm:col-span-2">
                      <label className="block text-xs font-semibold">{t('formatLabel')}</label>
                      <select
                        value={imageFormat}
                        onChange={(e) => setImageFormat(e.target.value as CreativeFormatType)}
                        className="flex h-10 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold"
                      >
                        {IMAGE_FORMATS.map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold">{t('ratioLabel')}</label>
                      <select
                        value={imageRatio}
                        onChange={(e) => setImageRatio(e.target.value)}
                        className="flex h-10 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 font-mono text-xs font-semibold"
                      >
                        {ASPECT_RATIOS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold">{t('channelLabel')}</label>
                    <select
                      value={imageChannel}
                      onChange={(e) => setImageChannel(e.target.value)}
                      className="flex h-10 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold"
                    >
                      {CHANNELS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold">{t('promptLabel')}</label>
                    <textarea
                      rows={3}
                      value={imagePrompt}
                      onChange={(e) => setImagePrompt(e.target.value)}
                      placeholder={t('promptPlaceholder')}
                      required
                      className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                    />
                  </div>

                  {imageEstimate && (
                    <div className="flex items-center justify-between rounded-[12px] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-xs">
                      <span>~{imageEstimate.estimatedCredits} credits</span>
                      <Badge variant={imageEstimate.campaignWithinCap ? 'mint' : 'danger'}>
                        {imageEstimate.campaignWithinCap ? 'Within cap' : 'Over cap'}
                      </Badge>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="soft"
                      size="sm"
                      onClick={() => void handleEstimateImage()}
                      disabled={studio.estimateImageCost.isPending}
                      className="flex-1"
                    >
                      {t('estimateBtn')}
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={studio.generateImage.isPending || !imagePrompt.trim()}
                      className="flex-1"
                    >
                      {studio.generateImage.isPending ? (
                        <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ImageIcon className="mr-1.5 h-3.5 w-3.5" />
                      )}
                      {t('generateImageBtn')}
                    </Button>
                  </div>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Right: Items & Revision Inspector */}
        <div className="space-y-4 lg:col-span-7">
          {items.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedItemId(item.id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    activeItem?.id === item.id
                      ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-body)]'
                  }`}
                >
                  {item.studioType} · {item.formatType} ({item.channel})
                </button>
              ))}
            </div>
          )}

          {!activeItem ? (
            <Card>
              <CardContent className="py-12 text-center text-sm text-[var(--text-muted)]">
                {t('noItems')}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="apricot">{activeItem.studioType}</Badge>
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {activeItem.formatType}
                    </Badge>
                    <Badge variant={activeItem.status === 'APPROVED' ? 'mint' : 'default'}>
                      {activeItem.status}
                    </Badge>
                  </div>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    rev {activeItem.currentRevisionNo}
                  </span>
                </div>

                {/* Action Toolbar */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {activeItem.studioType === 'CONTENT' ? (
                    <>
                      <Button
                        type="button"
                        variant="soft"
                        size="sm"
                        onClick={() => setRegenOpen(true)}
                      >
                        <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                        {t('regenerateBtn')}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          void studio.createVariation
                            .mutateAsync({
                              itemId: activeItem.id,
                              variationType: 'AB_COPY' as VariationType,
                            })
                            .then((res) => {
                              upsertItems(campaignId, [res.item]);
                              setSelectedItemId(res.item.id);
                            })
                        }
                      >
                        <Layers className="mr-1.5 h-3.5 w-3.5" />
                        {t('variationBtn')}
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button
                        type="button"
                        variant="accent"
                        size="sm"
                        onClick={() => setTypoOpen(true)}
                      >
                        <Type className="mr-1.5 h-3.5 w-3.5" />
                        {tTypo('openBtn')}
                      </Button>
                      <Button
                        type="button"
                        variant="soft"
                        size="sm"
                        onClick={() => setEditImgOpen(true)}
                      >
                        <Wand2 className="mr-1.5 h-3.5 w-3.5" />
                        {t('editImageBtn')}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          void studio.adaptImageSizes
                            .mutateAsync({
                              itemId: activeItem.id,
                              aspectRatios: ['1:1', '4:5', '9:16'],
                            })
                            .then((list) => {
                              upsertItems(
                                campaignId,
                                list.map((r) => r.item)
                              );
                            })
                        }
                      >
                        {t('adaptSizesBtn')}
                      </Button>
                    </>
                  )}

                  {latestRevision && (
                    <>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() =>
                          void studio.approveItem
                            .mutateAsync({
                              itemId: activeItem.id,
                              revisionNo: latestRevision.revisionNo,
                              lockVersion: activeItem.lockVersion,
                            })
                            .then((updated) => upsertItems(campaignId, [updated]))
                        }
                      >
                        <Check className="mr-1 h-3.5 w-3.5" />
                        {t('approveBtn')}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          void studio.rejectItem
                            .mutateAsync({
                              itemId: activeItem.id,
                              revisionNo: latestRevision.revisionNo,
                              lockVersion: activeItem.lockVersion,
                            })
                            .then((updated) => upsertItems(campaignId, [updated]))
                        }
                        className="text-rose-600 dark:text-rose-400"
                      >
                        <XCircle className="mr-1 h-3.5 w-3.5" />
                        {t('rejectBtn')}
                      </Button>
                    </>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-3">
                {revisionsQuery.isLoading ? (
                  <p className="text-xs text-[var(--text-muted)]">{tCommon('loading')}</p>
                ) : revisions.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">{t('waitingRevision')}</p>
                ) : (
                  revisions.map((rev) => (
                    <div
                      key={rev.id}
                      className="space-y-2 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold">
                          Revision #{rev.revisionNo} · {rev.status}
                        </span>
                        {rev.providerCode && (
                          <Badge variant="outline" className="font-mono text-[10px]">
                            {rev.providerCode}
                          </Badge>
                        )}
                      </div>

                      {rev.textPayload && (
                        <pre className="max-h-48 overflow-auto font-mono text-xs text-[var(--text-primary)] whitespace-pre-wrap">
                          {JSON.stringify(rev.textPayload, null, 2)}
                        </pre>
                      )}

                      {rev.overlaySpec && (
                        <div className="rounded-[10px] bg-[var(--surface-mint)]/50 px-3 py-2 font-mono text-[11px] text-[#13302b]">
                          Typography applied: {String(rev.overlaySpec.text ?? '')}
                        </div>
                      )}

                      {rev.assetId && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <Button
                            type="button"
                            variant="soft"
                            size="sm"
                            onClick={() => void handleLoadAssetUrl(rev.assetId!)}
                          >
                            {t('loadAssetBtn')}
                          </Button>
                          {assetUrls[rev.assetId] && (
                            <a
                              href={assetUrls[rev.assetId]}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="truncate font-mono text-xs text-[var(--brand-accent-ink)] underline"
                            >
                              {assetUrls[rev.assetId]}
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Regenerate Dialog */}
      <Dialog open={regenOpen} onOpenChange={setRegenOpen}>
        <DialogHeader>
          <DialogTitle>{t('regenerateBtn')}</DialogTitle>
          <DialogDescription>{t('regenDesc')}</DialogDescription>
        </DialogHeader>
        <div className="mt-4 space-y-3">
          <textarea
            rows={3}
            value={regenInstructions}
            onChange={(e) => setRegenInstructions(e.target.value)}
            placeholder={t('instructionsPlaceholder')}
            className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs"
          />
          <DialogFooter>
            <Button type="button" variant="soft" size="sm" onClick={() => setRegenOpen(false)}>
              {tCommon('cancel')}
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => {
                if (!activeItem) return;
                void studio.regenerateItem
                  .mutateAsync({
                    itemId: activeItem.id,
                    instructions: regenInstructions.trim() || undefined,
                  })
                  .then(() => {
                    setRegenOpen(false);
                    setRegenInstructions('');
                  });
              }}
            >
              {t('regenerateBtn')}
            </Button>
          </DialogFooter>
        </div>
      </Dialog>

      {/* Edit Image Dialog */}
      <Dialog open={editImgOpen} onOpenChange={setEditImgOpen}>
        <DialogHeader>
          <DialogTitle>{t('editImageBtn')}</DialogTitle>
          <DialogDescription>{t('editImageDesc')}</DialogDescription>
        </DialogHeader>
        <div className="mt-4 space-y-3">
          <textarea
            rows={3}
            value={editImgPrompt}
            onChange={(e) => setEditImgPrompt(e.target.value)}
            placeholder={t('promptPlaceholder')}
            className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs"
          />
          <DialogFooter>
            <Button type="button" variant="soft" size="sm" onClick={() => setEditImgOpen(false)}>
              {tCommon('cancel')}
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={!editImgPrompt.trim()}
              onClick={() => {
                if (!activeItem) return;
                void studio.editImage
                  .mutateAsync({
                    itemId: activeItem.id,
                    instructionPrompt: editImgPrompt.trim(),
                  })
                  .then(() => {
                    setEditImgOpen(false);
                    setEditImgPrompt('');
                  });
              }}
            >
              {t('editImageBtn')}
            </Button>
          </DialogFooter>
        </div>
      </Dialog>

      {/* Vietnamese Typography Dialog */}
      <Dialog open={typoOpen} onOpenChange={setTypoOpen}>
        <DialogHeader>
          <DialogTitle>{tTypo('title')}</DialogTitle>
          <DialogDescription>{tTypo('desc')}</DialogDescription>
        </DialogHeader>
        <form onSubmit={(e) => void handleApplyTypography(e)} className="mt-4 space-y-3">
          <div className="space-y-1">
            <label className="block text-xs font-semibold">{tTypo('textLabel')}</label>
            <Input
              type="text"
              value={typoText}
              onChange={(e) => setTypoText(e.target.value)}
              placeholder={tTypo('textPlaceholder')}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="block text-xs font-semibold">{tTypo('fontLabel')}</label>
              <select
                value={typoFont}
                onChange={(e) => setTypoFont(e.target.value)}
                className="flex h-10 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs"
              >
                <option value="BeVietnamPro">BeVietnamPro</option>
                <option value="NotoSans">NotoSans</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold">{tTypo('sizeLabel')}</label>
              <Input
                type="number"
                min={18}
                max={120}
                value={typoSize}
                onChange={(e) => setTypoSize(Number(e.target.value) || 48)}
                className="font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="block text-xs font-semibold">{tTypo('alignLabel')}</label>
              <select
                value={typoAlignment}
                onChange={(e) => setTypoAlignment(e.target.value as TypographyAlignment)}
                className="flex h-10 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs"
              >
                <option value="LEFT">LEFT</option>
                <option value="CENTER">CENTER</option>
                <option value="RIGHT">RIGHT</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold">{tTypo('posLabel')}</label>
              <select
                value={typoPosition}
                onChange={(e) =>
                  setTypoPosition(e.target.value as 'TOP' | 'CENTER' | 'BOTTOM')
                }
                className="flex h-10 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs"
              >
                <option value="TOP">TOP</option>
                <option value="CENTER">CENTER</option>
                <option value="BOTTOM">BOTTOM</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold">{tTypo('overflowLabel')}</label>
            <select
              value={typoOverflow}
              onChange={(e) => setTypoOverflow(e.target.value as TypographyOverflowPolicy)}
              className="flex h-10 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs"
            >
              <option value="AUTO_SHRINK_TO_MIN_FONT">AUTO_SHRINK_TO_MIN_FONT</option>
              <option value="REJECT_OVERFLOW">REJECT_OVERFLOW</option>
            </select>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={typoAutoScrim}
              onChange={(e) => setTypoAutoScrim(e.target.checked)}
              className="h-4 w-4 accent-[var(--brand-accent)]"
            />
            {tTypo('autoScrimLabel')}
          </label>

          <DialogFooter>
            <Button type="button" variant="soft" size="sm" onClick={() => setTypoOpen(false)}>
              {tCommon('cancel')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={studio.applyTypography.isPending || !typoText.trim()}
            >
              {studio.applyTypography.isPending && (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              )}
              {tTypo('applyBtn')}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  );
}

export function CampaignStudioPageView({ campaignId }: { campaignId: string }) {
  const { activeOrgId, activeWorkspaceId, activeBrandId } = useTenantContext();

  return (
    <BrandSelectionGuard orgId={activeOrgId} workspaceId={activeWorkspaceId} brandId={activeBrandId}>
      {(scope) => <CampaignStudioInner scope={scope} campaignId={campaignId} />}
    </BrandSelectionGuard>
  );
}
