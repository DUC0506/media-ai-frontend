'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  CheckCheck,
  Edit3,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { ErrorBoundaryView } from '@/components/shared/error-boundary-view';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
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
import { notify } from '@/stores/notification.store';
import {
  useBrandBrainDiff,
  useBrandBrainHistory,
  useBrandBrainReviewMutations,
  useBrandBrainVersionDetail,
  useBrandBrainVersions,
} from '../hooks/use-brand-brain';
import {
  BRAND_BRAIN_DOMAINS,
  type BrandBrainAttributeView,
  type BrandProductProfileView,
  type BrandScope,
} from '../types/brand-brain.types';
import { BrandSelectionGuard, ProvenanceBadge } from './provenance-badge';

function formatValueJson(val: Record<string, unknown> | null): string {
  if (!val) return '';
  if (typeof val.summary === 'string') return val.summary;
  if (typeof val.value === 'string') return val.value;
  return JSON.stringify(val, null, 2);
}

function BrandBrainEditorWorkspace({
  scope,
  brandName,
}: {
  scope: BrandScope;
  brandName: string;
}) {
  const t = useTranslations('brandBrain.editor');
  const tDom = useTranslations('brandBrain.domains');
  const tCommon = useTranslations('common');

  const [selectedVersionId, setSelectedVersionId] = React.useState<string | null>(null);
  const [domainFilter, setDomainFilter] = React.useState<string>('ALL');
  const [provenanceFilter, setProvenanceFilter] = React.useState<string>('ALL');
  const [baseDiffVersionId, setBaseDiffVersionId] = React.useState<string>('');

  const [editingAttr, setEditingAttr] = React.useState<BrandBrainAttributeView | null>(null);
  const [attrJsonText, setAttrJsonText] = React.useState('');
  const [attrReason, setAttrReason] = React.useState('');

  const [editingProduct, setEditingProduct] = React.useState<BrandProductProfileView | null>(null);
  const [productDraft, setProductDraft] = React.useState({
    name: '',
    sku: '',
    category: '',
    priceText: '',
    currency: 'VND',
    description: '',
    productUrl: '',
  });

  const [rescanOpen, setRescanOpen] = React.useState(false);
  const [rescanUrls, setRescanUrls] = React.useState('');

  const versionsQuery = useBrandBrainVersions(scope);
  const versions = React.useMemo(() => versionsQuery.data ?? [], [versionsQuery.data]);
  const activeVersionId = selectedVersionId ?? versions[0]?.id ?? null;

  const detailQuery = useBrandBrainVersionDetail(scope, activeVersionId);
  const historyQuery = useBrandBrainHistory(scope, activeVersionId);
  const diffQuery = useBrandBrainDiff(
    scope,
    activeVersionId,
    baseDiffVersionId || undefined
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
      <MorningPanel className="border border-[var(--border-subtle)]/70 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <Badge variant="pill" showDiamond className="w-fit">
              {brandName}
            </Badge>
            <h1 className="text-xl font-semibold text-[var(--text-primary)]">{t('emptyTitle')}</h1>
            <p className="max-w-xl text-sm text-[var(--text-body)]">{t('emptyDesc')}</p>
          </div>
          <Link href="/onboarding">
            <Button type="button" variant="primary">
              {t('goOnboarding')}
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </MorningPanel>
    );
  }

  const detail = detailQuery.data;
  const version = detail?.version;
  const isDraft = version?.status === 'DRAFT';
  const hasApprovedVersion = versions.some((v) => v.status === 'APPROVED');

  const attributes = (detail?.attributes ?? []).filter((a) => {
    if (domainFilter !== 'ALL' && a.domainType !== domainFilter) return false;
    if (provenanceFilter !== 'ALL' && a.provenanceStatus !== provenanceFilter) return false;
    return true;
  });

  const products = (detail?.products ?? []).filter((p) => {
    if (provenanceFilter !== 'ALL' && p.provenanceStatus !== provenanceFilter) return false;
    return true;
  });

  const openEditAttribute = (attr: BrandBrainAttributeView) => {
    setEditingAttr(attr);
    setAttrJsonText(JSON.stringify(attr.valueJson ?? {}, null, 2));
    setAttrReason('');
  };

  const submitAttributeEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAttr) return;
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(attrJsonText) as Record<string, unknown>;
    } catch {
      notify.error(t('errorTitle'), t('invalidJson'));
      return;
    }
    try {
      await mutations.confirmOrEditAttribute.mutateAsync({
        attributeId: editingAttr.id,
        valueJson: parsed,
        reason: attrReason.trim() || undefined,
        expectedLockVersion: editingAttr.lockVersion,
      });
      setEditingAttr(null);
      notify.success(t('savedTitle'), t('attrSavedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  const openEditProduct = (prod: BrandProductProfileView) => {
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

  const submitProductEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    try {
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
      setEditingProduct(null);
      notify.success(t('savedTitle'), t('productSavedMsg'));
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
      notify.success(t('approvedTitle'), t('approvedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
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
      setRescanOpen(false);
      setRescanUrls('');
      notify.success(t('rescanQueuedTitle'), t('rescanQueuedMsg'));
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {t('title', { brand: brandName })}
            </h1>
            {version && (
              <Badge variant={version.status === 'APPROVED' ? 'mint' : 'apricot'}>
                v{version.versionNo} · {version.status}
              </Badge>
            )}
            {version?.overallConfidence !== null && version?.overallConfidence !== undefined && (
              <Badge variant="outline" className="font-mono text-[11px]">
                {Math.round(version.overallConfidence * 100)}% conf
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label={t('selectVersion')}
            value={activeVersionId ?? ''}
            onChange={(e) => setSelectedVersionId(e.target.value)}
            className="h-[38px] rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)]"
          >
            {versions.map((v) => (
              <option key={v.id} value={v.id}>
                v{v.versionNo} ({v.status})
              </option>
            ))}
          </select>

          <Button type="button" variant="soft" size="sm" onClick={() => setRescanOpen(true)}>
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            {t('rescanBtn')}
          </Button>

          {!isDraft && (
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

      {detailQuery.isLoading ? (
        <LoadingSpinner text={tCommon('loading')} />
      ) : (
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
              <option value="SOURCE_VERIFIED">SOURCE_VERIFIED</option>
              <option value="AI_INFERRED">AI_INFERRED</option>
              <option value="USER_CONFIRMED">USER_CONFIRMED</option>
            </select>
          </div>

          {/* 8 Domains Tab */}
          <TabsContent value="domains" className="space-y-4">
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

            {attributes.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-sm text-[var(--text-muted)]">
                  {t('noAttributes')}
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {attributes.map((attr) => {
                  const isRejected = attr.lifecycleStatus === 'REJECTED';
                  const hasProposal = attr.proposalStatus === 'PENDING';

                  return (
                    <Card key={attr.id} className={isRejected ? 'opacity-60' : ''}>
                      <CardHeader className="pb-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant="outline" className="font-mono text-[10px]">
                              {tDom(attr.domainType)}
                            </Badge>
                            <ProvenanceBadge status={attr.provenanceStatus} />
                            {isRejected && <Badge variant="danger">REJECTED</Badge>}
                          </div>
                          <span className="font-mono text-[11px] text-[var(--text-muted)]">
                            {Math.round(attr.confidence * 100)}%
                          </span>
                        </div>
                        <CardTitle className="pt-1 font-mono text-sm">{attr.attributeKey}</CardTitle>
                      </CardHeader>

                      <CardContent className="space-y-3">
                        <pre className="max-h-36 overflow-auto rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono text-xs text-[var(--text-primary)] whitespace-pre-wrap">
                          {formatValueJson(attr.valueJson)}
                        </pre>

                        {attr.reasoning && (
                          <p className="text-xs leading-relaxed text-[var(--text-body)]">
                            {attr.reasoning}
                          </p>
                        )}

                        {hasProposal && (
                          <div className="space-y-2 rounded-[12px] border border-[var(--brand-accent)]/35 bg-[var(--brand-accent-soft)]/50 p-3">
                            <p className="text-xs font-semibold text-[var(--brand-accent-ink)]">
                              {t('rescanProposalLabel')}
                            </p>
                            <pre className="max-h-24 overflow-auto font-mono text-[11px] text-[var(--text-primary)] whitespace-pre-wrap">
                              {formatValueJson(attr.proposedValueJson)}
                            </pre>
                            <div className="flex gap-2">
                              <Button
                                type="button"
                                size="sm"
                                variant="primary"
                                onClick={() =>
                                  void mutations.resolveAttributeProposal.mutateAsync({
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
                                  void mutations.resolveAttributeProposal.mutateAsync({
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

                        {isDraft && !isRejected && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <Button
                              type="button"
                              size="sm"
                              variant="soft"
                              onClick={() =>
                                void mutations.confirmOrEditAttribute.mutateAsync({
                                  attributeId: attr.id,
                                  expectedLockVersion: attr.lockVersion,
                                })
                              }
                            >
                              <Check className="mr-1 h-3.5 w-3.5" />
                              {t('confirmBtn')}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => openEditAttribute(attr)}
                            >
                              <Edit3 className="mr-1 h-3.5 w-3.5" />
                              {t('editBtn')}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                void mutations.rejectAttribute.mutateAsync({
                                  attributeId: attr.id,
                                  expectedLockVersion: attr.lockVersion,
                                })
                              }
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
          </TabsContent>

          {/* Products Tab */}
          <TabsContent value="products" className="space-y-4">
            {products.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-sm text-[var(--text-muted)]">
                  {t('noProducts')}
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
                              <Badge variant="outline" className="font-mono text-[10px]">
                                SKU: {prod.sku}
                              </Badge>
                            )}
                          </div>
                          {prod.priceText && (
                            <span className="font-mono text-sm font-semibold text-[var(--brand-accent-ink)]">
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

                        {isDraft && !isRejected && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <Button
                              type="button"
                              size="sm"
                              variant="soft"
                              onClick={() =>
                                void mutations.confirmOrEditProduct.mutateAsync({
                                  productId: prod.id,
                                  expectedLockVersion: prod.lockVersion,
                                })
                              }
                            >
                              <Check className="mr-1 h-3.5 w-3.5" />
                              {t('confirmBtn')}
                            </Button>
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
                              onClick={() =>
                                void mutations.rejectProduct.mutateAsync({
                                  productId: prod.id,
                                  expectedLockVersion: prod.lockVersion,
                                })
                              }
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
          </TabsContent>

          {/* Diff Tab */}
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
                        v{v.versionNo} ({v.status})
                      </option>
                    ))}
                </select>
              </CardHeader>

              <CardContent className="space-y-4">
                {diffQuery.isLoading ? (
                  <LoadingSpinner size="sm" />
                ) : diffQuery.data ? (
                  <>
                    <div className="flex flex-wrap gap-2 font-mono text-xs">
                      <Badge variant="mint">+{diffQuery.data.addedCount} added</Badge>
                      <Badge variant="apricot">~{diffQuery.data.modifiedCount} modified</Badge>
                      <Badge variant="danger">-{diffQuery.data.removedCount} removed</Badge>
                      <Badge variant="outline">
                        {diffQuery.data.unchangedCount} unchanged
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      {diffQuery.data.entries.map((entry, idx) => (
                        <div
                          key={`${entry.entityId}-${idx}`}
                          className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono font-semibold text-[var(--text-primary)]">
                              {entry.entityType} · {entry.itemKey}
                            </span>
                            <Badge variant="outline" className="font-mono text-[10px]">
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

          {/* History Tab */}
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
                      <p className="font-mono font-semibold text-[var(--text-primary)]">
                        {ev.eventType} · {ev.entityType}
                      </p>
                      {ev.reason && <p className="text-[var(--text-body)]">{ev.reason}</p>}
                    </div>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {new Date(ev.createdAt).toLocaleString()}
                    </span>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      )}

      {/* Edit Attribute Dialog */}
      <Dialog open={Boolean(editingAttr)} onOpenChange={(o) => !o && setEditingAttr(null)}>
        <DialogHeader>
          <DialogTitle>{editingAttr?.attributeKey}</DialogTitle>
          <DialogDescription>{t('editAttrDesc')}</DialogDescription>
        </DialogHeader>
        <form onSubmit={(e) => void submitAttributeEdit(e)} className="mt-4 space-y-3">
          <textarea
            rows={6}
            value={attrJsonText}
            onChange={(e) => setAttrJsonText(e.target.value)}
            className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
          />
          <Input
            type="text"
            value={attrReason}
            onChange={(e) => setAttrReason(e.target.value)}
            placeholder={t('reasonPlaceholder')}
          />
          <DialogFooter>
            <Button type="button" variant="soft" size="sm" onClick={() => setEditingAttr(null)}>
              {tCommon('cancel')}
            </Button>
            <Button type="submit" variant="primary" size="sm">
              {t('saveBtn')}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Edit Product Dialog */}
      <Dialog open={Boolean(editingProduct)} onOpenChange={(o) => !o && setEditingProduct(null)}>
        <DialogHeader>
          <DialogTitle>{editingProduct?.name}</DialogTitle>
          <DialogDescription>{t('editProductDesc')}</DialogDescription>
        </DialogHeader>
        <form onSubmit={(e) => void submitProductEdit(e)} className="mt-4 space-y-3">
          <Input
            type="text"
            value={productDraft.name}
            onChange={(e) => setProductDraft((p) => ({ ...p, name: e.target.value }))}
            placeholder="Name"
          />
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="text"
              value={productDraft.priceText}
              onChange={(e) => setProductDraft((p) => ({ ...p, priceText: e.target.value }))}
              placeholder="Price"
            />
            <Input
              type="text"
              value={productDraft.sku}
              onChange={(e) => setProductDraft((p) => ({ ...p, sku: e.target.value }))}
              placeholder="SKU"
            />
          </div>
          <textarea
            rows={3}
            value={productDraft.description}
            onChange={(e) => setProductDraft((p) => ({ ...p, description: e.target.value }))}
            className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
          />
          <DialogFooter>
            <Button type="button" variant="soft" size="sm" onClick={() => setEditingProduct(null)}>
              {tCommon('cancel')}
            </Button>
            <Button type="submit" variant="primary" size="sm">
              {t('saveBtn')}
            </Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Rescan Dialog */}
      <Dialog open={rescanOpen} onOpenChange={setRescanOpen}>
        <DialogHeader>
          <DialogTitle>{t('rescanTitle')}</DialogTitle>
          <DialogDescription>{t('rescanDesc')}</DialogDescription>
        </DialogHeader>
        <form onSubmit={(e) => void handleRescan(e)} className="mt-4 space-y-3">
          <textarea
            rows={4}
            value={rescanUrls}
            onChange={(e) => setRescanUrls(e.target.value)}
            placeholder="https://thuonghieu.vn/san-pham-moi"
            className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
          />
          <DialogFooter>
            <Button type="button" variant="soft" size="sm" onClick={() => setRescanOpen(false)}>
              {tCommon('cancel')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={mutations.triggerRescan.isPending}
            >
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
      {(scope) => <BrandBrainEditorWorkspace key={scope.brandId} scope={scope} brandName={activeBrand?.name ?? ''} />}
    </BrandSelectionGuard>
  );
}
