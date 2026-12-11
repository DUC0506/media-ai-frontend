'use client';

import * as React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import {
  useApproveComplianceRule,
  useComplianceRules,
  useCreateComplianceRule,
} from '../hooks/use-governance';

export function ComplianceRulesPanel({ scope }: { scope: BrandScope }) {
  const t = useTranslations('governance.compliance');
  const rulesQuery = useComplianceRules(scope);
  const createMutation = useCreateComplianceRule(scope);
  const approveMutation = useApproveComplianceRule(scope);

  const [industryCategory, setIndustryCategory] = React.useState('COSMETICS');
  const [legalReference, setLegalReference] = React.useState('');
  const [prohibitedInput, setProhibitedInput] = React.useState('');
  const [disclaimersInput, setDisclaimersInput] = React.useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!industryCategory.trim()) return;
    try {
      await createMutation.mutateAsync({
        ruleSource: 'BRAND_POLICY',
        industryCategory: industryCategory.trim(),
        legalReference: legalReference.trim() || undefined,
        prohibitedTerms: prohibitedInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        requiredDisclaimers: disclaimersInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        locale: 'vi',
      });
      setLegalReference('');
      setProhibitedInput('');
      setDisclaimersInput('');
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const rules = rulesQuery.data ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t('title')}</CardTitle>
        <CardDescription>{t('description')}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <form
          onSubmit={(e) => void handleCreate(e)}
          className="space-y-2.5 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
        >
          <div className="grid gap-2 sm:grid-cols-2">
            <Input
              value={industryCategory}
              onChange={(e) => setIndustryCategory(e.target.value)}
              placeholder={t('industryPlaceholder')}
              className="h-9 text-xs"
              required
            />
            <Input
              value={legalReference}
              onChange={(e) => setLegalReference(e.target.value)}
              placeholder={t('legalRefPlaceholder')}
              className="h-9 text-xs"
            />
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <Input
              value={prohibitedInput}
              onChange={(e) => setProhibitedInput(e.target.value)}
              placeholder={t('prohibitedPlaceholder')}
              className="h-9 text-xs"
            />
            <Input
              value={disclaimersInput}
              onChange={(e) => setDisclaimersInput(e.target.value)}
              placeholder={t('disclaimersPlaceholder')}
              className="h-9 text-xs"
            />
          </div>
          <Button type="submit" variant="primary" size="sm" disabled={createMutation.isPending}>
            {t('createBtn')}
          </Button>
        </form>

        {rules.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">{t('empty')}</p>
        ) : (
          <div className="space-y-2">
            {rules.map((r) => (
              <div
                key={r.id}
                className="flex flex-col justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-[var(--text-primary)]">
                      {r.industryCategory}
                    </span>
                    <Badge variant={r.status === 'APPROVED' ? 'mint' : 'apricot'}>
                      {r.status}
                    </Badge>
                    <Badge variant="outline">v{r.versionNo}</Badge>
                  </div>
                  {r.legalReference && (
                    <p className="text-[var(--text-muted)]">{r.legalReference}</p>
                  )}
                </div>

                {r.status !== 'APPROVED' && (
                  <Button
                    type="button"
                    variant="soft"
                    size="sm"
                    disabled={approveMutation.isPending}
                    onClick={() => approveMutation.mutate(r.id)}
                  >
                    <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                    {t('approveBtn')}
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
