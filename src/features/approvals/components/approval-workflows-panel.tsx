'use client';

import * as React from 'react';
import Link from 'next/link';
import { GitBranch, Plus, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import {
  useApprovalWorkflows,
  useCreateApprovalWorkflow,
  useDeleteApprovalWorkflow,
} from '../hooks/use-approvals';
import type { CustomerSegment, TenantRole } from '../types/approval.types';

const SEGMENT_KEYS: ReadonlySet<string> = new Set(['SME', 'MID_MARKET']);
const ROLE_KEYS: ReadonlySet<string> = new Set([
  'OWNER',
  'ADMIN',
  'MARKETING_MANAGER',
  'CONTENT_CREATOR',
  'DESIGNER',
  'VIEWER',
]);

export function ApprovalWorkflowsPanel({ scope }: { scope: BrandScope }) {
  const t = useTranslations('approvals.workflows');
  const workflowsQuery = useApprovalWorkflows(scope);
  const createMutation = useCreateApprovalWorkflow(scope);
  const deleteMutation = useDeleteApprovalWorkflow(scope);

  const [showForm, setShowForm] = React.useState(false);
  const [name, setName] = React.useState('');
  const [targetSegment, setTargetSegment] = React.useState<CustomerSegment>('SME');
  const [stageName, setStageName] = React.useState(() => t('stageDefaultValue'));
  const [requiredRole, setRequiredRole] = React.useState<TenantRole>('OWNER');
  const [confirmingId, setConfirmingId] = React.useState<string | null>(null);

  const formatSegment = (seg: string) =>
    SEGMENT_KEYS.has(seg) ? t(`segments.${seg as CustomerSegment}`) : seg;

  const formatRole = (role: string) =>
    ROLE_KEYS.has(role) ? t(`roles.${role as TenantRole}`) : role;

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

  const handleDelete = async (templateId: string) => {
    try {
      await deleteMutation.mutateAsync(templateId);
      setConfirmingId(null);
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
        <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-secondary)]">
          <p>{t('defaultHint')}</p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            {t('rolesHint')}{' '}
            <Link
              href="/settings/team"
              className="font-medium text-[var(--brand-accent)] underline underline-offset-2"
            >
              {t('teamLink')}
            </Link>
            .
          </p>
        </div>

        {showForm && (
          <form
            onSubmit={(e) => void handleCreate(e)}
            className="space-y-2.5 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
          >
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="min-w-0 space-y-1">
                <label className="block text-[11px] font-medium text-[var(--text-muted)]">
                  {t('nameLabel')}
                </label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('namePlaceholder')}
                  className="h-9 w-full min-w-0 text-xs"
                  required
                />
              </div>
              <div className="min-w-0 space-y-1">
                <label className="block text-[11px] font-medium text-[var(--text-muted)]">
                  {t('segmentLabel')}
                </label>
                <select
                  value={targetSegment}
                  onChange={(e) => setTargetSegment(e.target.value as CustomerSegment)}
                  aria-label={t('segmentLabel')}
                  className="h-9 w-full min-w-0 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs"
                >
                  <option value="SME">{t('segments.SME')}</option>
                  <option value="MID_MARKET">{t('segments.MID_MARKET')}</option>
                </select>
              </div>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="min-w-0 space-y-1">
                <label className="block text-[11px] font-medium text-[var(--text-muted)]">
                  {t('stageNameLabel')}
                </label>
                <Input
                  value={stageName}
                  onChange={(e) => setStageName(e.target.value)}
                  placeholder={t('stageNamePlaceholder')}
                  className="h-9 w-full min-w-0 text-xs"
                  required
                />
              </div>
              <div className="min-w-0 space-y-1">
                <label className="block text-[11px] font-medium text-[var(--text-muted)]">
                  {t('roleLabel')}
                </label>
                <select
                  value={requiredRole}
                  onChange={(e) => setRequiredRole(e.target.value as TenantRole)}
                  aria-label={t('roleLabel')}
                  className="h-9 w-full min-w-0 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs"
                >
                  <option value="OWNER">{t('roles.OWNER')}</option>
                  <option value="ADMIN">{t('roles.ADMIN')}</option>
                  <option value="MARKETING_MANAGER">{t('roles.MARKETING_MANAGER')}</option>
                </select>
              </div>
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
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="outline">{formatSegment(tpl.targetSegment)}</Badge>
                    {tpl.active && <Badge variant="mint">{t('activeBadge')}</Badge>}
                    {confirmingId === tpl.id ? (
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          className="h-6 px-2 text-[11px]"
                          disabled={deleteMutation.isPending}
                          onClick={() => void handleDelete(tpl.id)}
                        >
                          {t('confirmDeleteBtn')}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-6 px-2 text-[11px]"
                          disabled={deleteMutation.isPending}
                          onClick={() => setConfirmingId(null)}
                        >
                          {t('cancelBtn')}
                        </Button>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label={t('deleteBtn')}
                        className="h-6 px-1.5 text-[var(--text-muted)] hover:text-red-600"
                        onClick={() => setConfirmingId(tpl.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {tpl.stages.map((st) => (
                    <Badge key={st.stepOrder} variant="outline" className="text-[11px]">
                      #{st.stepOrder} {st.stageName} · {formatRole(st.requiredRole)}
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
