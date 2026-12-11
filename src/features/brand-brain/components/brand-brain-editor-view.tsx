'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCheck,
  CheckCircle2,
  Edit3,
  FilePlus2,
  Globe,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { ErrorBoundaryView } from '@/components/shared/error-boundary-view';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { ReadableJson } from '@/components/shared/readable-json';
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
import { MorningPanel } from '@/components/ui/morning-panel';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { ApiError } from '@/lib/api/api-error';
import { humanizeAttributeKey, humanizeBrandVersionStatus } from '@/lib/i18n/human-labels';
import { notify } from '@/stores/notification.store';
import { useUiStore } from '@/stores/ui.store';
import {
  useBrandBrainDiff,
  useBrandBrainHistory,
  useBrandBrainReviewMutations,
  useBrandBrainVersionDetail,
  useBrandBrainVersions,
} from '../hooks/use-brand-brain';
import {
  BRAND_PROFILE_SLOTS,
  computeRequiredCompletion,
  findAttributeForSlot,
  isSlotFilled,
  matchSlotForAttribute,
  type BrandProfileSectionId,
  type BrandProfileSlot,
} from '../lib/brand-brain-schema';
import { brandBrainService } from '../services/brand-brain.service';
import {
  BRAND_BRAIN_DOMAINS,
  type BrandBrainAttributeView,
  type BrandBrainDomainType,
  type BrandProductProfileView,
  type BrandScope,
} from '../types/brand-brain.types';
import { ManualBrandSetupForm } from './manual-brand-setup-form';
import { BrandSelectionGuard, ProvenanceBadge } from './provenance-badge';
import { SampleDocsHelper } from './sample-docs-helper';
import { StructuredAttributeEditor } from './structured-attribute-editor';

const SME_OVERVIEW_DOMAINS = new Set(['IDENTITY', 'TONE_OF_VOICE', 'AUDIENCE_HYPOTHESES']);
const SME_VISUAL_DOMAINS = new Set(['VISUAL_DNA']);
const SME_RULES_DOMAINS = new Set(['CONTENT_PILLARS', 'CHANNEL_PRESENCE', 'BRAND_RULES']);

function extractColorSwatches(val: Record<string, unknown> | null): string[] {
  if (!val) return [];
  const colors: string[] = [];
  if (typeof val.primaryColorHex === 'string' && val.primaryColorHex.startsWith('#')) {
    colors.push(val.primaryColorHex);
  }
  if (Array.isArray(val.hexColors)) {
    for (const c of val.hexColors) {
      if (typeof c === 'string' && c.startsWith('#') && !colors.includes(c)) {
        colors.push(c);
      }
    }
  }
  return colors;
}

interface EditingSlotTarget {
  slot: BrandProfileSlot | null;
  attr: BrandBrainAttributeView | null;
  domainType: BrandBrainDomainType | string;
  attributeKey: string;
}

function BrandBrainEditorWorkspace({
  scope,
  brandName,
  brandIndustry,
}: {
  scope: BrandScope;
  brandName: string;
  brandIndustry?: string | null;
}) {
  const t = useTranslations('brandBrain.editor');
  const tSlots = useTranslations('brandBrain.slots');
  const tDom = useTranslations('brandBrain.domains');
  const tProv = useTranslations('brandBrain.provenance');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const advancedMode = useUiStore((s) => s.advancedMode);

  const [showManualFormInEmpty, setShowManualFormInEmpty] = React.useState(false);
  const [selectedVersionId, setSelectedVersionId] = React.useState<string | null>(null);
  const [domainFilter, setDomainFilter] = React.useState<string>('ALL');
  const [provenanceFilter, setProvenanceFilter] = React.useState<string>('ALL');
  const [baseDiffVersionId, setBaseDiffVersionId] = React.useState<string>('');

  const [editingTarget, setEditingTarget] = React.useState<EditingSlotTarget | null>(null);
  const [isAddingAttr, setIsAddingAttr] = React.useState(false);
  const [newAttrDomain, setNewAttrDomain] = React.useState<BrandBrainDomainType>('BRAND_RULES');
  const [newAttrTitle, setNewAttrTitle] = React.useState('');
  const [newAttrText, setNewAttrText] = React.useState('');

  const [editingProduct, setEditingProduct] = React.useState<BrandProductProfileView | null>(null);
  const [isAddingProduct, setIsAddingProduct] = React.useState(false);
  const [productDraft, setProductDraft] = React.useState({
    name: '',
    sku: '',
    category: '',
    priceText: '',
    currency: 'VND',
    description: '',
    productUrl: '',
  });

  const [updateSourcesOpen, setUpdateSourcesOpen] = React.useState(false);
  const [rescanUrls, setRescanUrls] = React.useState('');
  const [applyingPending, setApplyingPending] = React.useState(false);

  const versionsQuery = useBrandBrainVersions(scope);
  const versions = React.useMemo(() => versionsQuery.data ?? [], [versionsQuery.data]);

  const approvedVersion = React.useMemo(
    () => versions.find((v) => v.status === 'APPROVED') ?? null,
    [versions]
  );
  const latestDraft = React.useMemo(
    () => versions.find((v) => v.status === 'DRAFT') ?? null,
    [versions]
  );

  // Single-profile mental model: default to active APPROVED version when available, else DRAFT
  const activeVersionId = React.useMemo(() => {
    if (selectedVersionId && versions.some((v) => v.id === selectedVersionId)) {
      return selectedVersionId;
    }
    if (approvedVersion) return approvedVersion.id;
    if (latestDraft) return latestDraft.id;
    return versions[0]?.id ?? null;
  }, [selectedVersionId, versions, approvedVersion, latestDraft]);

  const activeVersionSummary = versions.find((v) => v.id === activeVersionId) ?? null;
  const canComputeDiff = Boolean(baseDiffVersionId || activeVersionSummary?.parentVersionId);

  const detailQuery = useBrandBrainVersionDetail(scope, activeVersionId);
  const historyQuery = useBrandBrainHistory(scope, activeVersionId);
  const diffQuery = useBrandBrainDiff(
    scope,
    activeVersionId,
    baseDiffVersionId || undefined,
    advancedMode && canComputeDiff
  );

  const mutations = useBrandBrainReviewMutations(scope, activeVersionId);

  if (versionsQuery.isLoading) {
    return <LoadingSpinner text={tCommon('loading')} />;
  }

  if (versionsQuery.isError) {
    return (
      <ErrorBoundaryView
        message={versionsQuery.error instanceof ApiError ? versionsQuery.error.message : undefined}
        reset={() => void versionsQuery.refetch()}
      />
    );
  }

  if (versions.length === 0) {
    return (
      <div className="space-y-5">
        <MorningPanel className="border border-[var(--border-subtle)]/70 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-2">
              <Badge variant="pill" showDiamond className="w-fit">
                {brandName}
              </Badge>
              <h1 className="text-xl font-semibold text-[var(--text-primary)]">{t('emptyTitle')}</h1>
              <p className="max-w-xl text-sm text-[var(--text-body)]">{t('emptyDesc')}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="primary"
                onClick={() => setShowManualFormInEmpty((prev) => !prev)}
              >
                <Edit3 className="mr-1.5 h-4 w-4" />
                {t('quickManualSetupCta')}
              </Button>
              <Link href="/onboarding?mode=sources">
                <Button type="button" variant="outline">
                  <Globe className="mr-1.5 h-4 w-4" />
                  {t('goOnboarding')}
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </MorningPanel>

        {showManualFormInEmpty && (
          <ManualBrandSetupForm
            scope={scope}
            brandName={brandName}
            brandIndustry={brandIndustry}
            onCompleted={() => setShowManualFormInEmpty(false)}
          />
        )}
      </div>
    );
  }

  const detail = detailQuery.data;
  const version = detail?.version;
  const isDraft = version?.status === 'DRAFT';
  const isApproved = version?.status === 'APPROVED';
  const isEditableVersion = isDraft || isApproved;
  const hasApprovedVersion = Boolean(approvedVersion);
  const hasPendingScanUpdate = Boolean(
    approvedVersion && latestDraft && latestDraft.versionNo > approvedVersion.versionNo
  );

  const allAttributes = detail?.attributes ?? [];
  const confirmedAttributesCount = allAttributes.filter(
    (a) => a.provenanceStatus === 'USER_CONFIRMED' || a.confirmedAt !== null
  ).length;

  const completeness = computeRequiredCompletion(allAttributes);
  const progressPercent = Math.round((completeness.completed / completeness.total) * 100);

  const filteredAdvancedAttributes = allAttributes.filter((a) => {
    if (domainFilter !== 'ALL' && a.domainType !== domainFilter) return false;
    if (provenanceFilter !== 'ALL' && a.provenanceStatus !== provenanceFilter) return false;
    return true;
  });

  const products = (detail?.products ?? []).filter((p) => {
    if (!advancedMode) {
      return p.lifecycleStatus !== 'REJECTED';
    }
    if (provenanceFilter !== 'ALL' && p.provenanceStatus !== provenanceFilter) return false;
    return true;
  });

  const openEditSlot = (slot: BrandProfileSlot, existingAttr: BrandBrainAttributeView | null) => {
    setIsAddingAttr(false);
    setEditingTarget({
      slot,
      attr: existingAttr,
      domainType: slot.domainType,
      attributeKey: existingAttr?.attributeKey ?? slot.key,
    });
  };

  const openEditCustomAttribute = (attr: BrandBrainAttributeView) => {
    setIsAddingAttr(false);
    const matchedSlot = matchSlotForAttribute(attr);
    setEditingTarget({
      slot: matchedSlot,
      attr,
      domainType: attr.domainType,
      attributeKey: attr.attributeKey,
    });
  };

  const openAddCustomAttribute = (defaultDomain: BrandBrainDomainType) => {
    setEditingTarget(null);
    setIsAddingAttr(true);
    setNewAttrDomain(defaultDomain);
    setNewAttrTitle('');
    setNewAttrText('');
  };

  const handleSaveStructuredAttribute = async (
    valueJson: Record<string, unknown>,
    reason?: string
  ) => {
    if (!editingTarget) return;
    try {
      if (editingTarget.attr && isDraft) {
        await mutations.confirmOrEditAttribute.mutateAsync({
          attributeId: editingTarget.attr.id,
          valueJson,
          reason,
          expectedLockVersion: editingTarget.attr.lockVersion,
        });
      } else {
        await mutations.directEdit.mutateAsync({
          upsertAttribute: {
            domainType: editingTarget.domainType,
            attributeKey: editingTarget.attributeKey,
            valueJson,
          },
          reason,
          publish: isApproved,
        });
        setSelectedVersionId(null);
      }
      setEditingTarget(null);
      notify.success(t('savedTitle'), t('attrSavedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const submitAddCustomAttribute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAttrText.trim()) return;
    const normalizedKey =
      (newAttrTitle.trim() || 'custom_note')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 80) || 'custom_note';
    try {
      await mutations.directEdit.mutateAsync({
        upsertAttribute: {
          domainType: newAttrDomain,
          attributeKey: normalizedKey,
          valueJson: {
            ...(newAttrTitle.trim() ? { label: newAttrTitle.trim() } : {}),
            summary: newAttrText.trim(),
          },
        },
        publish: isApproved,
      });
      setSelectedVersionId(null);
      setIsAddingAttr(false);
      notify.success(t('savedTitle'), t('attrSavedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleRemoveAttribute = async (attr: BrandBrainAttributeView) => {
    try {
      if (isApproved) {
        await mutations.directEdit.mutateAsync({
          rejectAttribute: {
            domainType: attr.domainType,
            attributeKey: attr.attributeKey,
          },
          publish: true,
        });
        setSelectedVersionId(null);
      } else {
        await mutations.rejectAttribute.mutateAsync({
          attributeId: attr.id,
          expectedLockVersion: attr.lockVersion,
        });
      }
      notify.success(t('savedTitle'), t('attrRemovedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const openEditProduct = (prod: BrandProductProfileView) => {
    setIsAddingProduct(false);
    setEditingProduct(prod);
    setProductDraft({
      name: prod.name ?? '',
      sku: prod.sku ?? '',
      category: prod.category ?? '',
      priceText: prod.priceText ?? '',
      currency: prod.currency ?? 'VND',
      description: prod.description ?? '',
      productUrl: prod.productUrl ?? '',
    });
  };

  const openAddProduct = () => {
    setEditingProduct(null);
    setIsAddingProduct(true);
    setProductDraft({
      name: '',
      sku: '',
      category: '',
      priceText: '',
      currency: 'VND',
      description: '',
      productUrl: '',
    });
  };

  const submitProductModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productDraft.name.trim()) return;
    try {
      if (isAddingProduct || isApproved) {
        await mutations.directEdit.mutateAsync({
          upsertProduct: {
            ...(editingProduct ? { productKey: editingProduct.productKey } : {}),
            name: productDraft.name.trim(),
            sku: productDraft.sku.trim() || undefined,
            category: productDraft.category.trim() || undefined,
            priceText: productDraft.priceText.trim() || undefined,
            currency: productDraft.currency.trim() || 'VND',
            description: productDraft.description.trim() || undefined,
            productUrl: productDraft.productUrl.trim() || undefined,
          },
          publish: isApproved,
        });
        setSelectedVersionId(null);
      } else if (editingProduct) {
        await mutations.confirmOrEditProduct.mutateAsync({
          productId: editingProduct.id,
          name: productDraft.name.trim() || undefined,
          sku: productDraft.sku.trim() || undefined,
          category: productDraft.category.trim() || undefined,
          priceText: productDraft.priceText.trim() || undefined,
          currency: productDraft.currency.trim() || undefined,
          description: productDraft.description.trim() || undefined,
          productUrl: productDraft.productUrl.trim() || undefined,
          expectedLockVersion: editingProduct.lockVersion,
        });
      }
      setEditingProduct(null);
      setIsAddingProduct(false);
      notify.success(t('savedTitle'), t('productSavedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleRemoveProduct = async (prod: BrandProductProfileView) => {
    try {
      if (isApproved) {
        await mutations.directEdit.mutateAsync({
          rejectProduct: { productKey: prod.productKey },
          publish: true,
        });
        setSelectedVersionId(null);
      } else {
        await mutations.rejectProduct.mutateAsync({
          productId: prod.id,
          expectedLockVersion: prod.lockVersion,
        });
      }
      notify.success(t('savedTitle'), t('productRemovedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleConfirmAll = async () => {
    try {
      await mutations.confirmAllSourceVerified.mutateAsync();
      notify.success(t('savedTitle'), t('confirmAllMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleApprove = async () => {
    if (!version) return;
    try {
      await mutations.approveVersion.mutateAsync(version.lockVersion);
      setSelectedVersionId(null);
      notify.success(t('approvedTitle'), t('approvedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleApplyPendingDraft = async () => {
    if (!latestDraft) return;
    setApplyingPending(true);
    try {
      await brandBrainService.approveVersion(scope, latestDraft.id, latestDraft.lockVersion);
      setSelectedVersionId(null);
      await versionsQuery.refetch();
      notify.success(t('approvedTitle'), t('approvedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    } finally {
      setApplyingPending(false);
    }
  };

  const handleCreateDraft = async () => {
    try {
      const created = await mutations.createDraft.mutateAsync(version?.id);
      setSelectedVersionId(created.version.id);
      notify.success(t('savedTitle'), t('draftCreatedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const handleRescan = async (e: React.FormEvent) => {
    e.preventDefault();
    const urls = rescanUrls
      .split('\n')
      .map((u) => u.trim())
      .filter(Boolean);
    try {
      await mutations.triggerRescan.mutateAsync(urls);
      setUpdateSourcesOpen(false);
      setRescanUrls('');
      notify.success(t('rescanQueuedTitle'), t('rescanQueuedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const renderGuidedSlotCard = (slot: BrandProfileSlot) => {
    const attr = findAttributeForSlot(allAttributes, slot);
    const filled = isSlotFilled(attr, slot);
    const hasProposal = attr?.proposalStatus === 'PENDING';
    const swatches =
      slot.domainType === 'VISUAL_DNA' && attr ? extractColorSwatches(attr.valueJson) : [];
    const customLabel =
      attr && typeof attr.valueJson?.label === 'string' && attr.valueJson.label.trim()
        ? attr.valueJson.label.trim()
        : null;

    return (
      <Card
        key={slot.key}
        className={!filled && slot.required ? 'border-amber-400/60 bg-[var(--bg-surface)]' : ''}
      >
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="outline" className="text-[11px]">
                {tDom(slot.domainType)}
              </Badge>
              <Badge variant={slot.required ? 'apricot' : 'outline'} className="text-[10px]">
                {slot.required ? t('requiredBadge') : t('recommendedBadge')}
              </Badge>
              {filled ? (
                <Badge variant="mint" className="text-[10px]">
                  {t('filledBadge')}
                </Badge>
              ) : (
                <Badge variant="outline" className="text-[10px] text-amber-700 dark:text-amber-300">
                  {t('needsInputBadge')}
                </Badge>
              )}
              {attr && attr.provenanceStatus === 'SOURCE_VERIFIED' && (
                <ProvenanceBadge status={attr.provenanceStatus} />
              )}
            </div>
          </div>
          <CardTitle className="pt-1 text-base font-semibold">
            {customLabel ?? humanizeAttributeKey(attr?.attributeKey ?? slot.key, locale)}
          </CardTitle>
          <CardDescription className="text-xs leading-relaxed">
            {tSlots(`${slot.key}.guide`)}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-3">
          {!filled ? (
            <div className="flex flex-col justify-between gap-3 rounded-[12px] border border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 sm:flex-row sm:items-center">
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                {tSlots(`${slot.key}.example`)}
              </p>
              {isEditableVersion && (
                <Button
                  type="button"
                  size="sm"
                  variant="primary"
                  className="shrink-0"
                  onClick={() => openEditSlot(slot, attr)}
                >
                  {t('fillNowBtn')}
                </Button>
              )}
            </div>
          ) : (
            attr && (
              <div className="max-h-44 overflow-auto rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-2">
                {swatches.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pb-1">
                    {swatches.map((hex) => (
                      <span
                        key={hex}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-mono"
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: hex }}
                        />
                        {hex}
                      </span>
                    ))}
                  </div>
                )}
                <ReadableJson data={attr.valueJson} />
              </div>
            )
          )}

          {attr && hasProposal && (
            <div className="space-y-2 rounded-[12px] border border-[var(--brand-accent)]/35 bg-[var(--brand-accent-soft)]/50 p-3">
              <p className="text-xs font-semibold text-[var(--brand-accent-ink)]">
                {t('rescanProposalLabel')}
              </p>
              <div className="max-h-28 overflow-auto">
                <ReadableJson data={attr.proposedValueJson} />
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="primary"
                  onClick={() =>
                    mutations.resolveAttributeProposal.mutate({
                      attributeId: attr.id,
                      decision: 'ACCEPT',
                      expectedLockVersion: attr.lockVersion,
                    })
                  }
                >
                  {t('acceptProposal')}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="soft"
                  onClick={() =>
                    mutations.resolveAttributeProposal.mutate({
                      attributeId: attr.id,
                      decision: 'DISMISS',
                      expectedLockVersion: attr.lockVersion,
                    })
                  }
                >
                  {t('dismissProposal')}
                </Button>
              </div>
            </div>
          )}

          {isEditableVersion && filled && attr && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {isDraft && attr.provenanceStatus !== 'USER_CONFIRMED' && (
                <Button
                  type="button"
                  size="sm"
                  variant="soft"
                  onClick={() =>
                    mutations.confirmOrEditAttribute.mutate({
                      attributeId: attr.id,
                      expectedLockVersion: attr.lockVersion,
                    })
                  }
                >
                  <Check className="mr-1 h-3.5 w-3.5" />
                  {t('confirmBtn')}
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => openEditSlot(slot, attr)}
              >
                <Edit3 className="mr-1 h-3.5 w-3.5" />
                {t('editBtn')}
              </Button>
              {!slot.required && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => void handleRemoveAttribute(attr)}
                  className="text-rose-600 dark:text-rose-400"
                >
                  <XCircle className="mr-1 h-3.5 w-3.5" />
                  {t('rejectBtn')}
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  const renderRawAttributeCard = (attr: BrandBrainAttributeView) => {
    const isRejected = attr.lifecycleStatus === 'REJECTED';
    const hasProposal = attr.proposalStatus === 'PENDING';
    const swatches = attr.domainType === 'VISUAL_DNA' ? extractColorSwatches(attr.valueJson) : [];
    const customLabel =
      typeof attr.valueJson?.label === 'string' && attr.valueJson.label.trim()
        ? attr.valueJson.label.trim()
        : null;

    return (
      <Card key={attr.id} className={isRejected ? 'opacity-60' : ''}>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="outline" className="text-[11px]">
                {tDom(attr.domainType)}
              </Badge>
              <ProvenanceBadge status={attr.provenanceStatus} />
              {isRejected && <Badge variant="danger">{t('rejectBtn')}</Badge>}
            </div>
            {advancedMode && (
              <span className="text-[11px] font-medium text-[var(--text-muted)]">
                {Math.round(attr.confidence * 100)}%
              </span>
            )}
          </div>
          <CardTitle className="pt-1 text-base font-semibold">
            {customLabel ?? humanizeAttributeKey(attr.attributeKey, locale)}
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-3">
          <div className="max-h-44 overflow-auto rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-2">
            {swatches.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pb-1">
                {swatches.map((hex) => (
                  <span
                    key={hex}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-mono"
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: hex }}
                    />
                    {hex}
                  </span>
                ))}
              </div>
            )}
            <ReadableJson data={attr.valueJson} hideInternalKeys={!advancedMode} />
          </div>

          {advancedMode && attr.reasoning && (
            <p className="text-xs leading-relaxed text-[var(--text-muted)]">{attr.reasoning}</p>
          )}

          {hasProposal && (
            <div className="space-y-2 rounded-[12px] border border-[var(--brand-accent)]/35 bg-[var(--brand-accent-soft)]/50 p-3">
              <p className="text-xs font-semibold text-[var(--brand-accent-ink)]">
                {t('rescanProposalLabel')}
              </p>
              <div className="max-h-28 overflow-auto">
                <ReadableJson data={attr.proposedValueJson} />
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="primary"
                  onClick={() =>
                    mutations.resolveAttributeProposal.mutate({
                      attributeId: attr.id,
                      decision: 'ACCEPT',
                      expectedLockVersion: attr.lockVersion,
                    })
                  }
                >
                  {t('acceptProposal')}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="soft"
                  onClick={() =>
                    mutations.resolveAttributeProposal.mutate({
                      attributeId: attr.id,
                      decision: 'DISMISS',
                      expectedLockVersion: attr.lockVersion,
                    })
                  }
                >
                  {t('dismissProposal')}
                </Button>
              </div>
            </div>
          )}

          {isEditableVersion && !isRejected && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {isDraft && attr.provenanceStatus !== 'USER_CONFIRMED' && (
                <Button
                  type="button"
                  size="sm"
                  variant="soft"
                  onClick={() =>
                    mutations.confirmOrEditAttribute.mutate({
                      attributeId: attr.id,
                      expectedLockVersion: attr.lockVersion,
                    })
                  }
                >
                  <Check className="mr-1 h-3.5 w-3.5" />
                  {t('confirmBtn')}
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => openEditCustomAttribute(attr)}
              >
                <Edit3 className="mr-1 h-3.5 w-3.5" />
                {t('editBtn')}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => void handleRemoveAttribute(attr)}
                className="text-rose-600 dark:text-rose-400"
              >
                <XCircle className="mr-1 h-3.5 w-3.5" />
                {t('rejectBtn')}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  const renderSectionTabContent = (
    sectionId: BrandProfileSectionId,
    domainSet: Set<string>,
    defaultAddDomain: BrandBrainDomainType
  ) => {
    const slotsInSection = BRAND_PROFILE_SLOTS.filter((s) => s.section === sectionId);
    const customExtras = allAttributes.filter(
      (a) =>
        a.lifecycleStatus !== 'REJECTED' &&
        domainSet.has(a.domainType) &&
        !matchSlotForAttribute(a)
    );

    return (
      <div className="space-y-4">
        <div className="flex justify-end">
          {isEditableVersion && (
            <Button
              type="button"
              size="sm"
              variant="soft"
              onClick={() => openAddCustomAttribute(defaultAddDomain)}
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              {t('addAttributeBtn')}
            </Button>
          )}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {slotsInSection.map(renderGuidedSlotCard)}
          {customExtras.map(renderRawAttributeCard)}
        </div>
      </div>
    );
  };

  const renderProductsSection = () => (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[var(--text-muted)]">{t('productsSectionHint')}</p>
        {isEditableVersion && (
          <Button type="button" variant="primary" size="sm" onClick={openAddProduct}>
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            {t('addProductBtn')}
          </Button>
        )}
      </div>

      {products.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-8 text-center">
            <p className="text-sm text-[var(--text-muted)]">{t('noProducts')}</p>
            {isEditableVersion && (
              <Button type="button" variant="soft" size="sm" onClick={openAddProduct}>
                <Plus className="mr-1.5 h-3.5 w-3.5" />
                {t('addProductBtn')}
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {products.map((prod) => {
            const isRejected = prod.lifecycleStatus === 'REJECTED';
            return (
              <Card key={prod.id} className={isRejected ? 'opacity-60' : ''}>
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <ProvenanceBadge status={prod.provenanceStatus} />
                      {prod.sku && (
                        <Badge variant="outline" className="text-[10px]">
                          SKU: {prod.sku}
                        </Badge>
                      )}
                    </div>
                    {prod.priceText && (
                      <span className="text-sm font-semibold text-[var(--brand-accent-ink)]">
                        {prod.priceText} {prod.currency ?? ''}
                      </span>
                    )}
                  </div>
                  <CardTitle className="pt-1 text-base">{prod.name}</CardTitle>
                  {prod.category && <CardDescription>{prod.category}</CardDescription>}
                </CardHeader>

                <CardContent className="space-y-3">
                  {prod.description && (
                    <p className="text-xs leading-relaxed text-[var(--text-body)]">
                      {prod.description}
                    </p>
                  )}
                  {prod.benefits.length > 0 && (
                    <ul className="list-disc space-y-1 pl-4 text-xs text-[var(--text-primary)]">
                      {prod.benefits.slice(0, 4).map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  )}

                  {isEditableVersion && !isRejected && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {isDraft && prod.provenanceStatus !== 'USER_CONFIRMED' && (
                        <Button
                          type="button"
                          size="sm"
                          variant="soft"
                          onClick={() =>
                            mutations.confirmOrEditProduct.mutate({
                              productId: prod.id,
                              expectedLockVersion: prod.lockVersion,
                            })
                          }
                        >
                          <Check className="mr-1 h-3.5 w-3.5" />
                          {t('confirmBtn')}
                        </Button>
                      )}
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => openEditProduct(prod)}
                      >
                        <Edit3 className="mr-1 h-3.5 w-3.5" />
                        {t('editBtn')}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => void handleRemoveProduct(prod)}
                        className="text-rose-600 dark:text-rose-400"
                      >
                        <XCircle className="mr-1 h-3.5 w-3.5" />
                        {t('rejectBtn')}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );

  const editDialogTitle = editingTarget
    ? humanizeAttributeKey(editingTarget.attributeKey, locale)
    : t('addAttributeTitle');

  return (
    <div className="space-y-6">
      {/* Clean Header Bar */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {t('title', { brand: brandName })}
            </h1>
            {version && (
              <Badge variant={isApproved ? 'mint' : 'apricot'}>
                {advancedMode
                  ? `${t('versionLabel', { version: version.versionNo })} · ${humanizeBrandVersionStatus(version.status, locale)}`
                  : isApproved
                    ? t('statusActiveBadge')
                    : t('statusPendingApplyBadge')}
              </Badge>
            )}
            {advancedMode &&
              version?.overallConfidence !== null &&
              version?.overallConfidence !== undefined && (
                <Badge variant="outline" className="text-[11px]">
                  {t('confidenceLabel', { percent: Math.round(version.overallConfidence * 100) })}
                </Badge>
              )}
          </div>
          <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {advancedMode && versions.length > 1 && (
            <select
              aria-label={t('selectVersion')}
              value={activeVersionId ?? ''}
              onChange={(e) => setSelectedVersionId(e.target.value)}
              className="h-[38px] rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)]"
            >
              {versions.map((v) => (
                <option key={v.id} value={v.id}>
                  {t('versionLabel', { version: v.versionNo })} (
                  {humanizeBrandVersionStatus(v.status, locale)})
                </option>
              ))}
            </select>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setUpdateSourcesOpen(true)}
          >
            <FilePlus2 className="mr-1.5 h-3.5 w-3.5" />
            {t('updateSourcesBtn')}
          </Button>

          {advancedMode && !isDraft && (
            <Button
              type="button"
              variant="soft"
              size="sm"
              onClick={() => void handleCreateDraft()}
              disabled={mutations.createDraft.isPending}
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              {t('newDraftBtn')}
            </Button>
          )}

          {isDraft && (
            <>
              {advancedMode && (
                <Button
                  type="button"
                  variant="soft"
                  size="sm"
                  onClick={() => void handleConfirmAll()}
                  disabled={mutations.confirmAllSourceVerified.isPending}
                >
                  <CheckCheck className="mr-1.5 h-3.5 w-3.5" />
                  {t('confirmAllBtn')}
                </Button>
              )}
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => void handleApprove()}
                disabled={mutations.approveVersion.isPending}
              >
                {mutations.approveVersion.isPending && (
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                )}
                {t('approveBtn')}
              </Button>
            </>
          )}

          {hasApprovedVersion && (
            <Link href="/brand-brain/first-creative">
              <Button type="button" variant="accent" size="sm">
                <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                {t('firstCreativeBtn')}
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Pending AI Scan Proposal Banner */}
      {hasPendingScanUpdate && !isDraft && latestDraft && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[var(--brand-accent)]/35 bg-[var(--brand-accent-soft)]/60 px-4 py-3 text-xs">
          <div className="flex items-center gap-2 text-[var(--brand-accent-ink)]">
            <Sparkles className="h-4 w-4 shrink-0" />
            <span className="font-semibold">{t('pendingScanBanner')}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setSelectedVersionId(latestDraft.id)}
            >
              {t('previewPendingBtn')}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="primary"
              disabled={applyingPending}
              onClick={() => void handleApplyPendingDraft()}
            >
              {applyingPending ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
              )}
              {t('applyPendingBtn')}
            </Button>
          </div>
        </div>
      )}

      {/* Required Profile Completeness Checklist Card */}
      {!detailQuery.isLoading && !advancedMode && (
        <div className="rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {completeness.completed === completeness.total ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              ) : (
                <AlertCircle className="h-4 w-4 text-amber-600" />
              )}
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                {t('completenessTitle', {
                  completed: completeness.completed,
                  total: completeness.total,
                })}
              </span>
            </div>

            {isEditableVersion && completeness.missingSlots.length > 0 && (
              <Button
                type="button"
                size="sm"
                variant="soft"
                onClick={() => {
                  const firstMissing = completeness.missingSlots[0];
                  openEditSlot(firstMissing, findAttributeForSlot(allAttributes, firstMissing));
                }}
              >
                <Edit3 className="mr-1.5 h-3.5 w-3.5" />
                {t('fillNextMissingBtn')}
              </Button>
            )}
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
            <div
              className="h-full rounded-full bg-[var(--brand-accent)] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <p className="text-[11px] text-[var(--text-muted)]">
            {completeness.completed === completeness.total
              ? t('completenessDoneHint')
              : t('completenessMissingHint')}
          </p>
        </div>
      )}

      {isDraft && advancedMode && allAttributes.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-sage)]/60 px-4 py-2.5 text-xs">
          <span className="font-semibold text-[var(--text-primary)]">
            {t('reviewProgress', {
              confirmed: confirmedAttributesCount,
              total: allAttributes.length,
            })}
          </span>
        </div>
      )}

      {detailQuery.isLoading ? (
        <LoadingSpinner text={tCommon('loading')} />
      ) : !advancedMode ? (
        /* Simplified 4-Section Single-Profile Guided View for SME Users */
        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">{t('smeTabs.overview')}</TabsTrigger>
            <TabsTrigger value="products">
              {t('smeTabs.products')} ({products.length})
            </TabsTrigger>
            <TabsTrigger value="visual">{t('smeTabs.visual')}</TabsTrigger>
            <TabsTrigger value="rules">{t('smeTabs.rules')}</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            {renderSectionTabContent('overview', SME_OVERVIEW_DOMAINS, 'IDENTITY')}
          </TabsContent>

          <TabsContent value="products">{renderProductsSection()}</TabsContent>

          <TabsContent value="visual">
            {renderSectionTabContent('visual', SME_VISUAL_DOMAINS, 'VISUAL_DNA')}
          </TabsContent>

          <TabsContent value="rules">
            {renderSectionTabContent('rules', SME_RULES_DOMAINS, 'BRAND_RULES')}
          </TabsContent>
        </Tabs>
      ) : (
        /* Advanced Mode View (8 Domains + Diff + History + Provenance Filter) */
        <Tabs defaultValue="domains">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <TabsList>
              <TabsTrigger value="domains">
                {t('tabs.domains')} ({detail?.attributes.length ?? 0})
              </TabsTrigger>
              <TabsTrigger value="products">
                {t('tabs.products')} ({detail?.products.length ?? 0})
              </TabsTrigger>
              <TabsTrigger value="diff">{t('tabs.diff')}</TabsTrigger>
              <TabsTrigger value="history">{t('tabs.history')}</TabsTrigger>
            </TabsList>

            <select
              aria-label={t('filterProvenance')}
              value={provenanceFilter}
              onChange={(e) => setProvenanceFilter(e.target.value)}
              className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)]"
            >
              <option value="ALL">{t('allProvenance')}</option>
              <option value="SOURCE_VERIFIED">{tProv('SOURCE_VERIFIED')}</option>
              <option value="AI_INFERRED">{tProv('AI_INFERRED')}</option>
              <option value="USER_CONFIRMED">{tProv('USER_CONFIRMED')}</option>
            </select>
          </div>

          <TabsContent value="domains" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setDomainFilter('ALL')}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    domainFilter === 'ALL'
                      ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-body)]'
                  }`}
                >
                  {t('allDomains')}
                </button>
                {BRAND_BRAIN_DOMAINS.map((dom) => (
                  <button
                    key={dom}
                    type="button"
                    onClick={() => setDomainFilter(dom)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      domainFilter === dom
                        ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                        : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-body)]'
                    }`}
                  >
                    {tDom(dom)}
                  </button>
                ))}
              </div>
              {isEditableVersion && (
                <Button
                  type="button"
                  size="sm"
                  variant="soft"
                  onClick={() => openAddCustomAttribute('BRAND_RULES')}
                >
                  <Plus className="mr-1.5 h-3.5 w-3.5" />
                  {t('addAttributeBtn')}
                </Button>
              )}
            </div>

            {filteredAdvancedAttributes.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-sm text-[var(--text-muted)]">
                  {t('noAttributes')}
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredAdvancedAttributes.map(renderRawAttributeCard)}
              </div>
            )}
          </TabsContent>

          <TabsContent value="products">{renderProductsSection()}</TabsContent>

          <TabsContent value="diff" className="space-y-4">
            <Card>
              <CardHeader className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <CardTitle className="text-base">{t('diffTitle')}</CardTitle>
                  <CardDescription>{t('diffSubtitle')}</CardDescription>
                </div>
                <select
                  aria-label={t('baseVersion')}
                  value={baseDiffVersionId}
                  onChange={(e) => setBaseDiffVersionId(e.target.value)}
                  className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs"
                >
                  <option value="">{t('parentVersionOption')}</option>
                  {versions
                    .filter((v) => v.id !== activeVersionId)
                    .map((v) => (
                      <option key={v.id} value={v.id}>
                        {t('versionLabel', { version: v.versionNo })} (
                        {humanizeBrandVersionStatus(v.status, locale)})
                      </option>
                    ))}
                </select>
              </CardHeader>

              <CardContent className="space-y-4">
                {diffQuery.isLoading ? (
                  <LoadingSpinner size="sm" />
                ) : diffQuery.data ? (
                  <>
                    <div className="flex flex-wrap gap-2 text-xs">
                      <Badge variant="mint">+{diffQuery.data.addedCount}</Badge>
                      <Badge variant="apricot">~{diffQuery.data.modifiedCount}</Badge>
                      <Badge variant="danger">-{diffQuery.data.removedCount}</Badge>
                    </div>
                    <div className="space-y-2">
                      {diffQuery.data.entries.map((entry, idx) => (
                        <div
                          key={`${entry.entityId}-${idx}`}
                          className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[var(--text-primary)]">
                              {humanizeAttributeKey(entry.itemKey, locale)}
                            </span>
                            <Badge variant="outline" className="text-[10px]">
                              {entry.changeType}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-[var(--text-muted)]">{t('noDiff')}</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-3">
            {historyQuery.isLoading ? (
              <LoadingSpinner size="sm" />
            ) : (historyQuery.data ?? []).length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-sm text-[var(--text-muted)]">
                  {t('noHistory')}
                </CardContent>
              </Card>
            ) : (
              (historyQuery.data ?? []).map((ev) => (
                <Card key={ev.id}>
                  <CardContent className="flex flex-wrap items-center justify-between gap-2 py-4 text-xs">
                    <div className="space-y-0.5">
                      <p className="font-semibold text-[var(--text-primary)]">
                        {humanizeAttributeKey(ev.eventType, locale)}
                      </p>
                      {ev.reason && <p className="text-[var(--text-body)]">{ev.reason}</p>}
                    </div>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {new Date(ev.createdAt).toLocaleString()}
                    </span>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      )}

      {/* Structured Slot Edit Dialog */}
      <Dialog
        open={Boolean(editingTarget)}
        onOpenChange={(o) => {
          if (!o) setEditingTarget(null);
        }}
      >
        <DialogHeader>
          <DialogTitle>{editDialogTitle}</DialogTitle>
          <DialogDescription>{t('editAttrDesc')}</DialogDescription>
        </DialogHeader>
        {editingTarget && (
          <StructuredAttributeEditor
            key={`${editingTarget.domainType}:${editingTarget.attributeKey}:${editingTarget.attr?.id ?? 'new'}`}
            attributeKey={editingTarget.attributeKey}
            domainType={editingTarget.domainType}
            brandName={brandName}
            initialValueJson={editingTarget.attr?.valueJson ?? null}
            slot={editingTarget.slot}
            advancedMode={advancedMode}
            saving={mutations.directEdit.isPending || mutations.confirmOrEditAttribute.isPending}
            onCancel={() => setEditingTarget(null)}
            onSave={handleSaveStructuredAttribute}
          />
        )}
      </Dialog>

      {/* Add Custom Note Dialog */}
      <Dialog
        open={isAddingAttr}
        onOpenChange={(o) => {
          if (!o) setIsAddingAttr(false);
        }}
      >
        <DialogHeader>
          <DialogTitle>{t('addAttributeTitle')}</DialogTitle>
          <DialogDescription>{t('editAttrDesc')}</DialogDescription>
        </DialogHeader>
        <form onSubmit={(e) => void submitAddCustomAttribute(e)} className="mt-4 space-y-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <select
              aria-label={t('attrDomainLabel')}
              value={newAttrDomain}
              onChange={(e) => setNewAttrDomain(e.target.value as BrandBrainDomainType)}
              className="h-10 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)]"
            >
              {BRAND_BRAIN_DOMAINS.filter((d) => d !== 'PRODUCT_PROFILES').map((dom) => (
                <option key={dom} value={dom}>
                  {tDom(dom)}
                </option>
              ))}
            </select>
            <Input
              type="text"
              value={newAttrTitle}
              onChange={(e) => setNewAttrTitle(e.target.value)}
              placeholder={t('attrTitlePlaceholder')}
              aria-label={t('attrTitlePlaceholder')}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[var(--text-primary)]">
              {t('editValueLabel')}
            </label>
            <textarea
              rows={4}
              required
              value={newAttrText}
              onChange={(e) => setNewAttrText(e.target.value)}
              aria-label={t('editValueLabel')}
              className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="soft" size="sm" onClick={() => setIsAddingAttr(false)}>
              {tCommon('cancel')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={!newAttrText.trim() || mutations.directEdit.isPending}
            >
              {t('saveBtn')}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Edit / Add Product Dialog */}
      <Dialog
        open={Boolean(editingProduct) || isAddingProduct}
        onOpenChange={(o) => {
          if (!o) {
            setEditingProduct(null);
            setIsAddingProduct(false);
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>{isAddingProduct ? t('addProductTitle') : editingProduct?.name}</DialogTitle>
          <DialogDescription>{t('editProductDesc')}</DialogDescription>
        </DialogHeader>
        <form onSubmit={(e) => void submitProductModal(e)} className="mt-4 space-y-3">
          <Input
            type="text"
            required
            value={productDraft.name}
            onChange={(e) => setProductDraft((p) => ({ ...p, name: e.target.value }))}
            placeholder={t('productNamePlaceholder')}
            aria-label={t('productNamePlaceholder')}
          />
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="text"
              value={productDraft.priceText}
              onChange={(e) => setProductDraft((p) => ({ ...p, priceText: e.target.value }))}
              placeholder={t('productPricePlaceholder')}
              aria-label={t('productPricePlaceholder')}
            />
            <Input
              type="text"
              value={productDraft.sku}
              onChange={(e) => setProductDraft((p) => ({ ...p, sku: e.target.value }))}
              placeholder={t('productSkuPlaceholder')}
              aria-label={t('productSkuPlaceholder')}
            />
          </div>
          <textarea
            rows={3}
            value={productDraft.description}
            onChange={(e) => setProductDraft((p) => ({ ...p, description: e.target.value }))}
            placeholder={t('productDescPlaceholder')}
            aria-label={t('productDescPlaceholder')}
            className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
          />
          <DialogFooter>
            <Button
              type="button"
              variant="soft"
              size="sm"
              onClick={() => {
                setEditingProduct(null);
                setIsAddingProduct(false);
              }}
            >
              {tCommon('cancel')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={
                !productDraft.name.trim() ||
                mutations.directEdit.isPending ||
                mutations.confirmOrEditProduct.isPending
              }
            >
              {t('saveBtn')}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Consolidated Update from Website / Documents Dialog */}
      <Dialog open={updateSourcesOpen} onOpenChange={setUpdateSourcesOpen}>
        <DialogHeader>
          <DialogTitle>{t('rescanTitle')}</DialogTitle>
          <DialogDescription>{t('rescanDesc')}</DialogDescription>
        </DialogHeader>
        <form onSubmit={(e) => void handleRescan(e)} className="mt-4 space-y-3">
          <textarea
            rows={3}
            value={rescanUrls}
            onChange={(e) => setRescanUrls(e.target.value)}
            placeholder="https://thuonghieu.vn/san-pham-moi"
            className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
          />
          <SampleDocsHelper brandName={brandName} />
          <div className="flex items-center justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 text-xs">
            <span className="text-[var(--text-body)]">{t('uploadDocsOption')}</span>
            <Link href="/onboarding?mode=sources">
              <Button type="button" variant="outline" size="sm">
                {t('openUploadPageBtn')}
              </Button>
            </Link>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="soft"
              size="sm"
              onClick={() => setUpdateSourcesOpen(false)}
            >
              {tCommon('cancel')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={mutations.triggerRescan.isPending}
            >
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              {t('rescanBtn')}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  );
}

export function BrandBrainEditorView() {
  const { activeOrgId, activeWorkspaceId, activeBrandId, activeBrand } = useTenantContext();

  return (
    <BrandSelectionGuard orgId={activeOrgId} workspaceId={activeWorkspaceId} brandId={activeBrandId}>
      {(scope) => (
        <BrandBrainEditorWorkspace
          key={scope.brandId}
          scope={scope}
          brandName={activeBrand?.name ?? ''}
          brandIndustry={activeBrand?.industry ?? null}
        />
      )}
    </BrandSelectionGuard>
  );
}
