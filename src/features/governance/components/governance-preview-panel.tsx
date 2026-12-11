'use client';

import * as React from 'react';
import { FlaskConical } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useEvaluateGovernancePreview } from '../hooks/use-governance';
import type { GovernanceRuleEvaluationResult } from '../types/governance.types';

export function GovernancePreviewPanel({ scope }: { scope: BrandScope }) {
  const t = useTranslations('governance.preview');
  const [text, setText] = React.useState('');
  const [channel, setChannel] = React.useState('FACEBOOK');
  const [productKey, setProductKey] = React.useState('');
  const [result, setResult] = React.useState<GovernanceRuleEvaluationResult | null>(null);

  const evaluateMutation = useEvaluateGovernancePreview(scope);

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await evaluateMutation.mutateAsync({
        text,
        channel: channel.trim() || undefined,
        productKey: productKey.trim() || undefined,
      });
      setResult(res);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <FlaskConical className="h-4 w-4 text-[var(--brand-accent)]" />
          {t('title')}
        </CardTitle>
        <CardDescription>{t('description')}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <form onSubmit={(e) => void handleEvaluate(e)} className="space-y-3">
          <textarea
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t('textPlaceholder')}
            className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)]"
          />

          <div className="grid gap-2 sm:grid-cols-2">
            <Input
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
              placeholder={t('channelPlaceholder')}
              className="h-9 text-xs"
            />
            <Input
              value={productKey}
              onChange={(e) => setProductKey(e.target.value)}
              placeholder={t('productKeyPlaceholder')}
              className="h-9 text-xs"
            />
          </div>

          <Button type="submit" variant="primary" size="sm" disabled={evaluateMutation.isPending}>
            {t('runBtn')}
          </Button>
        </form>

        {result && (
          <div className="space-y-3 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={result.passed ? 'mint' : 'apricot'}>
                {result.passed ? t('passedBadge') : t('failedBadge')}
              </Badge>
              {result.hasBlockingViolations && (
                <Badge variant="apricot">{t('blockingBadge')}</Badge>
              )}
              {result.hasMandatoryConflicts && (
                <Badge variant="apricot">{t('conflictBadge')}</Badge>
              )}
            </div>

            {result.findings.length === 0 ? (
              <p className="text-[var(--text-muted)]">{t('noFindings')}</p>
            ) : (
              <div className="space-y-2">
                {result.findings.map((f, idx) => (
                  <div
                    key={`${f.ruleVersionId ?? idx}`}
                    className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      {f.ruleKey && <span className="font-mono font-semibold">{f.ruleKey}</span>}
                      <Badge variant="outline">{f.status}</Badge>
                      {f.severity && <Badge variant="outline">{f.severity}</Badge>}
                      {f.exempted && <Badge variant="mint">{t('exemptedBadge')}</Badge>}
                    </div>
                    {f.message && <p className="mt-1 text-[var(--text-primary)]">{f.message}</p>}
                    {f.matchedTerms.length > 0 && (
                      <p className="mt-1 font-mono text-[11px] text-rose-600 dark:text-rose-400">
                        {t('matchedTerms')}: {f.matchedTerms.join(', ')}
                      </p>
                    )}
                    {f.missingDisclaimers.length > 0 && (
                      <p className="mt-1 font-mono text-[11px] text-amber-700 dark:text-amber-300">
                        {t('missingDisclaimers')}: {f.missingDisclaimers.join(', ')}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
