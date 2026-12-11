'use client';

import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import type { CostEstimateView } from '../types/campaign.types';

/**
 * Estimates the credit cost automatically (debounced) whenever `estimateKey` changes,
 * so non-technical users never need to press a separate "Estimate" button.
 */
export function CostPill({
  estimate,
  estimateKey,
  debounceMs = 400,
}: {
  estimate: () => Promise<CostEstimateView>;
  estimateKey: string;
  debounceMs?: number;
}) {
  const t = useTranslations('campaigns.studio');
  const estimateRef = React.useRef(estimate);
  React.useEffect(() => {
    estimateRef.current = estimate;
  });

  // The result remembers which key it belongs to, so a changed key shows "loading" without
  // calling setState synchronously inside the effect.
  const [result, setResult] = React.useState<{
    key: string;
    data: CostEstimateView | null;
  } | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      estimateRef
        .current()
        .then((data) => {
          if (!cancelled) setResult({ key: estimateKey, data });
        })
        .catch(() => {
          if (!cancelled) setResult({ key: estimateKey, data: null });
        });
    }, debounceMs);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [estimateKey, debounceMs]);

  const state:
    | { status: 'loading' }
    | { status: 'error' }
    | { status: 'ready'; data: CostEstimateView } =
    !result || result.key !== estimateKey
      ? { status: 'loading' }
      : result.data
        ? { status: 'ready', data: result.data }
        : { status: 'error' };

  if (state.status === 'loading') {
    return (
      <div className="flex items-center gap-2 rounded-[12px] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-muted)]">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        {t('costChecking')}
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="rounded-[12px] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-muted)]">
        {t('costError')}
      </div>
    );
  }

  const { data } = state;
  return (
    <div className="space-y-1.5 rounded-[12px] bg-[var(--bg-canvas)] px-3 py-2 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold">{t('costApprox', { credits: data.estimatedCredits })}</span>
        <Badge variant={data.campaignWithinCap ? 'mint' : 'danger'}>
          {data.campaignWithinCap ? t('costWithin') : t('costOver')}
        </Badge>
      </div>
      {!data.campaignWithinCap && (
        <p className="text-[11px] text-[var(--text-muted)]">{t('costOverHint')}</p>
      )}
    </div>
  );
}
