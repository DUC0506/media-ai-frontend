'use client';

import * as React from 'react';
import { Pause, Play, Plus, Sparkles, Square, Workflow } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { BrandSelectionGuard } from '@/features/brand-brain/components/provenance-badge';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { OrgSettingsNav } from '@/features/settings/components/org-settings-nav';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import {
  humanizeWorkflowRunStatus,
  humanizeWorkflowTrigger,
} from '@/lib/i18n/human-labels';
import { useUiStore } from '@/stores/ui.store';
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

type StepKey = 'COPYWRITING' | 'IMAGE_GEN' | 'QC_REVIEW' | 'APPROVAL';

const WORKFLOW_STEPS: Array<{ key: StepKey; stepCode: string; labelKey: string }> = [
  { key: 'COPYWRITING', stepCode: 'draft', labelKey: 'create.stepCopywriting' },
  { key: 'IMAGE_GEN', stepCode: 'visual', labelKey: 'create.stepImageGen' },
  { key: 'QC_REVIEW', stepCode: 'qc', labelKey: 'create.stepQcReview' },
  { key: 'APPROVAL', stepCode: 'approve', labelKey: 'create.stepApproval' },
];

function buildDefinitionJson(steps: StepKey[]): string {
  const payload = steps.map((type) => {
    const meta = WORKFLOW_STEPS.find((s) => s.key === type)!;
    return { key: meta.stepCode, type };
  });
  return JSON.stringify({ steps: payload });
}

function buildCronExpression(freq: 'DAILY' | 'WEEKLY', dayOfWeek: string, hour: string): string {
  const h = Number(hour) || 8;
  return freq === 'DAILY' ? `0 ${h} * * *` : `0 ${h} * * ${dayOfWeek}`;
}

function WorkflowsContent({ scope }: { scope: BrandScope }) {
  const t = useTranslations('workflows');
  const locale = useLocale();
  const advancedMode = useUiStore((s) => s.advancedMode);

  const [activeTab, setActiveTab] = React.useState<'workflows' | 'chatops'>('workflows');
  const [name, setName] = React.useState('');
  const [triggerType, setTriggerType] = React.useState<WorkflowTriggerType>('MANUAL');
  const [selectedSteps, setSelectedSteps] = React.useState<StepKey[]>(['COPYWRITING', 'QC_REVIEW']);
  const [scheduleFreq, setScheduleFreq] = React.useState<'DAILY' | 'WEEKLY'>('WEEKLY');
  const [scheduleDay, setScheduleDay] = React.useState('1');
  const [scheduleHour, setScheduleHour] = React.useState('8');

  const [showTechConfig, setShowTechConfig] = React.useState(false);
  const [cronOverride, setCronOverride] = React.useState('');
  const [jsonOverride, setJsonOverride] = React.useState('');

  const [definitions, setDefinitions] = React.useState<WorkflowDefinitionView[]>([]);
  const [runs, setRuns] = React.useState<WorkflowRunView[]>([]);

  const createDefMutation = useCreateWorkflowDefinition(scope);
  const startRunMutation = useStartWorkflowRun(scope);
  const pauseMutation = usePauseWorkflowRun(scope);
  const resumeMutation = useResumeWorkflowRun(scope);
  const cancelMutation = useCancelWorkflowRun(scope);

  const effectiveSteps: StepKey[] =
    selectedSteps.length > 0 ? selectedSteps : ['COPYWRITING'];
  const computedJson = jsonOverride.trim() || buildDefinitionJson(effectiveSteps);
  const computedCron =
    cronOverride.trim() ||
    (triggerType === 'SCHEDULED'
      ? buildCronExpression(scheduleFreq, scheduleDay, scheduleHour)
      : undefined);

  const toggleStep = (step: StepKey) => {
    setJsonOverride('');
    setSelectedSteps((prev) =>
      prev.includes(step)
        ? prev.length > 1
          ? prev.filter((s) => s !== step)
          : prev
        : [...prev, step]
    );
  };

  const applyRecipe = (recipe: 'weekly' | 'seasonal' | 'quick') => {
    setJsonOverride('');
    setCronOverride('');
    if (recipe === 'weekly') {
      setName(t('recipeWeeklyTitle'));
      setTriggerType('SCHEDULED');
      setScheduleFreq('WEEKLY');
      setScheduleDay('1');
      setScheduleHour('8');
      setSelectedSteps(['COPYWRITING', 'IMAGE_GEN', 'QC_REVIEW']);
    } else if (recipe === 'seasonal') {
      setName(t('recipeSeasonalTitle'));
      setTriggerType('SEASONAL');
      setSelectedSteps(['COPYWRITING', 'IMAGE_GEN', 'APPROVAL']);
    } else {
      setName(t('recipeQuickTitle'));
      setTriggerType('MANUAL');
      setSelectedSteps(['COPYWRITING', 'QC_REVIEW']);
    }
  };

  const handleCreateDefinition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !computedJson.trim()) return;
    try {
      const created = await createDefMutation.mutateAsync({
        name: name.trim(),
        triggerType,
        cronExpression: computedCron,
        timezone: 'Asia/Ho_Chi_Minh',
        definitionJson: computedJson,
      });
      setDefinitions((prev) => [created, ...prev]);
      setName('');
      setJsonOverride('');
      setCronOverride('');
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handleStartRun = async (defId: string) => {
    try {
      const run = await startRunMutation.mutateAsync({ defId });
      setRuns((prev) => [run, ...prev]);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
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

      <OrgSettingsNav />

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
        <div className="space-y-5">
          {/* 1-Click Recipe Templates */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-4 w-4 text-[var(--brand-accent)]" />
                {t('recipesTitle')}
              </CardTitle>
              <CardDescription>{t('recipesSubtitle')}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-3">
              {(
                [
                  { id: 'weekly', titleKey: 'recipeWeeklyTitle', descKey: 'recipeWeeklyDesc' },
                  { id: 'seasonal', titleKey: 'recipeSeasonalTitle', descKey: 'recipeSeasonalDesc' },
                  { id: 'quick', titleKey: 'recipeQuickTitle', descKey: 'recipeQuickDesc' },
                ] as const
              ).map((rec) => (
                <div
                  key={rec.id}
                  className="flex flex-col justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
                >
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      {t(rec.titleKey)}
                    </p>
                    <p className="text-[11px] leading-relaxed text-[var(--text-body)]">
                      {t(rec.descKey)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="soft"
                    size="sm"
                    onClick={() => applyRecipe(rec.id)}
                    className="w-fit"
                  >
                    {t('useRecipeBtn')}
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="grid gap-5 lg:grid-cols-[400px_1fr]">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t('create.title')}</CardTitle>
                <CardDescription>{t('create.description')}</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={(e) => void handleCreateDefinition(e)} className="space-y-3.5">
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t('create.namePlaceholder')}
                    className="h-9 text-xs"
                    required
                  />

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-[var(--text-primary)]">
                      {t('create.triggerLabel')}
                    </label>
                    <select
                      value={triggerType}
                      onChange={(e) => setTriggerType(e.target.value as WorkflowTriggerType)}
                      aria-label={t('create.triggerLabel')}
                      className="h-9 w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                    >
                      <option value="MANUAL">{humanizeWorkflowTrigger('MANUAL', locale)}</option>
                      <option value="SCHEDULED">
                        {humanizeWorkflowTrigger('SCHEDULED', locale)}
                      </option>
                      <option value="SEASONAL">
                        {humanizeWorkflowTrigger('SEASONAL', locale)}
                      </option>
                      <option value="COMMERCE_EVENT">
                        {humanizeWorkflowTrigger('COMMERCE_EVENT', locale)}
                      </option>
                    </select>
                  </div>

                  {triggerType === 'SCHEDULED' && (
                    <div className="space-y-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                      <p className="text-xs font-semibold text-[var(--text-primary)]">
                        {t('create.scheduleLabel')}
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        <select
                          aria-label={t('create.freqLabel')}
                          value={scheduleFreq}
                          onChange={(e) => setScheduleFreq(e.target.value as 'DAILY' | 'WEEKLY')}
                          className="h-8 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs"
                        >
                          <option value="WEEKLY">{t('create.freqWeekly')}</option>
                          <option value="DAILY">{t('create.freqDaily')}</option>
                        </select>
                        {scheduleFreq === 'WEEKLY' && (
                          <select
                            aria-label={t('create.dayLabel')}
                            value={scheduleDay}
                            onChange={(e) => setScheduleDay(e.target.value)}
                            className="h-8 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs"
                          >
                            <option value="1">{locale === 'en' ? 'Mon' : 'Thứ 2'}</option>
                            <option value="2">{locale === 'en' ? 'Tue' : 'Thứ 3'}</option>
                            <option value="3">{locale === 'en' ? 'Wed' : 'Thứ 4'}</option>
                            <option value="4">{locale === 'en' ? 'Thu' : 'Thứ 5'}</option>
                            <option value="5">{locale === 'en' ? 'Fri' : 'Thứ 6'}</option>
                            <option value="6">{locale === 'en' ? 'Sat' : 'Thứ 7'}</option>
                            <option value="0">{locale === 'en' ? 'Sun' : 'Chủ nhật'}</option>
                          </select>
                        )}
                        <select
                          aria-label={t('create.timeLabel')}
                          value={scheduleHour}
                          onChange={(e) => setScheduleHour(e.target.value)}
                          className="h-8 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-xs"
                        >
                          {['7', '8', '9', '10', '14', '17', '20'].map((hr) => (
                            <option key={hr} value={hr}>
                              {hr.padStart(2, '0')}:00
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  {/* Visual Step Checklist */}
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-[var(--text-primary)]">
                      {t('create.stepsLabel')}
                    </p>
                    <div className="space-y-1.5 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                      {WORKFLOW_STEPS.map((st) => {
                        const checked = selectedSteps.includes(st.key);
                        return (
                          <label
                            key={st.key}
                            className="flex cursor-pointer items-center gap-2 text-xs text-[var(--text-primary)]"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleStep(st.key)}
                              className="h-4 w-4 accent-[var(--brand-accent)]"
                            />
                            <span>{t(st.labelKey)}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {advancedMode && (
                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => setShowTechConfig((prev) => !prev)}
                        className="text-[11px] font-semibold text-[var(--text-muted)] underline hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        {t('create.advancedTechToggle')}
                      </button>

                      {showTechConfig && (
                        <div className="space-y-2">
                          <Input
                            value={cronOverride}
                            onChange={(e) => setCronOverride(e.target.value)}
                            placeholder={t('create.cronPlaceholder')}
                            className="h-9 font-mono text-xs"
                          />
                          <textarea
                            rows={3}
                            value={jsonOverride || computedJson}
                            onChange={(e) => setJsonOverride(e.target.value)}
                            aria-label={t('create.jsonLabel')}
                            className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 font-mono text-xs text-[var(--text-primary)]"
                          />
                        </div>
                      )}
                    </div>
                  )}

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
                            <Badge variant="outline">
                              {humanizeWorkflowTrigger(def.triggerType, locale)}
                            </Badge>
                            <Badge variant="mint">v{def.activeVersionNo}</Badge>
                          </div>
                          {advancedMode && (
                            <p className="font-mono text-[11px] text-[var(--text-muted)]">
                              {def.id}
                            </p>
                          )}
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
                              {humanizeWorkflowRunStatus(run.status, locale)}
                            </Badge>
                            <span className="text-[11px] text-[var(--text-muted)]">
                              {t('stepCount', { count: run.transitionCount })}
                            </span>
                            {run.cancelledWithPendingReconciliation && (
                              <Badge variant="apricot">{t('pendingReconcileBadge')}</Badge>
                            )}
                          </div>
                          {advancedMode && (
                            <p className="font-mono text-[11px] text-[var(--text-muted)]">
                              {run.id}
                            </p>
                          )}
                        </div>

                        <div className="flex gap-1.5">
                          <Button
                            type="button"
                            variant="soft"
                            size="sm"
                            disabled={pauseMutation.isPending}
                            onClick={async () => {
                              try {
                                const updated = await pauseMutation.mutateAsync(run.id);
                                updateRunInList(updated);
                              } catch {
                                // Handled globally via QueryProvider MutationCache
                              }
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
                              try {
                                const updated = await resumeMutation.mutateAsync(run.id);
                                updateRunInList(updated);
                              } catch {
                                // Handled globally via QueryProvider MutationCache
                              }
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
                              try {
                                const updated = await cancelMutation.mutateAsync(run.id);
                                updateRunInList(updated);
                              } catch {
                                // Handled globally via QueryProvider MutationCache
                              }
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
