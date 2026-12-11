'use client';

import * as React from 'react';
import { GitBranch, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useApprovalWorkflows, useCreateApprovalWorkflow } from '../hooks/use-approvals';
import type { CustomerSegment, TenantRole } from '../types/approval.types';

export function ApprovalWorkflowsPanel({ scope }: { scope: BrandScope }) {
  const t = useTranslations('approvals.workflows');
  const workflowsQuery = useApprovalWorkflows(scope);
  const createMutation = useCreateApprovalWorkflow(scope);

  const [showForm, setShowForm] = React.useState(false);
  const [name, setName] = React.useState('');
  const [targetSegment, setTargetSegment] = React.useState<CustomerSegment>('SME');
  const [stageName, setStageName] = React.useState('Brand Review');
  const [requiredRole, setRequiredRole] = React.useState<TenantRole>('MARKETING_MANAGER');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !stageName.trim()) return;
    try {
      await createMutation.mutateAsync({
        name: name.trim(),
        targetSegment,
        stages: [
          {
            stepOrder: 1,
            stageName: stageName.trim(),
            requiredRole,
            mandatory: true,
          },
        ],
      });
      setName('');
      setShowForm(false);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const templates = workflowsQuery.data ?? [];

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-[var(--brand-accent)]" />
            <CardTitle className="text-base">{t('title')}</CardTitle>
          </div>
          <Button
            type="button"
            variant="soft"
            size="sm"
            onClick={() => setShowForm((prev) => !prev)}
          >
            <Plus className="mr-1 h-3.5 w-3.5" />
            {t('createBtn')}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {showForm && (
          <form
            onSubmit={(e) => void handleCreate(e)}
            className="space-y-2.5 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
          >
            <div className="grid gap-2 sm:grid-cols-2">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('namePlaceholder')}
                className="h-9 text-xs"
                required
              />
              <select
                value={targetSegment}
                onChange={(e) => setTargetSegment(e.target.value as CustomerSegment)}
                aria-label={t('segmentLabel')}
                className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs"
              >
                <option value="SME">SME</option>
                <option value="MID_MARKET">MID_MARKET</option>
              </select>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <Input
                value={stageName}
                onChange={(e) => setStageName(e.target.value)}
                placeholder={t('stageNamePlaceholder')}
                className="h-9 text-xs"
                required
              />
              <select
                value={requiredRole}
                onChange={(e) => setRequiredRole(e.target.value as TenantRole)}
                aria-label={t('roleLabel')}
                className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs"
              >
                <option value="MARKETING_MANAGER">MARKETING_MANAGER</option>
                <option value="REVIEWER">REVIEWER</option>
                <option value="ADMIN">ADMIN</option>
                <option value="OWNER">OWNER</option>
              </select>
            </div>
            <Button type="submit" variant="primary" size="sm" disabled={createMutation.isPending}>
              {t('saveBtn')}
            </Button>
          </form>
        )}

        {templates.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">{t('empty')}</p>
        ) : (
          <div className="space-y-2">
            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--text-primary)]">{tpl.name}</span>
                  <div className="flex gap-1.5">
                    <Badge variant="outline">{tpl.targetSegment}</Badge>
                    {tpl.active && <Badge variant="mint">{t('activeBadge')}</Badge>}
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {tpl.stages.map((st) => (
                    <Badge key={st.stepOrder} variant="outline" className="font-mono text-[10px]">
                      #{st.stepOrder} {st.stageName} ({st.requiredRole})
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
