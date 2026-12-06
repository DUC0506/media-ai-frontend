'use client';

import * as React from 'react';
import { Pause, Play, Plus, Square, Workflow } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { BrandSelectionGuard } from '@/features/brand-brain/components/provenance-badge';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import {
  useCancelWorkflowRun,
  useCreateWorkflowDefinition,
  usePauseWorkflowRun,
  useResumeWorkflowRun,
  useStartWorkflowRun,
} from '../hooks/use-workflows';
import type {
  WorkflowDefinitionView,
  WorkflowRunView,
  WorkflowTriggerType,
} from '../types/workflow.types';
import { ChatOpsPanel } from './chatops-panel';

function WorkflowsContent({ scope }: { scope: BrandScope }) {
  const t = useTranslations('workflows');
  const [activeTab, setActiveTab] = React.useState<'workflows' | 'chatops'>('workflows');
  const [name, setName] = React.useState('');
  const [triggerType, setTriggerType] = React.useState<WorkflowTriggerType>('MANUAL');
  const [cronExpression, setCronExpression] = React.useState('');
  const [definitionJson, setDefinitionJson] = React.useState(
    '{"steps":[{"key":"draft","type":"COPYWRITING"}]}'
  );
  const [definitions, setDefinitions] = React.useState<WorkflowDefinitionView[]>([]);
  const [runs, setRuns] = React.useState<WorkflowRunView[]>([]);

  const createDefMutation = useCreateWorkflowDefinition(scope);
  const startRunMutation = useStartWorkflowRun(scope);
  const pauseMutation = usePauseWorkflowRun(scope);
  const resumeMutation = useResumeWorkflowRun(scope);
  const cancelMutation = useCancelWorkflowRun(scope);

  const handleCreateDefinition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !definitionJson.trim()) return;
    const created = await createDefMutation.mutateAsync({
      name: name.trim(),
      triggerType,
      cronExpression: cronExpression.trim() || undefined,
      timezone: 'Asia/Ho_Chi_Minh',
      definitionJson: definitionJson.trim(),
    });
    setDefinitions((prev) => [created, ...prev]);
    setName('');
  };

  const handleStartRun = async (defId: string) => {
    const run = await startRunMutation.mutateAsync({ defId });
    setRuns((prev) => [run, ...prev]);
  };

  const updateRunInList = (updated: WorkflowRunView) => {
    setRuns((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <Workflow className="h-5 w-5 text-[var(--brand-accent)]" />
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {t('title')}
          </h1>
        </div>
        <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-2">
        {(['workflows', 'chatops'] as const).map((tab) => (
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

      {activeTab === 'workflows' && (
        <div className="grid gap-5 lg:grid-cols-[400px_1fr]">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('create.title')}</CardTitle>
              <CardDescription>{t('create.description')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={(e) => void handleCreateDefinition(e)} className="space-y-3">
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('create.namePlaceholder')}
                  className="h-9 text-xs"
                  required
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={triggerType}
                    onChange={(e) => setTriggerType(e.target.value as WorkflowTriggerType)}
                    aria-label={t('create.triggerLabel')}
                    className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs"
                  >
                    <option value="MANUAL">MANUAL</option>
                    <option value="SCHEDULED">SCHEDULED</option>
                    <option value="COMMERCE_EVENT">COMMERCE_EVENT</option>
                    <option value="SEASONAL">SEASONAL</option>
                  </select>
                  <Input
                    value={cronExpression}
                    onChange={(e) => setCronExpression(e.target.value)}
                    placeholder={t('create.cronPlaceholder')}
                    className="h-9 font-mono text-xs"
                  />
                </div>
                <textarea
                  rows={4}
                  value={definitionJson}
                  onChange={(e) => setDefinitionJson(e.target.value)}
                  aria-label={t('create.jsonLabel')}
                  className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 font-mono text-xs text-[var(--text-primary)]"
                />
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={createDefMutation.isPending}
                >
                  <Plus className="mr-1.5 h-3.5 w-3.5" />
                  {t('create.submitBtn')}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{t('definitionsTitle')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {definitions.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">{t('definitionsEmpty')}</p>
                ) : (
                  definitions.map((def) => (
                    <div
                      key={def.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[var(--text-primary)]">
                            {def.name}
                          </span>
                          <Badge variant="outline">{def.triggerType}</Badge>
                          <Badge variant="mint">v{def.activeVersionNo}</Badge>
                        </div>
                        <p className="font-mono text-[11px] text-[var(--text-muted)]">{def.id}</p>
                      </div>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        disabled={startRunMutation.isPending}
                        onClick={() => void handleStartRun(def.id)}
                      >
                        <Play className="mr-1 h-3.5 w-3.5" />
                        {t('startRunBtn')}
                      </Button>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{t('runsTitle')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {runs.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">{t('runsEmpty')}</p>
                ) : (
                  runs.map((run) => (
                    <div
                      key={run.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant={run.status === 'RUNNING' ? 'mint' : 'apricot'}>
                            {run.status}
                          </Badge>
                          <span className="font-mono text-[11px]">
                            transitions: {run.transitionCount}
                          </span>
                          {run.cancelledWithPendingReconciliation && (
                            <Badge variant="apricot">{t('pendingReconcileBadge')}</Badge>
                          )}
                        </div>
                        <p className="font-mono text-[11px] text-[var(--text-muted)]">{run.id}</p>
                      </div>

                      <div className="flex gap-1.5">
                        <Button
                          type="button"
                          variant="soft"
                          size="sm"
                          disabled={pauseMutation.isPending}
                          onClick={async () => {
                            const updated = await pauseMutation.mutateAsync(run.id);
                            updateRunInList(updated);
                          }}
                        >
                          <Pause className="mr-1 h-3.5 w-3.5" />
                          {t('pauseBtn')}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={resumeMutation.isPending}
                          onClick={async () => {
                            const updated = await resumeMutation.mutateAsync(run.id);
                            updateRunInList(updated);
                          }}
                        >
                          <Play className="mr-1 h-3.5 w-3.5" />
                          {t('resumeBtn')}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={cancelMutation.isPending}
                          onClick={async () => {
                            const updated = await cancelMutation.mutateAsync(run.id);
                            updateRunInList(updated);
                          }}
                        >
                          <Square className="mr-1 h-3.5 w-3.5" />
                          {t('cancelBtn')}
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'chatops' && <ChatOpsPanel scope={scope} />}
    </div>
  );
}

export function WorkflowsWorkspace() {
  const { activeOrgId, activeWorkspaceId, activeBrandId } = useTenantContext();

  return (
    <BrandSelectionGuard orgId={activeOrgId} workspaceId={activeWorkspaceId} brandId={activeBrandId}>
      {(scope) => <WorkflowsContent scope={scope} />}
    </BrandSelectionGuard>
  );
}
