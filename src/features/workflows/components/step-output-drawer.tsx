'use client';

import Link from 'next/link';
import { ExternalLink, Sparkles } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { humanizeWorkflowRunStatus } from '@/lib/i18n/human-labels';
import type { WorkflowStepRunView } from '../types/workflow.types';

interface StepOutputDrawerProps {
  selectedStepKey: string;
  steps: WorkflowStepRunView[];
  runContextJson?: string;
}

function parseSafeJson(raw?: string): Record<string, unknown> | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function StepOutputDrawer({ selectedStepKey, steps, runContextJson }: StepOutputDrawerProps) {
  const t = useTranslations('workflows');
  const locale = useLocale();
  const matchingSteps = steps.filter((s) => s.stepKey === selectedStepKey);
  const runCtx = parseSafeJson(runContextJson);
  const ctxCampaignId = typeof runCtx?.campaignId === 'string' ? runCtx.campaignId : null;

  return (
    <Card className="h-fit">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm">{t('drawer.traceTitle')}</CardTitle>
        <CardDescription className="text-xs">
          {matchingSteps[0]
            ? t(`nodeTypes.${matchingSteps[0].nodeType}`)
            : t('drawer.selectStepToInspect')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 text-xs">
        {matchingSteps.length === 0 ? (
          <p className="text-[var(--text-muted)]">{t('drawer.noStepOutput')}</p>
        ) : (
          matchingSteps.map((step) => {
            const parsed = parseSafeJson(step.outputJson);
            const previewText = typeof parsed?.previewText === 'string' ? parsed.previewText : null;
            const qcStatus = typeof parsed?.qcStatus === 'string' ? parsed.qcStatus : null;
            const assetId = typeof parsed?.assetId === 'string' ? parsed.assetId : null;
            const stepCampaignId =
              typeof parsed?.campaignId === 'string' ? parsed.campaignId : ctxCampaignId;

            return (
              <div
                key={step.id}
                className="space-y-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--text-primary)]">
                    {t('drawer.iterationLabel', { count: step.iterationNo })}
                  </span>
                  <Badge variant="outline">{humanizeWorkflowRunStatus(step.status, locale)}</Badge>
                </div>

                {previewText && (
                  <p className="rounded-[8px] bg-[var(--bg-surface)] p-2 text-[11px] leading-relaxed text-[var(--text-body)]">
                    {previewText}
                  </p>
                )}

                {qcStatus && (
                  <p className="text-[11px] font-medium text-[var(--text-primary)]">
                    QC: {qcStatus}
                  </p>
                )}

                {assetId && (
                  <p className="font-mono text-[11px] text-[var(--text-muted)]">
                    Asset: {assetId}
                  </p>
                )}

                {stepCampaignId && (
                  <Link href={`/campaigns/${stepCampaignId}/studio`} className="block w-full">
                    <Button type="button" size="sm" variant="outline" className="w-full">
                      <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                      {t('drawer.openInStudioBtn')}
                    </Button>
                  </Link>
                )}

                {step.status === 'WAITING_APPROVAL' && (
                  <Link href="/approvals" className="block w-full">
                    <Button type="button" size="sm" variant="soft" className="w-full">
                      <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                      {t('openApprovalsBtn')}
                    </Button>
                  </Link>
                )}

                {step.status === 'FAILED' && (
                  <Link href="/settings/billing" className="block w-full">
                    <Button type="button" size="sm" variant="outline" className="w-full text-amber-700">
                      <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                      {t('drawer.checkBillingBtn')}
                    </Button>
                  </Link>
                )}
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
