'use client';

import * as React from 'react';
import { CheckCircle2, CheckSquare, Send, ShieldCheck, XCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { BrandSelectionGuard } from '@/features/brand-brain/components/provenance-badge';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { useStudioItemsStore } from '@/stores/studio-items.store';
import {
  useApprovalHistory,
  useApproveStep,
  useMarkReadyToPublish,
  useRejectStep,
  useSubmitForApproval,
} from '../hooks/use-approvals';
import type { AssetIntendedUsage } from '../types/approval.types';
import { ApprovalWorkflowsPanel } from './approval-workflows-panel';
import { AssetRightsPanel } from './asset-rights-panel';
import { FeedbackEventsPanel } from './feedback-events-panel';
import { QcScorecardPanel } from './qc-scorecard-panel';
import { RevisionDiffPanel } from './revision-diff-panel';

function ApprovalsContent({ scope }: { scope: BrandScope }) {
  const t = useTranslations('approvals');
  const hydrate = useStudioItemsStore((s) => s.hydrate);
  const itemsByCampaign = useStudioItemsStore((s) => s.itemsByCampaign);

  React.useEffect(() => {
    hydrate();
  }, [hydrate]);

  const studioItems = React.useMemo(
    () => Object.values(itemsByCampaign).flat(),
    [itemsByCampaign]
  );

  const [manualItemId, setManualItemId] = React.useState('');
  const [revisionNo, setRevisionNo] = React.useState(1);
  const [activeTab, setActiveTab] = React.useState<
    'queue' | 'qc' | 'diff' | 'rights' | 'feedback'
  >('queue');
  const [stepComment, setStepComment] = React.useState('');
  const [intendedUsage, setIntendedUsage] = React.useState<AssetIntendedUsage>('ORGANIC_SOCIAL');
  const [readyMessage, setReadyMessage] = React.useState<string | null>(null);

  const activeItemId = manualItemId || studioItems[0]?.id || '';
  const historyQuery = useApprovalHistory(scope, activeItemId || null);

  const submitMutation = useSubmitForApproval(scope);
  const approveMutation = useApproveStep(scope);
  const rejectMutation = useRejectStep(scope);
  const markReadyMutation = useMarkReadyToPublish(scope);

  const handleSubmitForApproval = async () => {
    if (!activeItemId) return;
    setReadyMessage(null);
    await submitMutation.mutateAsync({ itemId: activeItemId, revisionNo });
  };

  const handleMarkReady = async () => {
    if (!activeItemId) return;
    const item = await markReadyMutation.mutateAsync({
      itemId: activeItemId,
      payload: { revisionNo, intendedUsage },
    });
    setReadyMessage(t('queue.markedReadyMsg', { status: item.status }));
  };

  const history = historyQuery.data;

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <CheckSquare className="h-5 w-5 text-[var(--brand-accent)]" />
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {t('title')}
          </h1>
        </div>
        <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
      </div>

      {/* Target Creative Item Selector */}
      <Card>
        <CardContent className="grid gap-3 p-3 sm:grid-cols-3">
          <div className="space-y-1 sm:col-span-2">
            <label htmlFor="approval-item" className="text-xs font-medium text-[var(--text-primary)]">
              {t('targetItemLabel')}
            </label>
            <div className="flex gap-2">
              {studioItems.length > 0 && (
                <select
                  value={activeItemId}
                  onChange={(e) => setManualItemId(e.target.value)}
                  aria-label={t('selectFromStudio')}
                  className="h-9 flex-1 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                >
                  {studioItems.map((it) => (
                    <option key={it.id} value={it.id}>
                      {it.channel} · {it.formatType} ({it.id})
                    </option>
                  ))}
                </select>
              )}
              <Input
                id="approval-item"
                value={manualItemId}
                onChange={(e) => setManualItemId(e.target.value)}
                placeholder={t('itemIdPlaceholder')}
                className="h-9 flex-1 font-mono text-xs"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="approval-rev" className="text-xs font-medium text-[var(--text-primary)]">
              {t('revisionLabel')}
            </label>
            <Input
              id="approval-rev"
              type="number"
              min={1}
              value={revisionNo}
              onChange={(e) => setRevisionNo(Math.max(1, Number(e.target.value) || 1))}
              className="h-9 text-xs"
            />
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-2">
        {(['queue', 'qc', 'diff', 'rights', 'feedback'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`rounded-[10px] px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === tab
                ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                : 'text-[var(--text-body)] hover:bg-[var(--bg-elevated)]'
            }`}
          >
            {t(`tabs.${tab}`)}
          </button>
        ))}
      </div>

      {activeTab === 'queue' && (
        <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">{t('queue.title')}</CardTitle>
                    <CardDescription>{t('queue.description')}</CardDescription>
                  </div>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    disabled={!activeItemId || submitMutation.isPending}
                    onClick={() => void handleSubmitForApproval()}
                  >
                    <Send className="mr-1.5 h-3.5 w-3.5" />
                    {t('queue.submitBtn')}
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {readyMessage && (
                  <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-mint)]/50 px-3 py-2 text-xs text-[var(--text-primary)]">
                    {readyMessage}
                  </div>
                )}

                {!activeItemId ? (
                  <p className="text-xs text-[var(--text-muted)]">{t('queue.selectItemHint')}</p>
                ) : (history?.approvalInstances ?? []).length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">{t('queue.empty')}</p>
                ) : (
                  <div className="space-y-3">
                    {(history?.approvalInstances ?? []).map(({ instance, steps }) => (
                      <div
                        key={instance.id}
                        className="space-y-3 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2">
                            <Badge variant={instance.status === 'APPROVED' ? 'mint' : 'apricot'}>
                              {instance.status}
                            </Badge>
                            <span className="font-mono text-[11px] text-[var(--text-muted)]">
                              rev #{instance.revisionNo} · step {instance.currentStepOrder}
                            </span>
                          </div>
                          <span className="font-mono text-[10px] text-[var(--text-muted)]">
                            {instance.id}
                          </span>
                        </div>

                        <Input
                          value={stepComment}
                          onChange={(e) => setStepComment(e.target.value)}
                          placeholder={t('queue.commentPlaceholder')}
                          className="h-9 text-xs"
                        />

                        <div className="space-y-2">
                          {steps.map((step) => {
                            const isPending = step.status === 'PENDING';
                            return (
                              <div
                                key={step.id}
                                className="flex flex-col justify-between gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs sm:flex-row sm:items-center"
                              >
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono font-semibold">
                                      #{step.stepOrder}
                                    </span>
                                    <span className="font-semibold text-[var(--text-primary)]">
                                      {step.stageName}
                                    </span>
                                    <Badge variant="outline">{step.requiredRole}</Badge>
                                    <Badge variant={step.status === 'APPROVED' ? 'mint' : 'outline'}>
                                      {step.status}
                                    </Badge>
                                  </div>
                                  {step.comment && (
                                    <p className="mt-1 text-[var(--text-muted)]">{step.comment}</p>
                                  )}
                                </div>

                                {isPending && (
                                  <div className="flex shrink-0 gap-1.5">
                                    <Button
                                      type="button"
                                      variant="primary"
                                      size="sm"
                                      disabled={approveMutation.isPending}
                                      onClick={() =>
                                        void approveMutation.mutateAsync({
                                          stepId: step.id,
                                          payload: {
                                            comment: stepComment.trim() || undefined,
                                            expectedLockVersion: step.lockVersion,
                                          },
                                        })
                                      }
                                    >
                                      <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                                      {t('queue.approveBtn')}
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      disabled={rejectMutation.isPending}
                                      onClick={() =>
                                        void rejectMutation.mutateAsync({
                                          stepId: step.id,
                                          payload: {
                                            comment: stepComment.trim() || undefined,
                                            expectedLockVersion: step.lockVersion,
                                          },
                                        })
                                      }
                                    >
                                      <XCircle className="mr-1 h-3.5 w-3.5" />
                                      {t('queue.rejectBtn')}
                                    </Button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeItemId && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                    <select
                      value={intendedUsage}
                      onChange={(e) => setIntendedUsage(e.target.value as AssetIntendedUsage)}
                      aria-label={t('queue.intendedUsageLabel')}
                      className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                    >
                      <option value="ORGANIC_SOCIAL">ORGANIC_SOCIAL</option>
                      <option value="PAID_ADS">PAID_ADS</option>
                      <option value="ECOMMERCE">ECOMMERCE</option>
                      <option value="ALL_COMMERCIAL">ALL_COMMERCIAL</option>
                    </select>
                    <Button
                      type="button"
                      variant="soft"
                      size="sm"
                      disabled={markReadyMutation.isPending}
                      onClick={() => void handleMarkReady()}
                    >
                      <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
                      {t('queue.markReadyBtn')}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <ApprovalWorkflowsPanel scope={scope} />
        </div>
      )}

      {activeTab === 'qc' && (
        <QcScorecardPanel scope={scope} itemId={activeItemId} revisionNo={revisionNo} />
      )}

      {activeTab === 'diff' && (
        <RevisionDiffPanel scope={scope} itemId={activeItemId} currentRevisionNo={revisionNo} />
      )}

      {activeTab === 'rights' && <AssetRightsPanel scope={scope} />}

      {activeTab === 'feedback' && <FeedbackEventsPanel scope={scope} />}
    </div>
  );
}

export function ApprovalsWorkspace() {
  const { activeOrgId, activeWorkspaceId, activeBrandId } = useTenantContext();

  return (
    <BrandSelectionGuard orgId={activeOrgId} workspaceId={activeWorkspaceId} brandId={activeBrandId}>
      {(scope) => <ApprovalsContent scope={scope} />}
    </BrandSelectionGuard>
  );
}
