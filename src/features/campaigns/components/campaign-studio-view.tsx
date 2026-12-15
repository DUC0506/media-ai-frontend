'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useQueries } from '@tanstack/react-query';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Film,
  History,
  Image as ImageIcon,
  Layers,
  Loader2,
  Maximize2,
  MoreHorizontal,
  Paperclip,
  Pencil,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  Type,
  UploadCloud,
  Wand2,
  X,
  XCircle,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { ReadableJson } from '@/components/shared/readable-json';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { MorningPanel } from '@/components/ui/morning-panel';
import { useAssets, useUploadAssetDirect } from '@/features/assets/hooks/use-assets';
import { useStartQcRun, useSubmitForApproval } from '@/features/approvals/hooks/use-approvals';
import { BrandSelectionGuard } from '@/features/brand-brain/components/provenance-badge';
import { brandBrainService } from '@/features/brand-brain/services/brand-brain.service';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { ApiError } from '@/lib/api/api-error';
import { queryKeys } from '@/lib/api/query-keys';
import { humanizeChannel, humanizeCreativeStatus } from '@/lib/i18n/human-labels';
import { notify } from '@/stores/notification.store';
import { useStudioItemsStore } from '@/stores/studio-items.store';
import { useUiStore } from '@/stores/ui.store';
import {
  useCampaignWorkspace,
  useCreativeRevisions,
  useStudioMutations,
} from '../hooks/use-campaigns';
import { useContentPlans, useLinkCreativeToPlanItem } from '../hooks/use-content-plan';
import { campaignService } from '../services/campaign.service';
import {
  deriveNormalizedStates,
  extractPostMedia,
  formatVariantLabel,
  getLatestRevision,
  isChildMediaItem,
  sortRevisionsNewestFirst,
  type PostMediaAttachment,
} from '../lib/studio-item-helpers';
import { buildQuickEditInstructions, QUICK_EDITS } from '../lib/studio-quick-edits';
import { CreatePostModal, type CreationMode } from './create-post-modal';
import { PostPreview, type PreviewMediaSlide } from './post-preview';
import { StudioItemsSidebar } from './studio-items-sidebar';
import { StudioStepper } from './studio-stepper';
import type {
  CreativeItem,
  CreativeRevision,
  TypographyAlignment,
  TypographyOverflowPolicy,
  VariationType,
} from '../types/campaign.types';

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
  const locale = useLocale();
  const isEn = locale === 'en';
  const advancedMode = useUiStore((s) => s.advancedMode);
  const { activeBrand } = useTenantContext();

  const hydrate = useStudioItemsStore((s) => s.hydrate);
  const upsertItems = useStudioItemsStore((s) => s.upsertItems);
  const itemsByCampaign = useStudioItemsStore((s) => s.itemsByCampaign);

  React.useEffect(() => {
    hydrate();
  }, [hydrate]);

  const workspaceQuery = useCampaignWorkspace(scope, campaignId);
  const serverItems = workspaceQuery.data?.creativeItems;

  React.useEffect(() => {
    if (serverItems && serverItems.length > 0) {
      upsertItems(campaignId, serverItems);
    }
  }, [campaignId, serverItems, upsertItems]);

  const items: CreativeItem[] = React.useMemo(() => {
    const map = new Map<string, CreativeItem>();
    for (const item of itemsByCampaign[campaignId] ?? []) {
      if (item.brandId === scope.brandId) {
        map.set(item.id, item);
      }
    }
    for (const item of serverItems ?? []) {
      map.set(item.id, item);
    }
    return Array.from(map.values());
  }, [campaignId, itemsByCampaign, scope.brandId, serverItems]);

  // 1 Post = 1 Tab: hide companion child IMAGE items from sidebar (they live inside their parent post)
  const topLevelItems = React.useMemo(
    () => items.filter((it) => !isChildMediaItem(it, items)),
    [items]
  );

  const [filterChannel, setFilterChannel] = React.useState<string>('ALL');
  const [filterConceptId, setFilterConceptId] = React.useState<string>('ALL');
  const [sortOrder, setSortOrder] = React.useState<'newest' | 'oldest'>('newest');
  const filteredItems = React.useMemo(() => {
    const filtered = topLevelItems.filter((it) => {
      if (filterChannel !== 'ALL' && it.channel !== filterChannel) return false;
      if (filterConceptId === 'NONE') return !it.conceptId;
      if (filterConceptId !== 'ALL' && it.conceptId !== filterConceptId) return false;
      return true;
    });
    return [...filtered].sort((a, b) => {
      const ta = new Date(a.createdAt).getTime();
      const tb = new Date(b.createdAt).getTime();
      return sortOrder === 'newest' ? tb - ta : ta - tb;
    });
  }, [filterChannel, filterConceptId, sortOrder, topLevelItems]);

  const [selectedItemId, setSelectedItemId] = React.useState<string | null>(null);
  const activeItem =
    filteredItems.find((i) => i.id === selectedItemId) ??
    topLevelItems.find((i) => i.id === selectedItemId) ??
    filteredItems[0] ??
    topLevelItems[0] ??
    null;

  // Child AI image items owned by the active CONTENT post
  const childMediaItems = React.useMemo(
    () =>
      activeItem && activeItem.studioType === 'CONTENT'
        ? items.filter((it) => it.parentItemId === activeItem.id && it.studioType === 'IMAGE')
        : [],
    [activeItem, items]
  );

  const revisionsQuery = useCreativeRevisions(scope, activeItem?.id ?? null);
  const childRevisionQueries = useQueries({
    queries: childMediaItems.map((child) => ({
      queryKey: queryKeys.studio.revisions(scope.brandId, child.id),
      queryFn: () => campaignService.listRevisions(scope, child.id),
      refetchInterval: (q: { state: { data?: CreativeRevision[] } }) => {
        const revs = q.state.data;
        if (!revs || revs.length === 0) return 2500;
        const pending = revs.some(
          (r) => r.status === 'GENERATING' || r.status === 'QUEUED' || r.status === 'PENDING'
        );
        return pending ? 2500 : false;
      },
    })),
  });

  const studio = useStudioMutations(scope, campaignId);
  const linkCreativeMutation = useLinkCreativeToPlanItem(scope, campaignId);
  const uploadDirect = useUploadAssetDirect(scope);
  const submitForApprovalMutation = useSubmitForApproval(scope, { silentError: true });
  const startQcMutation = useStartQcRun(scope);

  const searchParams = useSearchParams();
  const slotConceptId = searchParams.get('conceptId');
  const slotChannel = searchParams.get('channel');
  const slotFormatType = searchParams.get('formatType');
  const slotVisualCountParam = Number(searchParams.get('visualCount') ?? '1');
  const slotVisualCount = Number.isFinite(slotVisualCountParam)
    ? Math.min(4, Math.max(0, slotVisualCountParam))
    : 1;
  const slotIncludeVisual =
    searchParams.get('includeVisual') !== '0' && slotVisualCount > 0;
  const slotNote = searchParams.get('note');
  const slotOrder = searchParams.get('slotOrder');
  const slotPlanId = searchParams.get('planId');
  const slotPlanItemId = searchParams.get('planItemId');
  const slotPlannedPublishAt = searchParams.get('plannedPublishAt');
  const urlItemId = searchParams.get('itemId');
  const searchParamsKey = searchParams.toString();

  const plansQuery = useContentPlans(slotPlanId ? scope : null, campaignId);
  const activePlanDetail = React.useMemo(
    () => (slotPlanId ? (plansQuery.data ?? []).find((p) => p.plan.id === slotPlanId) ?? null : null),
    [plansQuery.data, slotPlanId]
  );

  // Create Post Modal state
  const [createOpen, setCreateOpen] = React.useState(false);
  const [createInitialMode, setCreateInitialMode] = React.useState<CreationMode>('post_with_image');
  const [slotBannerDismissed, setSlotBannerDismissed] = React.useState(false);
  const [plannedAtByItemId, setPlannedAtByItemId] = React.useState<Record<string, string>>({});
  const [activePlanItemId, setActivePlanItemId] = React.useState<string | null>(slotPlanItemId);
  const autoOpenedKeyRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    if (urlItemId) {
      setSelectedItemId(urlItemId);
    }
  }, [urlItemId]);

  React.useEffect(() => {
    if (slotPlanItemId) {
      setActivePlanItemId(slotPlanItemId);
    }
  }, [slotPlanItemId]);

  React.useEffect(() => {
    if (!activePlanDetail || activePlanItemId) return;
    const firstPending =
      activePlanDetail.items.find((it) => !it.creativeItemId) ?? activePlanDetail.items[0];
    if (firstPending) {
      setActivePlanItemId(firstPending.id);
    }
  }, [activePlanDetail, activePlanItemId]);

  const currentPlanSlot = React.useMemo(
    () =>
      activePlanDetail?.items.find((it) => it.id === activePlanItemId) ??
      activePlanDetail?.items.find((it) => !it.creativeItemId) ??
      activePlanDetail?.items[0] ??
      null,
    [activePlanDetail, activePlanItemId]
  );

  const nextPendingPlanSlot = React.useMemo(() => {
    if (!activePlanDetail) return null;
    const itemsList = activePlanDetail.items;
    const curIdx = currentPlanSlot ? itemsList.findIndex((it) => it.id === currentPlanSlot.id) : -1;
    const afterCurrent = itemsList.slice(curIdx + 1).find((it) => !it.creativeItemId);
    if (afterCurrent) return afterCurrent;
    return itemsList.find((it) => !it.creativeItemId && it.id !== currentPlanSlot?.id) ?? null;
  }, [activePlanDetail, currentPlanSlot]);

  const effectivePlanId = activePlanDetail?.plan.id ?? slotPlanId;
  const effectivePlanItemId = currentPlanSlot?.id ?? slotPlanItemId;
  const effectiveConceptId = currentPlanSlot?.conceptId ?? slotConceptId;
  const effectiveChannel = currentPlanSlot?.channel ?? slotChannel;
  const effectiveFormatType = currentPlanSlot?.formatType ?? slotFormatType;
  const effectiveIncludeVisual = currentPlanSlot ? currentPlanSlot.visualCount > 0 : slotIncludeVisual;
  const effectiveVisualCount = currentPlanSlot
    ? Math.max(1, currentPlanSlot.visualCount)
    : Math.max(1, slotVisualCount);
  const effectiveNote = currentPlanSlot?.angleNote ?? slotNote;
  const effectiveSlotOrder = currentPlanSlot ? String(currentPlanSlot.slotOrder) : slotOrder;
  const effectivePlannedPublishAt = currentPlanSlot?.plannedPublishAt ?? slotPlannedPublishAt;

  React.useEffect(() => {
    if (urlItemId) return;
    if (activePlanDetail && currentPlanSlot) {
      const key = `plan:${activePlanDetail.plan.id}:slot:${currentPlanSlot.id}`;
      if (autoOpenedKeyRef.current === key) return;
      autoOpenedKeyRef.current = key;
      setSlotBannerDismissed(false);
      if (!currentPlanSlot.creativeItemId) {
        setCreateInitialMode(currentPlanSlot.includeVisual ? 'post_with_image' : 'text_only');
        setCreateOpen(true);
      } else {
        setSelectedItemId(currentPlanSlot.creativeItemId);
      }
      return;
    }
    if (!slotConceptId || slotPlanId) return;
    if (autoOpenedKeyRef.current === searchParamsKey) return;
    autoOpenedKeyRef.current = searchParamsKey;
    setSlotBannerDismissed(false);
    setCreateInitialMode(slotIncludeVisual ? 'post_with_image' : 'text_only');
    setCreateOpen(true);
  }, [
    urlItemId,
    activePlanDetail,
    currentPlanSlot,
    slotConceptId,
    slotPlanId,
    slotIncludeVisual,
    searchParamsKey,
  ]);

  const openPlanSlotInStudio = React.useCallback(
    (slot: NonNullable<typeof currentPlanSlot>) => {
      setActivePlanItemId(slot.id);
      if (slot.creativeItemId) {
        setSelectedItemId(slot.creativeItemId);
        return;
      }
      setCreateInitialMode(slot.includeVisual ? 'post_with_image' : 'text_only');
      setCreateOpen(true);
    },
    []
  );

  // Inline editing map keyed by itemId (avoids setState in useEffect)
  const [draftByItemId, setDraftByItemId] = React.useState<Record<string, string>>({});

  // History & extra menu state
  const [showHistory, setShowHistory] = React.useState(false);
  const [selectedRevNo, setSelectedRevNo] = React.useState<number | null>(null);
  const [showMoreMenu, setShowMoreMenu] = React.useState(false);

  // Action dialogs (imageActionItemId lets Typography/Edit Image target either activeItem or a child AI image)
  const [imageActionItemId, setImageActionItemId] = React.useState<string | null>(null);
  const [regenOpen, setRegenOpen] = React.useState(false);
  const [regenInstructions, setRegenInstructions] = React.useState('');

  const [editImgOpen, setEditImgOpen] = React.useState(false);
  const [editImgPrompt, setEditImgPrompt] = React.useState('');

  const [typoOpen, setTypoOpen] = React.useState(false);
  const [typoShowAdvanced, setTypoShowAdvanced] = React.useState(false);
  const [typoText, setTypoText] = React.useState('');
  const [typoFont, setTypoFont] = React.useState('BeVietnamPro');
  const [typoSize, setTypoSize] = React.useState(48);
  const [typoAlignment, setTypoAlignment] = React.useState<TypographyAlignment>('CENTER');
  const [typoPosition, setTypoPosition] = React.useState<'TOP' | 'CENTER' | 'BOTTOM'>('BOTTOM');
  const [typoAutoScrim, setTypoAutoScrim] = React.useState(true);
  const [typoOverflow, setTypoOverflow] =
    React.useState<TypographyOverflowPolicy>('AUTO_SHRINK_TO_MIN_FONT');

  const [attachOpen, setAttachOpen] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<CreativeItem | null>(null);
  const [renamingItemId, setRenamingItemId] = React.useState<string | null>(null);
  const [renameDraft, setRenameDraft] = React.useState('');
  const [lightboxMedia, setLightboxMedia] = React.useState<{
    url: string;
    mediaType: 'IMAGE' | 'VIDEO';
    title: string;
  } | null>(null);
  const libraryAssetsQuery = useAssets(attachOpen ? scope : null, { page: 0, size: 24 });
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const [assetUrls, setAssetUrls] = React.useState<Record<string, string>>({});
  const [assetMediaTypes, setAssetMediaTypes] = React.useState<Record<string, 'IMAGE' | 'VIDEO'>>({});
  const fetchedAssetIdsRef = React.useRef<Set<string>>(new Set());

  const concepts = workspaceQuery.data?.concepts ?? [];
  const campaignName = workspaceQuery.data?.campaign.name ?? campaignId;
  const revisions = React.useMemo(
    () => sortRevisionsNewestFirst(revisionsQuery.data ?? []),
    [revisionsQuery.data]
  );
  const latestRevision = getLatestRevision(revisions);
  const displayedRevision =
    (selectedRevNo != null ? revisions.find((r) => r.revisionNo === selectedRevNo) : null) ??
    latestRevision;

  // Map child item id -> latest revision
  const childLatestRevById = React.useMemo(() => {
    const map: Record<string, CreativeRevision | null> = {};
    childMediaItems.forEach((child, idx) => {
      const revs = childRevisionQueries[idx]?.data ?? [];
      map[child.id] = getLatestRevision(revs);
    });
    return map;
  }, [childMediaItems, childRevisionQueries]);

  // Extract attached media from the post's revision + child AI images
  const attachedMedia = React.useMemo(
    () => extractPostMedia(displayedRevision),
    [displayedRevision]
  );

  // Collect all assetIds needing presigned download URLs (from post revisions + mediaAttachments + child AI images)
  const allReferencedAssetIds = React.useMemo(() => {
    const ids = new Set<string>();
    for (const r of revisions) {
      if (r.assetId) ids.add(r.assetId);
      for (const m of extractPostMedia(r)) {
        ids.add(m.assetId);
      }
    }
    for (const childRev of Object.values(childLatestRevById)) {
      if (childRev?.assetId) ids.add(childRev.assetId);
    }
    return Array.from(ids);
  }, [childLatestRevById, revisions]);

  // Keep workspace item status & currentRevisionNo in sync as soon as polled revision finishes
  React.useEffect(() => {
    if (!activeItem || !latestRevision) return;
    const revDone = latestRevision.status === 'READY' || latestRevision.status === 'SUCCEEDED';
    const itemStale =
      activeItem.status === 'GENERATING' || activeItem.currentRevisionNo < latestRevision.revisionNo;
    if (revDone && itemStale && !workspaceQuery.isFetching) {
      void workspaceQuery.refetch();
    }
  }, [activeItem, latestRevision, workspaceQuery]);

  // Auto-fetch asset preview URLs
  React.useEffect(() => {
    const missingIds = allReferencedAssetIds.filter((id) => !fetchedAssetIdsRef.current.has(id));
    if (missingIds.length === 0) return;

    for (const assetId of missingIds) {
      fetchedAssetIdsRef.current.add(assetId);
      brandBrainService
        .getAssetDownloadUrl(scope, assetId)
        .then((res) => {
          setAssetUrls((prev) => ({ ...prev, [assetId]: res.downloadUrl }));
          const maybeCt = (res as { contentType?: string }).contentType;
          const isVideo =
            Boolean(maybeCt?.startsWith('video/')) ||
            /\.(mp4|mov|webm)(\?|$)/i.test(res.downloadUrl);
          setAssetMediaTypes((prev) => ({
            ...prev,
            [assetId]: prev[assetId] ?? (isVideo ? 'VIDEO' : 'IMAGE'),
          }));
        })
        .catch(() => {
          fetchedAssetIdsRef.current.delete(assetId);
        });
    }
  }, [allReferencedAssetIds, scope]);

  const activeStates = activeItem ? deriveNormalizedStates(activeItem, latestRevision) : null;
  const effectiveStatus =
    activeItem?.status === 'GENERATING' &&
      (latestRevision?.status === 'READY' || latestRevision?.status === 'SUCCEEDED')
      ? 'READY'
      : activeItem?.status ?? 'DRAFT';

  const currentStep: 1 | 2 | 3 =
    topLevelItems.length === 0 || createOpen
      ? 1
      : effectiveStatus === 'APPROVED' || effectiveStatus === 'READY_TO_PUBLISH'
        ? 3
        : 2;

  const serverBody =
    typeof displayedRevision?.textPayload?.body === 'string'
      ? displayedRevision.textPayload.body
      : '';
  const draftBody =
    activeItem && draftByItemId[activeItem.id] !== undefined
      ? draftByItemId[activeItem.id]
      : serverBody;
  const hasUnsavedText = Boolean(
    activeItem &&
    draftByItemId[activeItem.id] !== undefined &&
    draftByItemId[activeItem.id].trim() !== serverBody.trim()
  );

  // Build unified PreviewMediaSlide[] from attached media + ready child AI images
  const previewMediaSlides: PreviewMediaSlide[] = React.useMemo(() => {
    const slides: PreviewMediaSlide[] = [];
    const seen = new Set<string>();

    for (const m of attachedMedia) {
      const url = assetUrls[m.assetId];
      if (url && !seen.has(m.assetId)) {
        seen.add(m.assetId);
        slides.push({
          url,
          mediaType: assetMediaTypes[m.assetId] ?? m.mediaType,
        });
      }
    }

    for (const child of childMediaItems) {
      const childRev = childLatestRevById[child.id];
      if (childRev?.assetId && !seen.has(childRev.assetId)) {
        const url = assetUrls[childRev.assetId];
        if (url) {
          seen.add(childRev.assetId);
          slides.push({
            url,
            mediaType: assetMediaTypes[childRev.assetId] ?? 'IMAGE',
            overlayText: childRev.overlaySpec ? String(childRev.overlaySpec.text ?? '') : null,
          });
        }
      }
    }

    return slides;
  }, [assetMediaTypes, assetUrls, attachedMedia, childLatestRevById, childMediaItems]);

  const openCreateWithMode = (mode: CreationMode) => {
    setCreateInitialMode(mode);
    setCreateOpen(true);
  };

  const handleSelectItem = (item: CreativeItem) => {
    setSelectedItemId(item.id);
    setSelectedRevNo(null);
    setShowHistory(false);
    setShowMoreMenu(false);
  };

  const saveMediaListRevision = async (
    nextList: PostMediaAttachment[],
    summary: string
  ) => {
    if (!activeItem || !latestRevision) return;
    await studio.saveManualRevision.mutateAsync({
      itemId: activeItem.id,
      payload: {
        parentRevisionNo: latestRevision.revisionNo,
        changeSummary: summary,
        textPayload: {
          ...(latestRevision.textPayload ?? {}),
          body: draftBody.trim() || serverBody,
          mediaAttachments: nextList,
        },
        assetId: nextList[0]?.assetId ?? undefined,
      },
    });
    setSelectedRevNo(null);
  };

  const handleSaveInlineEdit = async () => {
    if (!activeItem || !latestRevision || !draftBody.trim()) return;
    try {
      await studio.saveManualRevision.mutateAsync({
        itemId: activeItem.id,
        payload: {
          parentRevisionNo: latestRevision.revisionNo,
          changeSummary: isEn ? 'Manual text edit' : 'Chỉnh sửa nội dung',
          textPayload: {
            ...(latestRevision.textPayload ?? {}),
            body: draftBody.trim(),
          },
        },
      });
      setDraftByItemId((prev) => {
        const next = { ...prev };
        delete next[activeItem.id];
        return next;
      });
      setSelectedRevNo(null);
      notify.success(
        isEn ? 'Saved changes' : 'Đã lưu thay đổi',
        isEn ? 'New post version saved (0 credits).' : 'Đã lưu phiên bản mới (0 credit).'
      );
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleAttachAsset = async (assetId: string, assetType: string, title?: string) => {
    if (!activeItem || !latestRevision) return;
    const mediaType: 'IMAGE' | 'VIDEO' = assetType === 'VIDEO' ? 'VIDEO' : 'IMAGE';
    const currentList = extractPostMedia(latestRevision);
    const nextList: PostMediaAttachment[] = currentList.some((m) => m.assetId === assetId)
      ? currentList
      : [...currentList, { assetId, mediaType, title }];

    try {
      await saveMediaListRevision(
        nextList,
        mediaType === 'VIDEO'
          ? isEn
            ? 'Attached video'
            : 'Đính kèm video'
          : isEn
            ? 'Attached image'
            : 'Đính kèm hình ảnh'
      );
      setAssetMediaTypes((prev) => ({
        ...prev,
        [assetId]: mediaType,
      }));
      setAttachOpen(false);
      notify.success(
        isEn ? 'Media attached' : 'Đã đính kèm ảnh/video',
        isEn
          ? `Post now has ${nextList.length} media item(s).`
          : `Bài viết hiện có ${nextList.length} ảnh/video.`
      );
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleRemoveAttachedMedia = async (assetId: string) => {
    if (!activeItem || !latestRevision) return;
    const nextList = extractPostMedia(latestRevision).filter((m) => m.assetId !== assetId);
    try {
      await saveMediaListRevision(nextList, isEn ? 'Removed media' : 'Gỡ ảnh/video');
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleReorderAttachedMedia = async (index: number, direction: -1 | 1) => {
    if (!activeItem || !latestRevision) return;
    const list = [...extractPostMedia(latestRevision)];
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
    try {
      await saveMediaListRevision(list, isEn ? 'Reordered media' : 'Sắp xếp lại ảnh/video');
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleDirectUploadAndAttach = async (files: FileList) => {
    if (!activeItem || !latestRevision || files.length === 0) return;
    try {
      let currentList = extractPostMedia(latestRevision);
      for (const file of Array.from(files)) {
        const uploaded = await uploadDirect.mutateAsync({
          file,
          title: file.name,
          tags: ['studio', campaignId],
        });
        const mediaType: 'IMAGE' | 'VIDEO' = file.type.startsWith('video/') ? 'VIDEO' : 'IMAGE';
        setAssetMediaTypes((prev) => ({ ...prev, [uploaded.id]: mediaType }));
        if (!currentList.some((m) => m.assetId === uploaded.id)) {
          currentList = [...currentList, { assetId: uploaded.id, mediaType, title: file.name }];
        }
      }
      await saveMediaListRevision(
        currentList,
        isEn ? 'Uploaded media' : 'Tải lên ảnh/video'
      );
      notify.success(
        isEn ? 'Uploaded & attached' : 'Đã tải lên & gắn vào bài',
        isEn
          ? `Added ${files.length} media file(s).`
          : `Đã thêm ${files.length} tệp ảnh/video vào bài viết.`
      );
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleSaveRename = async (item: CreativeItem) => {
    try {
      const updated = await studio.renameItem.mutateAsync({
        itemId: item.id,
        title: renameDraft.trim() || null,
      });
      upsertItems(campaignId, [updated]);
      setRenamingItemId(null);
      notify.success(
        isEn ? 'Post renamed' : 'Đã đổi tên bài viết',
        updated.title
          ? updated.title
          : isEn
            ? 'Restored default post name.'
            : 'Đã khôi phục tên mặc định.'
      );
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleGenerateCompanionImage = async () => {
    if (!activeItem) return;
    try {
      const res = await studio.generateImage.mutateAsync({
        formatType: 'SOCIAL_POST_IMAGE',
        channel: activeItem.channel,
        aspectRatio: activeItem.channel === 'TIKTOK' ? '9:16' : '1:1',
        prompt: draftBody.trim().slice(0, 300) || campaignName,
        conceptId: activeItem.conceptId ?? undefined,
        parentItemId: activeItem.id,
      });
      upsertItems(campaignId, [res.item]);
      notify.success(t('queuedTitle'), t('imageQueuedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleApplyTypography = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = imageActionItemId ?? activeItem?.id;
    if (!targetId || !typoText.trim()) return;
    try {
      await studio.applyTypography.mutateAsync({
        itemId: targetId,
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
      setImageActionItemId(null);
      setSelectedRevNo(null);
      notify.success(tTypo('appliedTitle'), tTypo('appliedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const deletedId = deleteTarget.id;
    try {
      await studio.deleteItem.mutateAsync(deletedId);
      setDeleteTarget(null);
      if (activeItem?.id === deletedId) {
        const remaining = topLevelItems.filter((it) => it.id !== deletedId);
        setSelectedItemId(remaining[0]?.id ?? null);
      }
      notify.success(
        isEn ? 'Deleted' : 'Đã xóa',
        isEn ? 'Removed from your campaign studio.' : 'Đã xóa khỏi danh sách Studio.'
      );
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleSubmitForApproval = async () => {
    if (!activeItem || !latestRevision) return;
    const notifySubmitted = () => {
      upsertItems(campaignId, [{ ...activeItem, status: 'IN_REVIEW' }]);
      void workspaceQuery.refetch();
      notify.success(
        isEn ? 'Submitted for approval!' : 'Đã gửi duyệt!',
        isEn
          ? 'Approval card sent to Telegram (if connected) and Approvals Inbox.'
          : 'Thẻ duyệt đã tự động gửi sang Telegram (nếu đã kết nối) và Hộp thư Duyệt bài.'
      );
    };
    try {
      await submitForApprovalMutation.mutateAsync({
        itemId: activeItem.id,
        revisionNo: latestRevision.revisionNo,
      });
      notifySubmitted();
    } catch (err) {
      if (err instanceof ApiError && /qc run is required/i.test(err.message)) {
        try {
          const qcResult = await startQcMutation.mutateAsync({
            itemId: activeItem.id,
            revNo: latestRevision.revisionNo,
            payload: {
              executionMode: 'DETERMINISTIC_ONLY',
              checkTypes: ['VIETNAMESE_COPY', 'CHANNEL_SPEC', 'BRAND_GOVERNANCE'],
            },
          });
          const hasUnresolvedBlock = qcResult.findings.some(
            (f) => f.severity === 'BLOCK' && f.outcome !== 'PASS'
          );
          const qcPassing =
            (qcResult.run.status === 'PASSED' ||
              qcResult.run.status === 'PASSED_WITH_WARNINGS') &&
            !hasUnresolvedBlock;
          if (!qcPassing) {
            notify.error(
              t('errorTitle'),
              isEn
                ? 'Quality Check found blocking issues. Please review in Approvals -> Quality Check.'
                : 'Kiểm tra chất lượng phát hiện lỗi cần sửa. Vui lòng xem chi tiết ở Hộp thư Duyệt bài.'
            );
            return;
          }
          await submitForApprovalMutation.mutateAsync({
            itemId: activeItem.id,
            revisionNo: latestRevision.revisionNo,
          });
          notifySubmitted();
        } catch (qcErr) {
          notify.error(
            t('errorTitle'),
            qcErr instanceof ApiError ? qcErr.message : 'Unable to run QC & submit for approval'
          );
        }
        return;
      }
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : 'Unable to submit for approval');
    }
  };

  const handleCopyText = async () => {
    if (!draftBody.trim()) return;
    try {
      await navigator.clipboard.writeText(draftBody.trim());
      notify.success(
        isEn ? 'Copied!' : 'Đã sao chép!',
        isEn ? 'Post copy copied to clipboard.' : 'Đã copy nội dung bài viết.'
      );
    } catch {
      notify.error(t('errorTitle'), isEn ? 'Unable to copy' : 'Không thể copy tự động');
    }
  };

  const firstMediaUrl = previewMediaSlides[0]?.url ?? null;
  const totalMediaCount = attachedMedia.length + childMediaItems.length;

  return (
    <div className="space-y-5">
      {/* Header + 3-Step Visual Stepper */}
      <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div>
          <Link
            href={`/campaigns/${campaignId}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t('backToWorkspace')}
          </Link>
          <h1 className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {t('title', { campaign: campaignName })}
          </h1>
        </div>

        <StudioStepper currentStep={currentStep} locale={locale} />
      </div>

      {/* Empty State — Friendly Quick Start Cards */}
      {topLevelItems.length === 0 ? (
        <MorningPanel className="border border-[var(--border-subtle)]/80 p-6 sm:p-8">
          <div className="space-y-5">
            <div className="space-y-1.5">
              <Badge variant="pill" showDiamond className="w-fit">
                {activeBrand?.name || campaignName}
              </Badge>
              <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                {isEn
                  ? 'What would you like to create first?'
                  : 'Bạn muốn bắt đầu tạo nội dung nào cho chiến dịch?'}
              </h2>
              <p className="max-w-2xl text-sm text-[var(--text-body)]">
                {isEn
                  ? 'Pick a format below — AI already knows your brand voice and products.'
                  : 'Chọn 1 kiểu bên dưới, AI sẽ tự động viết bài theo đúng thông tin thương hiệu của bạn.'}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  mode: 'post_with_image' as const,
                  icon: Sparkles,
                  title: isEn ? 'Post + AI Image' : 'Bài viết + Ảnh AI',
                  desc: isEn
                    ? 'Complete social post with matching visual'
                    : 'Tạo trọn bộ chữ + ảnh trong cùng 1 bài',
                },
                {
                  mode: 'text_only' as const,
                  icon: FileText,
                  title: isEn ? 'Text Post Only' : 'Chỉ viết bài (Text)',
                  desc: isEn
                    ? 'Fast caption, promo copy or storytelling'
                    : 'Viết caption bán hàng, ưu đãi nhanh chóng',
                },
                {
                  mode: 'image_only' as const,
                  icon: ImageIcon,
                  title: isEn ? 'Product Image' : 'Thiết kế Ảnh',
                  desc: isEn
                    ? 'Product poster + sharp Vietnamese text'
                    : 'Tạo ảnh quảng cáo & chèn chữ tiếng Việt',
                },
                {
                  mode: 'video' as const,
                  icon: Film,
                  title: isEn ? 'Short Video' : 'Video ngắn',
                  desc: isEn
                    ? 'TikTok/Reels script & scene builder'
                    : 'Lên kịch bản & dựng video ngắn',
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <button
                    key={card.mode}
                    type="button"
                    onClick={() => openCreateWithMode(card.mode)}
                    className="flex cursor-pointer flex-col items-start gap-2 rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-left transition-all hover:border-[var(--brand-primary)] hover:shadow-sm"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--brand-accent-soft)] text-[var(--brand-accent-ink)]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{card.title}</p>
                    <p className="text-xs leading-relaxed text-[var(--text-body)]">{card.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </MorningPanel>
      ) : (
        /* Master-Detail Workspace */
        <div className="space-y-4">
          {activePlanDetail && !slotBannerDismissed ? (
            <div className="space-y-2.5 rounded-[14px] border border-[var(--brand-primary)]/30 bg-[var(--brand-primary)]/5 px-4 py-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-[var(--brand-accent)]" />
                  <span className="font-semibold text-[var(--text-primary)]">
                    {activePlanDetail.plan.title}
                  </span>
                  <Badge variant="mint" className="text-[11px]">
                    {isEn
                      ? `${activePlanDetail.items.filter((i) => Boolean(i.creativeItemId)).length}/${activePlanDetail.items.length} created`
                      : `Đã tạo ${activePlanDetail.items.filter((i) => Boolean(i.creativeItemId)).length}/${activePlanDetail.items.length} bài`}
                  </Badge>
                  {currentPlanSlot && (
                    <>
                      <Badge variant="outline" className="text-[11px]">
                        {isEn ? `Current: #${currentPlanSlot.slotOrder}` : `Đang làm: Bài #${currentPlanSlot.slotOrder}`}
                      </Badge>
                      <Badge variant="outline" className="text-[11px]">
                        {humanizeChannel(currentPlanSlot.channel, locale)}
                      </Badge>
                      <Badge variant="outline" className="text-[11px]">
                        {new Date(currentPlanSlot.plannedPublishAt).toLocaleString(locale, {
                          hour: '2-digit',
                          minute: '2-digit',
                          day: '2-digit',
                          month: '2-digit',
                        })}
                      </Badge>
                    </>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {currentPlanSlot && !currentPlanSlot.creativeItemId && (
                    <Button
                      type="button"
                      size="sm"
                      variant="primary"
                      onClick={() => openPlanSlotInStudio(currentPlanSlot)}
                    >
                      <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                      {isEn
                        ? `Create Post #${currentPlanSlot.slotOrder}`
                        : `Tạo bài #${currentPlanSlot.slotOrder}`}
                    </Button>
                  )}
                  {nextPendingPlanSlot && (
                    <Button
                      type="button"
                      size="sm"
                      variant={currentPlanSlot?.creativeItemId ? 'primary' : 'outline'}
                      onClick={() => openPlanSlotInStudio(nextPendingPlanSlot)}
                    >
                      {isEn
                        ? `Next Post (#${nextPendingPlanSlot.slotOrder})`
                        : `Tạo bài tiếp theo (#${nextPendingPlanSlot.slotOrder})`}
                      <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                    </Button>
                  )}
                  <button
                    type="button"
                    aria-label={isEn ? 'Dismiss' : 'Đóng'}
                    onClick={() => setSlotBannerDismissed(true)}
                    className="cursor-pointer rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Clickable slot queue chips */}
              <div className="flex flex-wrap items-center gap-1.5">
                {activePlanDetail.items.map((slot) => {
                  const isCurrent = currentPlanSlot?.id === slot.id;
                  const isDone = Boolean(slot.creativeItemId);
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => openPlanSlotInStudio(slot)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                        isCurrent
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                          : isDone
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:border-emerald-500'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-body)] hover:border-[var(--brand-primary)]'
                      }`}
                    >
                      <span>#{slot.slotOrder}</span>
                      <span>· {humanizeChannel(slot.channel, locale)}</span>
                      {isDone && <Check className="h-3 w-3" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            effectiveConceptId &&
            !slotBannerDismissed && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[var(--brand-primary)]/30 bg-[var(--brand-primary)]/5 px-4 py-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[var(--brand-accent)]" />
                  <span className="font-semibold text-[var(--text-primary)]">
                    {isEn
                      ? `Creating from Content Plan${effectiveSlotOrder ? ` · Post #${effectiveSlotOrder}` : ''}`
                      : `Đang tạo từ Kế hoạch nội dung${effectiveSlotOrder ? ` · Bài #${effectiveSlotOrder}` : ''}`}
                  </span>
                  <Badge variant="outline" className="text-[11px]">
                    Concept: {concepts.find((c) => c.id === effectiveConceptId)?.title ?? effectiveConceptId}
                  </Badge>
                  {effectiveChannel && (
                    <Badge variant="outline" className="text-[11px]">
                      {humanizeChannel(effectiveChannel, locale)}
                    </Badge>
                  )}
                  {effectivePlannedPublishAt && (
                    <Badge variant="mint" className="text-[11px]">
                      {isEn ? 'Planned:' : 'Lịch dự kiến:'}{' '}
                      {new Date(effectivePlannedPublishAt).toLocaleString(locale)}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      setCreateInitialMode(effectiveIncludeVisual ? 'post_with_image' : 'text_only');
                      setCreateOpen(true);
                    }}
                  >
                    <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                    {isEn ? 'Open Post Creator' : 'Mở hộp thoại tạo bài'}
                  </Button>
                  <button
                    type="button"
                    aria-label={isEn ? 'Dismiss' : 'Đóng'}
                    onClick={() => setSlotBannerDismissed(true)}
                    className="cursor-pointer rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )
          )}

          <div className="grid gap-5 lg:grid-cols-12">
          {/* Left Compact Sidebar: + Create & Top-level Post List */}
          <div className="lg:col-span-3">
            <StudioItemsSidebar
              items={filteredItems}
              allItems={topLevelItems}
              concepts={concepts}
              activeItemId={activeItem?.id ?? null}
              filterChannel={filterChannel}
              filterConceptId={filterConceptId}
              sortOrder={sortOrder}
              locale={locale}
              onFilterChannelChange={setFilterChannel}
              onFilterConceptChange={setFilterConceptId}
              onSortOrderChange={setSortOrder}
              onSelectItem={handleSelectItem}
              onOpenCreate={() => openCreateWithMode('post_with_image')}
              onRequestDelete={setDeleteTarget}
            />
          </div>

          {/* Right Wide Canvas: Editor + Live Preview + Bottom Action Bar */}
          <div className="space-y-4 lg:col-span-9">
            {activeItem && (
              <Card>
                <CardHeader className="border-b border-[var(--border-subtle)] pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="apricot">
                        {humanizeChannel(activeItem.channel, locale)}
                      </Badge>
                      {renamingItemId === activeItem.id ? (
                        <div className="flex items-center gap-1">
                          <Input
                            value={renameDraft}
                            onChange={(e) => setRenameDraft(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                void handleSaveRename(activeItem);
                              } else if (e.key === 'Escape') {
                                setRenamingItemId(null);
                              }
                            }}
                            placeholder={
                              isEn ? 'Enter custom post name...' : 'Nhập tên bài viết...'
                            }
                            maxLength={200}
                            autoFocus
                            className="h-7 w-56 text-xs"
                          />
                          <Button
                            type="button"
                            variant="soft"
                            size="sm"
                            aria-label={isEn ? 'Save name' : 'Lưu tên'}
                            disabled={studio.renameItem.isPending}
                            onClick={() => void handleSaveRename(activeItem)}
                            className="h-7 px-2"
                          >
                            {studio.renameItem.isPending ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                            )}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            aria-label={tCommon('cancel')}
                            onClick={() => setRenamingItemId(null)}
                            className="h-7 px-2"
                          >
                            <X className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <CardTitle className="text-sm">
                            {formatVariantLabel(activeItem, topLevelItems, concepts, locale)}
                          </CardTitle>
                          <button
                            type="button"
                            title={isEn ? 'Rename post' : 'Đổi tên bài viết'}
                            aria-label={isEn ? 'Rename post' : 'Đổi tên bài viết'}
                            onClick={() => {
                              setRenameDraft(
                                activeItem.title ??
                                formatVariantLabel(activeItem, topLevelItems, concepts, locale)
                              );
                              setRenamingItemId(activeItem.id);
                            }}
                            className="cursor-pointer rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-canvas)] hover:text-[var(--text-primary)]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                      <Badge
                        variant={
                          effectiveStatus === 'APPROVED' || effectiveStatus === 'READY_TO_PUBLISH'
                            ? 'mint'
                            : effectiveStatus === 'FAILED' || effectiveStatus === 'REJECTED'
                              ? 'danger'
                              : 'default'
                        }
                      >
                        {humanizeCreativeStatus(effectiveStatus, locale)}
                      </Badge>
                      {(() => {
                        const linkedConcept =
                          concepts.find((c) => c.id === activeItem.conceptId) ??
                          concepts.find((c) => c.id === slotConceptId) ??
                          null;
                        if (
                          !linkedConcept ||
                          (!linkedConcept.creativeContextSnapshotId &&
                            !(linkedConcept.evidenceRefs && linkedConcept.evidenceRefs.length > 0))
                        ) {
                          return null;
                        }
                        return (
                          <Badge
                            variant="outline"
                            className="font-mono text-[10px]"
                            title={linkedConcept.hypotheses?.join(' | ') ?? ''}
                          >
                            {isEn ? 'Research Grounded' : 'Có căn cứ nghiên cứu'}
                            {linkedConcept.creativeContextSnapshotId
                              ? ` (${linkedConcept.creativeContextSnapshotId.slice(0, 8)})`
                              : ''}
                            {linkedConcept.evidenceRefs && linkedConcept.evidenceRefs.length > 0
                              ? ` · ${linkedConcept.evidenceRefs.length} ref`
                              : ''}
                          </Badge>
                        );
                      })()}
                    </div>

                    <div className="relative flex items-center gap-1.5">
                      {revisions.length > 0 && (
                        <Button
                          type="button"
                          variant="soft"
                          size="sm"
                          onClick={() => setShowHistory((v) => !v)}
                        >
                          <History className="mr-1.5 h-3.5 w-3.5" />
                          {isEn
                            ? `History (${revisions.length})`
                            : `Lịch sử (${revisions.length} bản)`}
                        </Button>
                      )}

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label={isEn ? 'More actions' : 'Thao tác khác'}
                        onClick={() => setShowMoreMenu((v) => !v)}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>

                      {showMoreMenu && (
                        <div className="absolute right-0 top-10 z-20 w-52 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 shadow-lg">
                          {activeItem.studioType === 'CONTENT' ? (
                            <button
                              type="button"
                              onClick={() => {
                                setShowMoreMenu(false);
                                studio.createVariation.mutate(
                                  {
                                    itemId: activeItem.id,
                                    variationType: 'AB_COPY' as VariationType,
                                  },
                                  {
                                    onSuccess: (res) => {
                                      upsertItems(campaignId, [res.item]);
                                      handleSelectItem(res.item);
                                    },
                                  }
                                );
                              }}
                              className="flex w-full cursor-pointer items-center gap-2 rounded-[8px] px-2.5 py-2 text-left text-xs font-medium hover:bg-[var(--bg-canvas)]"
                            >
                              <Layers className="h-3.5 w-3.5" />
                              {t('variationBtn')}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setShowMoreMenu(false);
                                studio.adaptImageSizes.mutate(
                                  {
                                    itemId: activeItem.id,
                                    aspectRatios: ['1:1', '4:5', '9:16'],
                                  },
                                  {
                                    onSuccess: (list) => {
                                      upsertItems(
                                        campaignId,
                                        list.map((r) => r.item)
                                      );
                                    },
                                  }
                                );
                              }}
                              className="flex w-full cursor-pointer items-center gap-2 rounded-[8px] px-2.5 py-2 text-left text-xs font-medium hover:bg-[var(--bg-canvas)]"
                            >
                              <Layers className="h-3.5 w-3.5" />
                              {t('adaptSizesBtn')}
                            </button>
                          )}

                          {activeItem.status !== 'GENERATING' &&
                            activeItem.status !== 'READY_TO_PUBLISH' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setShowMoreMenu(false);
                                  setDeleteTarget(activeItem);
                                }}
                                className="flex w-full cursor-pointer items-center gap-2 rounded-[8px] px-2.5 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-500/10"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                {isEn ? 'Delete this post' : 'Xóa bài viết này'}
                              </button>
                            )}
                        </div>
                      )}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-5 pt-4">
                  {/* Collapsible History Bar */}
                  {showHistory && revisions.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
                      <span className="mr-1 text-[11px] font-semibold text-[var(--text-muted)]">
                        {isEn ? 'Versions:' : 'Chọn phiên bản:'}
                      </span>
                      {revisions.map((rev) => {
                        const active = displayedRevision?.revisionNo === rev.revisionNo;
                        return (
                          <button
                            key={rev.id}
                            type="button"
                            onClick={() => setSelectedRevNo(rev.revisionNo)}
                            className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold ${active
                              ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                              : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-body)]'
                              }`}
                          >
                            v{rev.revisionNo}
                            {rev.changeSummary ? ` · ${rev.changeSummary}` : ''}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Main 2-Column Split: Left Simple Editor | Right Live Preview */}
                  <div className="grid gap-6 xl:grid-cols-12">
                    {/* Left: Direct Editor */}
                    <div className="flex h-full flex-col gap-4 xl:col-span-6">
                      {revisionsQuery.isLoading ? (
                        <p className="py-8 text-center text-xs text-[var(--text-muted)]">
                          {tCommon('loading')}
                        </p>
                      ) : !displayedRevision ? (
                        effectiveStatus === 'FAILED' ? (
                          <div className="rounded-[14px] border border-rose-300 bg-rose-50/70 p-6 text-center text-xs text-rose-700">
                            <XCircle className="mx-auto mb-2 h-5 w-5 text-rose-600" />
                            <p className="font-semibold">
                              {isEn
                                ? 'AI generation failed for this item.'
                                : 'AI tạo nội dung thất bại cho mục này.'}
                            </p>
                            <p className="mt-1 text-[11px] text-rose-600">
                              {isEn
                                ? 'Please check your AI provider settings or delete this item and create a new one.'
                                : 'Bạn hãy kiểm tra cấu hình AI hoặc xóa mục này và tạo bài mới.'}
                            </p>
                          </div>
                        ) : (
                          <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6 text-center text-xs text-[var(--text-muted)]">
                            <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-[var(--brand-accent)]" />
                            {t('waitingRevision')}
                          </div>
                        )
                      ) : activeItem.studioType === 'CONTENT' ? (
                        <>
                          {/* Direct Text Editor */}
                          <div className="flex flex-1 flex-col space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <label
                                htmlFor="studio-inline-editor"
                                className="text-xs font-semibold text-[var(--text-primary)]"
                              >
                                {isEn ? 'Post Copy (edit directly)' : 'Nội dung bài viết (sửa trực tiếp)'}
                              </label>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                                  {draftBody.length} {isEn ? 'chars' : 'ký tự'}
                                </span>
                                {hasUnsavedText && (
                                  <Button
                                    type="button"
                                    variant="primary"
                                    size="sm"
                                    disabled={studio.saveManualRevision.isPending}
                                    onClick={() => void handleSaveInlineEdit()}
                                  >
                                    {studio.saveManualRevision.isPending && (
                                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                                    )}
                                    {isEn ? 'Save Changes' : 'Lưu thay đổi (0 cr)'}
                                  </Button>
                                )}
                              </div>
                            </div>
                            <textarea
                              id="studio-inline-editor"
                              rows={8}
                              value={draftBody}
                              onChange={(e) =>
                                setDraftByItemId((prev) => ({
                                  ...prev,
                                  [activeItem.id]: e.target.value,
                                }))
                              }
                              className="min-h-[260px] w-full flex-1 resize-y rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                            />
                          </div>

                          {/* 1-Row Quick AI Refinements */}
                          <div className="space-y-1.5">
                            <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                              {isEn ? 'Ask AI to polish' : 'Nhờ AI chỉnh nhanh'}
                              {displayedRevision ? ` (v${displayedRevision.revisionNo})` : ''}:
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {QUICK_EDITS.map((chip) => (
                                <button
                                  key={chip.id}
                                  type="button"
                                  disabled={studio.regenerateItem.isPending}
                                  onClick={() =>
                                    studio.regenerateItem.mutate(
                                      {
                                        itemId: activeItem.id,
                                        instructions: buildQuickEditInstructions(t(chip.promptKey)),
                                        baseRevisionNo: displayedRevision?.revisionNo,
                                      },
                                      {
                                        onSuccess: () => setSelectedRevNo(null),
                                      }
                                    )
                                  }
                                  className="cursor-pointer rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-body)] transition-colors hover:border-[var(--brand-accent)] disabled:opacity-50"
                                >
                                  {t(chip.labelKey)}
                                </button>
                              ))}
                              <button
                                type="button"
                                onClick={() => setRegenOpen(true)}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--brand-accent-ink)] hover:border-[var(--brand-accent)]"
                              >
                                <RefreshCw className="h-3 w-3" />
                                {t('regenerateBtn')}
                              </button>
                            </div>
                          </div>
                        </>
                      ) : (
                        /* Standalone Image Item Tools */
                        <div className="space-y-3 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                          <p className="text-xs font-semibold text-[var(--text-primary)]">
                            {isEn ? 'Image Design Tools' : 'Công cụ chỉnh sửa ảnh'}
                          </p>
                          <div className="flex flex-col gap-2">
                            <Button
                              type="button"
                              variant="accent"
                              size="sm"
                              onClick={() => {
                                setImageActionItemId(activeItem.id);
                                setTypoOpen(true);
                              }}
                            >
                              <Type className="mr-1.5 h-3.5 w-3.5" />
                              {tTypo('openBtn')}
                            </Button>
                            <Button
                              type="button"
                              variant="soft"
                              size="sm"
                              onClick={() => {
                                setImageActionItemId(activeItem.id);
                                setEditImgOpen(true);
                              }}
                            >
                              <Wand2 className="mr-1.5 h-3.5 w-3.5" />
                              {t('editImageBtn')}
                            </Button>
                          </div>
                        </div>
                      )}

                      {advancedMode && displayedRevision?.textPayload && (
                        <div className="max-h-40 overflow-auto rounded-[10px] bg-[var(--bg-canvas)] p-3">
                          <ReadableJson data={displayedRevision.textPayload} />
                        </div>
                      )}
                    </div>

                    {/* Right: Live Authentic Platform Preview (Single or Multi-Slide Carousel) */}
                    <div className="space-y-2 xl:col-span-6">
                      <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                        <span className="font-semibold">
                          {isEn ? 'Live Preview' : 'Xem trước khi đăng'}
                        </span>
                        {displayedRevision && (
                          <span className="font-mono text-[11px]">
                            v{displayedRevision.revisionNo}
                          </span>
                        )}
                      </div>

                      {displayedRevision && (
                        <PostPreview
                          channel={activeItem.channel}
                          brandName={activeBrand?.name}
                          body={
                            activeItem.studioType === 'CONTENT'
                              ? draftBody
                              : typeof displayedRevision.textPayload?.body === 'string'
                                ? displayedRevision.textPayload.body
                                : null
                          }
                          mediaItems={previewMediaSlides}
                          overlayText={
                            displayedRevision.overlaySpec
                              ? String(displayedRevision.overlaySpec.text ?? '')
                              : null
                          }
                          aspectRatio={activeItem.aspectRatio}
                          reviewStatus={effectiveStatus}
                        />
                      )}
                    </div>
                  </div>

                  {/* Full-Width Multi-Media Gallery (Images & Videos inside the Post) */}
                  {activeItem.studioType === 'CONTENT' && (
                    <div className="space-y-3.5 rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-[var(--text-primary)]">
                            {isEn
                              ? `Post Images & Videos (${totalMediaCount})`
                              : `Ảnh & Video của bài viết (${totalMediaCount})`}
                          </p>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {isEn
                              ? 'Supports multiple images & videos · Click an image to zoom'
                              : 'Hỗ trợ nhiều ảnh/video · Bấm vào ảnh để phóng to xem rõ'}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            type="button"
                            variant="soft"
                            size="sm"
                            onClick={() => setAttachOpen(true)}
                          >
                            <Paperclip className="mr-1.5 h-3.5 w-3.5" />
                            {isEn ? 'Add from Library' : 'Thêm từ Thư viện'}
                          </Button>

                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={uploadDirect.isPending}
                            onClick={() => fileInputRef.current?.click()}
                          >
                            <UploadCloud className="mr-1.5 h-3.5 w-3.5" />
                            {isEn ? 'Upload Image/Video' : 'Tải ảnh/video'}
                          </Button>
                          <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            accept="image/png,image/jpeg,image/webp,video/mp4"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files && e.target.files.length > 0) {
                                void handleDirectUploadAndAttach(e.target.files);
                              }
                              e.target.value = '';
                            }}
                          />

                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={studio.generateImage.isPending}
                            onClick={() => void handleGenerateCompanionImage()}
                          >
                            <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                            {isEn ? 'Generate AI Image' : 'Tạo thêm ảnh AI'}
                          </Button>
                        </div>
                      </div>

                      {totalMediaCount === 0 ? (
                        <div className="rounded-[12px] border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-6 text-center text-xs text-[var(--text-muted)]">
                          {isEn
                            ? 'No images or videos attached yet. Pick from Library, upload files, or generate an AI visual above.'
                            : 'Chưa có ảnh hoặc video đính kèm. Bạn có thể chọn từ Thư viện, tải lên nhiều file hoặc nhờ AI vẽ ảnh minh họa ở trên.'}
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                          {/* 1. Attached Library/Uploaded Media */}
                          {attachedMedia.map((media, idx) => {
                            const url = assetUrls[media.assetId];
                            const mType = assetMediaTypes[media.assetId] ?? media.mediaType;
                            const label = `${mType === 'VIDEO' ? 'Video' : isEn ? 'Image' : 'Ảnh'} #${idx + 1}`;
                            return (
                              <div
                                key={media.assetId}
                                className="overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                              >
                                <div className="relative aspect-[4/3] w-full bg-[var(--bg-canvas)]">
                                  {url ? (
                                    mType === 'VIDEO' ? (
                                      <video
                                        src={url}
                                        controls
                                        className="h-full w-full object-cover"
                                      />
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setLightboxMedia({
                                            url,
                                            mediaType: 'IMAGE',
                                            title: media.title || label,
                                          })
                                        }
                                        className="group relative block h-full w-full cursor-zoom-in"
                                      >
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                          src={url}
                                          alt={media.title ?? label}
                                          className="h-full w-full object-cover"
                                        />
                                        <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[10px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">
                                          <Maximize2 className="h-3 w-3" />
                                          {isEn ? 'Zoom' : 'Phóng to'}
                                        </span>
                                      </button>
                                    )
                                  ) : (
                                    <div className="flex h-full items-center justify-center text-xs text-[var(--text-muted)]">
                                      <Loader2 className="h-5 w-5 animate-spin" />
                                    </div>
                                  )}
                                </div>

                                <div className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                                  <span className="truncate font-medium text-[var(--text-body)]">
                                    {media.title || label}
                                  </span>
                                  <div className="flex items-center gap-1">
                                    {idx > 0 && (
                                      <button
                                        type="button"
                                        aria-label="Move left"
                                        onClick={() => void handleReorderAttachedMedia(idx, -1)}
                                        className="cursor-pointer rounded p-1 hover:bg-[var(--bg-canvas)]"
                                      >
                                        <ArrowLeft className="h-3.5 w-3.5" />
                                      </button>
                                    )}
                                    {idx < attachedMedia.length - 1 && (
                                      <button
                                        type="button"
                                        aria-label="Move right"
                                        onClick={() => void handleReorderAttachedMedia(idx, 1)}
                                        className="cursor-pointer rounded p-1 hover:bg-[var(--bg-canvas)]"
                                      >
                                        <ArrowRight className="h-3.5 w-3.5" />
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      aria-label={isEn ? 'Remove media' : 'Gỡ ảnh/video'}
                                      onClick={() => void handleRemoveAttachedMedia(media.assetId)}
                                      className="cursor-pointer rounded p-1 text-rose-600 hover:bg-rose-500/10"
                                    >
                                      <X className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}

                          {/* 2. Companion AI Image Items (with spacious Typography & AI Edit tools) */}
                          {childMediaItems.map((child, idx) => {
                            const childRev = childLatestRevById[child.id];
                            const url = childRev?.assetId ? assetUrls[childRev.assetId] : null;
                            const label = isEn ? `AI Image #${idx + 1}` : `Ảnh AI #${idx + 1}`;
                            return (
                              <div
                                key={child.id}
                                data-testid={`child-media-${child.id}`}
                                className="overflow-hidden rounded-[12px] border border-[var(--brand-accent)]/40 bg-[var(--bg-surface)]"
                              >
                                <div className="relative aspect-[4/3] w-full bg-[var(--bg-canvas)]">
                                  {url ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setLightboxMedia({
                                          url,
                                          mediaType: 'IMAGE',
                                          title: label,
                                        })
                                      }
                                      className="group relative block h-full w-full cursor-zoom-in"
                                    >
                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                      <img
                                        src={url}
                                        alt={label}
                                        className="h-full w-full object-cover"
                                      />
                                      <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[10px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">
                                        <Maximize2 className="h-3 w-3" />
                                        {isEn ? 'Zoom' : 'Phóng to'}
                                      </span>
                                    </button>
                                  ) : (
                                    <div className="flex h-full flex-col items-center justify-center gap-1.5 text-xs text-[var(--text-muted)]">
                                      <Loader2 className="h-5 w-5 animate-spin text-[var(--brand-accent)]" />
                                      <span>{isEn ? 'Generating AI...' : 'Đang vẽ ảnh AI...'}</span>
                                    </div>
                                  )}
                                </div>

                                <div className="flex items-center justify-between gap-2 px-3 py-2">
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      disabled={!childRev}
                                      title={tTypo('openBtn')}
                                      onClick={() => {
                                        setImageActionItemId(child.id);
                                        setTypoOpen(true);
                                      }}
                                      className="inline-flex cursor-pointer items-center gap-1 rounded-[8px] bg-[var(--brand-accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--brand-accent-ink)] disabled:opacity-40"
                                    >
                                      <Type className="h-3.5 w-3.5" />
                                      {isEn ? 'Add Text' : 'Chèn chữ'}
                                    </button>
                                    <button
                                      type="button"
                                      disabled={!childRev}
                                      title={t('editImageBtn')}
                                      onClick={() => {
                                        setImageActionItemId(child.id);
                                        setEditImgOpen(true);
                                      }}
                                      className="inline-flex cursor-pointer items-center gap-1 rounded-[8px] border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-semibold hover:bg-[var(--bg-canvas)] disabled:opacity-40"
                                    >
                                      <Wand2 className="h-3.5 w-3.5" />
                                      {isEn ? 'Edit' : 'Sửa ảnh'}
                                    </button>
                                  </div>
                                  {child.status !== 'GENERATING' && (
                                    <button
                                      type="button"
                                      aria-label={isEn ? 'Remove AI image' : 'Xóa ảnh AI'}
                                      onClick={() => setDeleteTarget(child)}
                                      className="cursor-pointer rounded p-1 text-rose-600 hover:bg-rose-500/10"
                                    >
                                      <X className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Failed Item Retry Banner */}
                  {effectiveStatus === 'FAILED' && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-rose-300 bg-rose-50/70 p-3.5 text-xs">
                      <span className="font-medium text-rose-700">
                        {isEn
                          ? 'AI generation failed for this post. You can retry generating it now.'
                          : 'AI tạo nội dung cho bài này bị lỗi. Bạn có thể bấm Tạo lại ngay.'}
                      </span>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => setRegenOpen(true)}
                      >
                        <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                        {isEn ? 'Retry Generation' : 'Tạo lại bản này'}
                      </Button>
                    </div>
                  )}

                  {/* Step 3 Bottom Action Bar — Clear Next Step */}
                  {latestRevision && (
                    <div className="flex flex-col justify-between gap-3 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 sm:flex-row sm:items-center">
                      {effectiveStatus === 'APPROVED' || effectiveStatus === 'READY_TO_PUBLISH' ? (
                        <>
                          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            <span>
                              {isEn
                                ? 'Approved! Ready for your next step:'
                                : 'Đã chốt bài viết! Bước tiếp theo:'}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {draftBody.trim() && (
                              <Button
                                type="button"
                                variant="soft"
                                size="sm"
                                onClick={() => void handleCopyText()}
                              >
                                <Copy className="mr-1.5 h-3.5 w-3.5" />
                                {isEn ? 'Copy Text' : 'Copy bài viết'}
                              </Button>
                            )}
                            {firstMediaUrl && (
                              <a
                                href={firstMediaUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-8 items-center gap-1.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                              >
                                <Download className="h-3.5 w-3.5" />
                                {isEn ? 'Download Media' : 'Tải ảnh/video'}
                              </a>
                            )}
                            {(() => {
                              const matchedPlanSlot = activePlanDetail?.items.find(
                                (it) => it.creativeItemId === activeItem.id
                              );
                              const plannedAt =
                                plannedAtByItemId[activeItem.id] ??
                                matchedPlanSlot?.plannedPublishAt ??
                                (urlItemId === activeItem.id ? slotPlannedPublishAt : null) ??
                                (effectiveConceptId && activeItem.conceptId === effectiveConceptId
                                  ? effectivePlannedPublishAt
                                  : null);
                              const calendarHref = `/calendar?itemId=${activeItem.id}&channel=${encodeURIComponent(activeItem.channel)}${plannedAt ? `&scheduledAt=${encodeURIComponent(plannedAt)}` : ''}`;
                              const plannedLabel = plannedAt
                                ? new Date(plannedAt).toLocaleString(locale, {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    day: '2-digit',
                                    month: '2-digit',
                                  })
                                : null;
                              return (
                                <Link href={calendarHref}>
                                  <Button type="button" variant="primary" size="sm">
                                    <CalendarDays className="mr-1.5 h-3.5 w-3.5" />
                                    {isEn
                                      ? `Schedule on ${humanizeChannel(activeItem.channel, locale)}${plannedLabel ? ` (${plannedLabel})` : ''}`
                                      : `Lên lịch đăng lên ${humanizeChannel(activeItem.channel, locale)}${plannedLabel ? ` (${plannedLabel})` : ''}`}
                                  </Button>
                                </Link>
                              );
                            })()}
                          </div>
                        </>
                      ) : effectiveStatus === 'IN_REVIEW' ? (
                        <>
                          <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
                            <Send className="h-4 w-4 shrink-0" />
                            <span>
                              {isEn
                                ? 'Waiting for approval (sent to Telegram & Approvals Inbox)'
                                : 'Đang chờ duyệt (đã gửi sang Telegram & Hộp thư Duyệt bài)'}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {draftBody.trim() && (
                              <Button
                                type="button"
                                variant="soft"
                                size="sm"
                                onClick={() => void handleCopyText()}
                              >
                                <Copy className="mr-1.5 h-3.5 w-3.5" />
                                {isEn ? 'Copy' : 'Copy chữ'}
                              </Button>
                            )}
                            <Link href={`/approvals?itemId=${activeItem.id}`}>
                              <Button type="button" variant="outline" size="sm">
                                {isEn ? 'Open Approvals Inbox' : 'Mở Hộp thư Duyệt bài'}
                                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                              </Button>
                            </Link>
                          </div>
                        </>
                      ) : (
                        <>
                          <p className="min-w-0 flex-1 text-xs text-[var(--text-body)]">
                            {isEn
                              ? 'Happy with this draft? Submit for approval or approve directly.'
                              : 'Ưng ý với bản này? Gửi duyệt hoặc chốt nhanh.'}
                          </p>
                          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                            {draftBody.trim() && (
                              <Button
                                type="button"
                                variant="soft"
                                size="sm"
                                onClick={() => void handleCopyText()}
                                className="whitespace-nowrap"
                              >
                                <Copy className="mr-1.5 h-3.5 w-3.5" />
                                {isEn ? 'Copy' : 'Copy chữ'}
                              </Button>
                            )}
                            {latestRevision && (
                              <Button
                                type="button"
                                variant="soft"
                                size="sm"
                                disabled={
                                  submitForApprovalMutation.isPending || startQcMutation.isPending
                                }
                                onClick={() => void handleSubmitForApproval()}
                                className="whitespace-nowrap"
                              >
                                {(submitForApprovalMutation.isPending || startQcMutation.isPending) ? (
                                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Send className="mr-1.5 h-3.5 w-3.5" />
                                )}
                                {isEn ? 'Submit for Approval' : 'Gửi duyệt'}
                              </Button>
                            )}
                            {activeStates?.canReject && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                disabled={studio.rejectItem.isPending}
                                onClick={() =>
                                  studio.rejectItem.mutate(
                                    {
                                      itemId: activeItem.id,
                                      revisionNo: latestRevision.revisionNo,
                                      lockVersion: activeItem.lockVersion,
                                    },
                                    { onSuccess: (updated) => upsertItems(campaignId, [updated]) }
                                  )
                                }
                                className="whitespace-nowrap text-rose-600 dark:text-rose-400"
                              >
                                <XCircle className="mr-1 h-3.5 w-3.5" />
                                {t('rejectBtn')}
                              </Button>
                            )}
                            {activeStates?.canApprove && (
                              <Button
                                type="button"
                                variant="primary"
                                size="sm"
                                disabled={studio.approveItem.isPending}
                                onClick={() =>
                                  studio.approveItem.mutate(
                                    {
                                      itemId: activeItem.id,
                                      revisionNo: latestRevision.revisionNo,
                                      lockVersion: activeItem.lockVersion,
                                    },
                                    { onSuccess: (updated) => upsertItems(campaignId, [updated]) }
                                  )
                                }
                                className="whitespace-nowrap"
                              >
                                <Check className="mr-1 h-3.5 w-3.5" />
                                {t('approveBtn')}
                              </Button>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
        </div>
      )}

      {/* Create New Post Modal (30-second flow) */}
      <CreatePostModal
        open={createOpen}
        onOpenChange={setCreateOpen}
        initialMode={createInitialMode}
        initialConceptId={effectiveConceptId}
        initialChannel={effectiveChannel}
        initialFormatType={effectiveFormatType}
        initialNote={effectiveNote}
        initialSlotOrder={effectiveSlotOrder}
        initialVisualCount={effectiveVisualCount}
        campaignName={campaignName}
        concepts={concepts}
        locale={locale}
        estimateContentCost={() => studio.estimateContentCost.mutateAsync(1)}
        estimateImageCost={() => studio.estimateImageCost.mutateAsync(1)}
        generateContent={(payload) => studio.generateContent.mutateAsync(payload)}
        generateImage={(payload) => studio.generateImage.mutateAsync(payload)}
        isPending={studio.generateContent.isPending || studio.generateImage.isPending}
        onCreated={(createdItems, primary) => {
          upsertItems(campaignId, createdItems);
          handleSelectItem(primary);
          if (effectivePlannedPublishAt) {
            setPlannedAtByItemId((prev) => ({ ...prev, [primary.id]: effectivePlannedPublishAt }));
          }
          if (effectivePlanId && effectivePlanItemId) {
            const visualItem = createdItems.find((it) => it.studioType === 'IMAGE');
            linkCreativeMutation.mutate({
              planId: effectivePlanId,
              itemId: effectivePlanItemId,
              creativeItemId: primary.id,
              visualItemId: visualItem?.id ?? null,
            });
          }
        }}
      />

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
                studio.regenerateItem.mutate(
                  {
                    itemId: activeItem.id,
                    instructions: regenInstructions.trim() || undefined,
                    baseRevisionNo: displayedRevision?.revisionNo,
                  },
                  {
                    onSuccess: () => {
                      setRegenOpen(false);
                      setRegenInstructions('');
                      setSelectedRevNo(null);
                    },
                  }
                );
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
                const targetId = imageActionItemId ?? activeItem?.id;
                if (!targetId) return;
                studio.editImage.mutate(
                  {
                    itemId: targetId,
                    instructionPrompt: editImgPrompt.trim(),
                  },
                  {
                    onSuccess: () => {
                      setEditImgOpen(false);
                      setEditImgPrompt('');
                      setImageActionItemId(null);
                      setSelectedRevNo(null);
                    },
                  }
                );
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

          {(advancedMode || typoShowAdvanced) && (
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="block text-xs font-semibold">{tTypo('fontLabel')}</label>
                <select
                  value={typoFont}
                  onChange={(e) => setTypoFont(e.target.value)}
                  className="flex h-10 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs"
                >
                  <option value="BeVietnamPro">Be Vietnam Pro (Hiện đại)</option>
                  <option value="NotoSans">Noto Sans (Cổ điển)</option>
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
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            {(advancedMode || typoShowAdvanced) && (
              <div className="space-y-1">
                <label className="block text-xs font-semibold">{tTypo('alignLabel')}</label>
                <select
                  value={typoAlignment}
                  onChange={(e) => setTypoAlignment(e.target.value as TypographyAlignment)}
                  className="flex h-10 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs"
                >
                  <option value="LEFT">{isEn ? 'Left' : 'Căn trái'}</option>
                  <option value="CENTER">{isEn ? 'Center' : 'Căn giữa'}</option>
                  <option value="RIGHT">{isEn ? 'Right' : 'Căn phải'}</option>
                </select>
              </div>
            )}
            <div className="space-y-1">
              <label className="block text-xs font-semibold">{tTypo('posLabel')}</label>
              <select
                value={typoPosition}
                onChange={(e) =>
                  setTypoPosition(e.target.value as 'TOP' | 'CENTER' | 'BOTTOM')
                }
                className="flex h-10 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs"
              >
                <option value="TOP">{isEn ? 'Top' : 'Phía trên'}</option>
                <option value="CENTER">{isEn ? 'Middle' : 'Chính giữa'}</option>
                <option value="BOTTOM">{isEn ? 'Bottom' : 'Phía dưới'}</option>
              </select>
            </div>
          </div>

          {(advancedMode || typoShowAdvanced) && (
            <div className="space-y-1">
              <label className="block text-xs font-semibold">{tTypo('overflowLabel')}</label>
              <select
                value={typoOverflow}
                onChange={(e) => setTypoOverflow(e.target.value as TypographyOverflowPolicy)}
                className="flex h-10 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs"
              >
                <option value="AUTO_SHRINK_TO_MIN_FONT">
                  {isEn ? 'Auto-shrink text to fit' : 'Tự thu nhỏ chữ cho vừa khung'}
                </option>
                <option value="REJECT_OVERFLOW">
                  {isEn ? 'Keep fixed size (warn if too long)' : 'Giữ nguyên cỡ chữ (báo nếu tràn)'}
                </option>
              </select>
            </div>
          )}

          {!advancedMode && (
            <button
              type="button"
              onClick={() => setTypoShowAdvanced((v) => !v)}
              className="cursor-pointer text-xs font-semibold text-[var(--brand-accent-ink)] hover:underline"
            >
              {typoShowAdvanced ? t('typoFewerOptions') : t('typoMoreOptions')}
            </button>
          )}

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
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

      {/* Attach Media from Library Dialog */}
      <Dialog open={attachOpen} onOpenChange={setAttachOpen}>
        <DialogHeader>
          <DialogTitle>
            {isEn ? 'Attach Image or Video to Post' : 'Đính kèm Ảnh hoặc Video vào bài'}
          </DialogTitle>
          <DialogDescription>
            {isEn
              ? 'Select images or videos from your Brand Library — you can attach multiple items.'
              : 'Chọn ảnh hoặc video từ Thư viện — có thể gắn nhiều ảnh/video cho cùng 1 bài viết.'}
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 max-h-72 space-y-2 overflow-y-auto">
          {libraryAssetsQuery.isLoading ? (
            <p className="py-6 text-center text-xs text-[var(--text-muted)]">{tCommon('loading')}</p>
          ) : (libraryAssetsQuery.data?.content ?? []).filter(
            (a) => a.assetType === 'IMAGE' || a.assetType === 'VIDEO'
          ).length === 0 ? (
            <div className="py-6 text-center text-xs text-[var(--text-muted)]">
              <p>
                {isEn
                  ? 'No images or videos in your library yet.'
                  : 'Thư viện chưa có ảnh hoặc video nào.'}
              </p>
              <Link href="/library" className="mt-2 inline-block font-semibold underline">
                {isEn ? 'Go to Media Library' : 'Mở Thư viện Media'}
              </Link>
            </div>
          ) : (
            (libraryAssetsQuery.data?.content ?? [])
              .filter((a) => a.assetType === 'IMAGE' || a.assetType === 'VIDEO')
              .map((asset) => {
                const alreadyAttached = attachedMedia.some((m) => m.assetId === asset.id);
                return (
                  <div
                    key={asset.id}
                    className="flex items-center justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                        {asset.title}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">{asset.assetType}</p>
                    </div>
                    <Button
                      type="button"
                      variant={alreadyAttached ? 'outline' : 'soft'}
                      size="sm"
                      disabled={studio.saveManualRevision.isPending || alreadyAttached}
                      onClick={() => void handleAttachAsset(asset.id, asset.assetType, asset.title)}
                    >
                      {alreadyAttached
                        ? isEn
                          ? 'Attached'
                          : 'Đã gắn'
                        : isEn
                          ? 'Attach'
                          : 'Gắn vào bài'}
                    </Button>
                  </div>
                );
              })
          )}
        </div>
        <DialogFooter>
          <Button type="button" variant="soft" size="sm" onClick={() => setAttachOpen(false)}>
            {tCommon('cancel')}
          </Button>
        </DialogFooter>
      </Dialog>

      {/* Delete Variant Confirmation Dialog */}
      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogHeader>
          <DialogTitle>
            {isEn ? 'Delete this item?' : 'Xóa mục này?'}
          </DialogTitle>
          <DialogDescription>
            {isEn
              ? 'This item will be archived and removed from the studio list. Your credit history remains preserved.'
              : 'Mục này sẽ được lưu trữ và ẩn khỏi danh sách Studio. Lịch sử credit vẫn được giữ nguyên.'}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="soft" size="sm" onClick={() => setDeleteTarget(null)}>
            {tCommon('cancel')}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={studio.deleteItem.isPending}
            onClick={() => void handleConfirmDelete()}
            className="bg-rose-600 text-white hover:bg-rose-700"
          >
            {studio.deleteItem.isPending && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
            {isEn ? 'Confirm Delete' : 'Xác nhận xóa'}
          </Button>
        </DialogFooter>
      </Dialog>

      {/* Media Lightbox Preview Dialog */}
      <Dialog open={Boolean(lightboxMedia)} onOpenChange={(open) => !open && setLightboxMedia(null)}>
        <DialogHeader>
          <DialogTitle>{lightboxMedia?.title}</DialogTitle>
        </DialogHeader>
        {lightboxMedia && (
          <div className="flex items-center justify-center rounded-[12px] bg-[var(--bg-canvas)] p-2">
            {lightboxMedia.mediaType === 'VIDEO' ? (
              <video
                src={lightboxMedia.url}
                controls
                autoPlay
                className="max-h-[70vh] w-full rounded-[10px] object-contain"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={lightboxMedia.url}
                alt={lightboxMedia.title}
                className="max-h-[70vh] w-full rounded-[10px] object-contain"
              />
            )}
          </div>
        )}
        <DialogFooter>
          <Button type="button" variant="soft" size="sm" onClick={() => setLightboxMedia(null)}>
            {isEn ? 'Close' : 'Đóng'}
          </Button>
        </DialogFooter>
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
