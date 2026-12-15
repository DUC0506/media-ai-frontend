'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Activity,
  AlertTriangle,
  ArrowDownUp,
  ArrowLeftRight,
  CalendarClock,
  CheckCircle2,
  GitBranch,
  Maximize2,
  Minimize2,
  PanelRightClose,
  PanelRightOpen,
  Pause,
  Play,
  Plus,
  Save,
  Sparkles,
  Square,
  Workflow,
} from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { BrandSelectionGuard } from '@/features/brand-brain/components/provenance-badge';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useCampaigns } from '@/features/campaigns/hooks/use-campaigns';
import { useBrandContentOperations } from '@/features/campaigns/hooks/use-content-plan';
import { useConnections } from '@/features/integrations/hooks/use-integrations';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { humanizeWorkflowRunStatus, humanizeWorkflowTrigger } from '@/lib/i18n/human-labels';
import { useUiStore } from '@/stores/ui.store';
import {
  useCancelWorkflowRun,
  useCreateWorkflowDefinition,
  usePauseWorkflowRun,
  useResumeWorkflowRun,
  useStartWorkflowRun,
  useToggleWorkflowActive,
  useUpdateWorkflowDefinition,
  useWorkflowDefinitions,
  useWorkflowRunDetail,
  useWorkflowRuns,
} from '../hooks/use-workflows';
import type {
  WorkflowDefinitionView,
  WorkflowGraphJson,
  WorkflowNodeConfig,
  WorkflowNodeType,
  WorkflowTriggerType,
} from '../types/workflow.types';
import {
  WORKFLOW_RECIPES,
  buildCronExpression,
  graphToReactFlow,
  insertStepInGraph,
  parseWorkflowGraph,
  removeStepFromGraph,
  serializeWorkflowGraph,
  type FlowDirection,
  type WorkflowRecipeTemplate,
} from '../utils/graph-serializer';
import { ChatOpsPanel } from './chatops-panel';
import { NodeConfigDrawer } from './node-config-drawer';
import { StepOutputDrawer } from './step-output-drawer';
import { WorkflowCanvas } from './workflow-canvas';

const INSERTABLE_NODE_TYPES: WorkflowNodeType[] = [
  'GENERATE_CONTENT',
  'GENERATE_VISUAL',
  'QUALITY_CHECK',
  'HUMAN_APPROVAL',
  'PUBLISH',
];

function WorkflowsContent({ scope }: { scope: BrandScope }) {
  const t = useTranslations('workflows');
  const locale = useLocale();
  const searchParams = useSearchParams();
  const urlCampaignId = searchParams.get('campaignId');
  const urlCampaignName = searchParams.get('campaignName');
  const advancedMode = useUiStore((s) => s.advancedMode);

  const [activeTab, setActiveTab] = React.useState<'workflows' | 'chatops'>('workflows');
  const [studioMode, setStudioMode] = React.useState<'builder' | 'trace'>('builder');
  const [flowDirection, setFlowDirection] = React.useState<FlowDirection>('horizontal');
  const [canvasExpanded, setCanvasExpanded] = React.useState(false);
  const [showInspector, setShowInspector] = React.useState(true);
  const [showRecipes, setShowRecipes] = React.useState(true);

  // Builder state
  const [editingDef, setEditingDef] = React.useState<WorkflowDefinitionView | null>(null);
  const [name, setName] = React.useState<string>('');
  const [triggerType, setTriggerType] = React.useState<WorkflowTriggerType>('SCHEDULED');
  const [scheduleFreq, setScheduleFreq] = React.useState<'DAILY' | 'WEEKLY'>('WEEKLY');
  const [scheduleDay, setScheduleDay] = React.useState('1');
  const [scheduleHour, setScheduleHour] = React.useState('8');
  const [cronOverride, setCronOverride] = React.useState('');
  const [graph, setGraph] = React.useState<WorkflowGraphJson>(WORKFLOW_RECIPES[0].graph);
  const [jsonOverride, setJsonOverride] = React.useState('');
  const [selectedNodeId, setSelectedNodeId] = React.useState<string>('__trigger__');
  const [insertTarget, setInsertTarget] = React.useState<{
    afterStepKey: string | null;
    beforeStepKey: string | null;
  } | null>(null);

  // Run Trace state
  const [selectedRunId, setSelectedRunId] = React.useState<string | null>(null);
  const [selectedTraceStepKey, setSelectedTraceStepKey] = React.useState<string>('');

  const definitionsQuery = useWorkflowDefinitions(scope);
  const brandOperationsQuery = useBrandContentOperations(scope);
  const runsQuery = useWorkflowRuns(scope, editingDef?.id);
  const runDetailQuery = useWorkflowRunDetail(scope, selectedRunId);
  const campaignsQuery = useCampaigns(scope);
  const connectionsQuery = useConnections(scope.orgId);

  const campaigns = React.useMemo(
    () => (campaignsQuery.data?.content ?? []).map((c) => ({ id: c.id, name: c.name })),
    [campaignsQuery.data?.content]
  );
  const connections = React.useMemo(
    () =>
      (connectionsQuery.data?.content ?? []).map((c) => ({
        id: c.id,
        displayName: c.displayName,
        connectorCode: c.connectorCode,
        status: c.status,
      })),
    [connectionsQuery.data?.content]
  );

  React.useEffect(() => {
    if (!urlCampaignId) return;
    setName((prev) =>
      prev.trim()
        ? prev
        : urlCampaignName
          ? `${t('recipeWeeklyTitle')} · ${urlCampaignName}`
          : t('recipeWeeklyTitle')
    );
    setGraph((prev) => {
      const firstContentKey = Object.keys(prev.nodes).find(
        (k) => prev.nodes[k].nodeType === 'GENERATE_CONTENT'
      );
      if (!firstContentKey) return prev;
      return {
        ...prev,
        nodes: {
          ...prev.nodes,
          [firstContentKey]: {
            ...prev.nodes[firstContentKey],
            config: {
              ...(prev.nodes[firstContentKey].config ?? {}),
              campaignId: urlCampaignId,
            },
          },
        },
      };
    });
  }, [urlCampaignId, urlCampaignName, t]);

  const createDefMutation = useCreateWorkflowDefinition(scope);
  const updateDefMutation = useUpdateWorkflowDefinition(scope);
  const toggleActiveMutation = useToggleWorkflowActive(scope);
  const startRunMutation = useStartWorkflowRun(scope);
  const pauseMutation = usePauseWorkflowRun(scope);
  const resumeMutation = useResumeWorkflowRun(scope);
  const cancelMutation = useCancelWorkflowRun(scope);

  const definitions = definitionsQuery.data?.items ?? [];
  const runs = runsQuery.data?.items ?? [];

  React.useEffect(() => {
    if (!selectedRunId && runs.length > 0) {
      setSelectedRunId(runs[0].id);
    }
  }, [runs, selectedRunId]);

  const effectiveJson = jsonOverride.trim() || serializeWorkflowGraph(graph);
  const effectiveCron =
    cronOverride.trim() ||
    (triggerType === 'SCHEDULED'
      ? buildCronExpression(scheduleFreq, scheduleDay, scheduleHour)
      : undefined);

  const builderFlow = React.useMemo(
    () =>
      graphToReactFlow(
        graph,
        {
          triggerType,
          scheduleFreq,
          scheduleDay,
          scheduleHour,
          cronExpression: effectiveCron,
        },
        [],
        flowDirection
      ),
    [graph, triggerType, scheduleFreq, scheduleDay, scheduleHour, effectiveCron, flowDirection]
  );

  const traceGraph = React.useMemo(
    () => parseWorkflowGraph(runDetailQuery.data?.definitionSnapshotJson),
    [runDetailQuery.data?.definitionSnapshotJson]
  );

  const traceFlow = React.useMemo(
    () =>
      graphToReactFlow(
        traceGraph,
        {
          triggerType,
          scheduleFreq,
          scheduleDay,
          scheduleHour,
        },
        runDetailQuery.data?.steps ?? [],
        flowDirection
      ),
    [
      traceGraph,
      triggerType,
      scheduleFreq,
      scheduleDay,
      scheduleHour,
      runDetailQuery.data?.steps,
      flowDirection,
    ]
  );

  const applyRecipe = (recipe: WorkflowRecipeTemplate) => {
    setEditingDef(null);
    setStudioMode('builder');
    setJsonOverride('');
    setCronOverride('');
    setTriggerType(recipe.triggerType);
    setScheduleFreq(recipe.scheduleFreq);
    setScheduleDay(recipe.scheduleDay);
    setScheduleHour(recipe.scheduleHour);
    setGraph(recipe.graph);
    setSelectedNodeId('__trigger__');
    setShowInspector(true);
    const titleMap: Record<WorkflowRecipeTemplate['id'], string> = {
      weekly: t('recipeWeeklyTitle'),
      seasonal: t('recipeSeasonalTitle'),
      selfReview: t('recipeSelfReviewTitle'),
      quick: t('recipeQuickTitle'),
    };
    setName(titleMap[recipe.id]);
  };

  const loadDefinitionIntoBuilder = (def: WorkflowDefinitionView) => {
    setEditingDef(def);
    setStudioMode('builder');
    setName(def.name);
    setTriggerType((def.triggerType as WorkflowTriggerType) || 'MANUAL');
    setCronOverride(def.cronExpression ?? '');
    setJsonOverride('');
    setGraph(parseWorkflowGraph(def.definitionJson));
    setSelectedNodeId('__trigger__');
  };

  const handleSaveWorkflow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !effectiveJson.trim()) return;
    try {
      if (editingDef) {
        const updated = await updateDefMutation.mutateAsync({
          defId: editingDef.id,
          definitionJson: effectiveJson,
          expectedLockVersion: editingDef.lockVersion,
        });
        setEditingDef(updated);
      } else {
        const created = await createDefMutation.mutateAsync({
          name: name.trim(),
          triggerType,
          cronExpression: effectiveCron,
          timezone: 'Asia/Ho_Chi_Minh',
          definitionJson: effectiveJson,
        });
        setEditingDef(created);
      }
      setJsonOverride('');
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const handleStartRun = async (defId: string) => {
    try {
      const contentNode = Object.values(graph.nodes).find((n) => n.nodeType === 'GENERATE_CONTENT');
      const campaignId = contentNode?.config?.campaignId || urlCampaignId || undefined;
      const run = await startRunMutation.mutateAsync({ defId, campaignId });
      setSelectedRunId(run.id);
      setStudioMode('trace');
    } catch {
      // Handled globally
    }
  };

  const handleInsertStep = (nodeType: WorkflowNodeType) => {
    if (!insertTarget) return;
    const { graph: nextGraph, newStepKey } = insertStepInGraph(
      graph,
      insertTarget.afterStepKey,
      insertTarget.beforeStepKey,
      nodeType
    );
    setGraph(nextGraph);
    setJsonOverride('');
    setSelectedNodeId(newStepKey);
    setShowInspector(true);
    setInsertTarget(null);
  };

  const handleChangeNodeConfig = (
    stepKey: string,
    nextConfig: WorkflowNodeConfig,
    maxLoopIterations?: number
  ) => {
    setJsonOverride('');
    setGraph((prev) => ({
      ...prev,
      nodes: {
        ...prev.nodes,
        [stepKey]: {
          ...prev.nodes[stepKey],
          config: nextConfig,
          ...(maxLoopIterations ? { maxLoopIterations } : {}),
        },
      },
    }));
  };

  const handleRemoveNode = (stepKey: string) => {
    setJsonOverride('');
    setGraph((prev) => removeStepFromGraph(prev, stepKey));
    setSelectedNodeId('__trigger__');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Workflow className="h-5 w-5 text-[var(--brand-accent)]" />
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {t('title')}
            </h1>
          </div>
          <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setShowRecipes((v) => !v)}
          >
            <Sparkles className="mr-1.5 h-3.5 w-3.5 text-[var(--brand-accent)]" />
            {t('recipesTitle')}
          </Button>
          <Button type="button" size="sm" variant="soft" onClick={() => applyRecipe(WORKFLOW_RECIPES[0])}>
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            {t('newFlowBtn')}
          </Button>
        </div>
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
        <div className="space-y-4">
          {/* Recurring Content Operations Hub (Campaign Content Plans) */}
          {!canvasExpanded && (
            <Card>
              <CardHeader className="py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-sm">
                      <CalendarClock className="h-4 w-4 text-[var(--brand-accent)]" />
                      {locale === 'en'
                        ? 'Recurring Content Operations'
                        : 'Vận hành nội dung định kỳ (Content Plan theo Concept đã duyệt)'}
                    </CardTitle>
                    <CardDescription className="text-xs">
                      {locale === 'en'
                        ? 'Scheduled weekly production from locked Strategy & Concepts — you only QC & approve before publish.'
                        : 'AI tự động viết bài & tạo ảnh theo Strategy và Concept đã duyệt. Bạn chỉ cần QC, duyệt và theo dõi độ tươi Concept.'}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href="/approvals">
                      <Button type="button" size="sm" variant="outline">
                        {locale === 'en' ? 'Approvals Queue' : 'Hàng chờ duyệt'}
                      </Button>
                    </Link>
                    <Link href="/campaigns">
                      <Button type="button" size="sm" variant="soft">
                        {locale === 'en' ? 'Campaigns' : 'Mở Chiến dịch'}
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pb-3">
                {(brandOperationsQuery.data ?? []).length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">
                    {locale === 'en'
                      ? 'No active Content Plans yet. Open a Campaign → select Concepts → create a Content Plan to run recurring production.'
                      : 'Chưa có Content Plan nào đang vận hành. Hãy vào Chiến dịch → duyệt Concept → lập Content Plan để AI tự động sản xuất định kỳ.'}
                  </p>
                ) : (
                  <div className="grid gap-2.5 md:grid-cols-2">
                    {(brandOperationsQuery.data ?? []).slice(0, 6).map((op) => (
                      <div
                        key={op.planId}
                        className="flex flex-col justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="text-xs font-semibold text-[var(--text-primary)]">
                              {op.campaignName} · {op.title}
                            </span>
                            <Badge variant="outline" className="text-[11px]">
                              {op.status}
                            </Badge>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--text-body)]">
                            {op.recurringWeekly && (
                              <Badge variant="mint" className="text-[11px]">
                                {locale === 'en'
                                  ? `Cycle #${op.cycleNumber} · ${op.postsPerWeek}/wk`
                                  : `Chu kỳ #${op.cycleNumber} · ${op.postsPerWeek} bài/tuần`}
                              </Badge>
                            )}
                            <span>
                              {locale === 'en' ? 'Producing' : 'Đang tạo'}: <strong>{op.producingCount}</strong>
                            </span>
                            <span>·</span>
                            <span>
                              {locale === 'en' ? 'Waiting approval' : 'Chờ duyệt'}: <strong>{op.waitingApprovalCount}</strong>
                            </span>
                            <span>·</span>
                            <span>
                              {locale === 'en' ? 'Done' : 'Hoàn tất'}: <strong>{op.completedCount}/{op.totalItems}</strong>
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          {op.conceptHealth?.refreshRecommended ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              {locale === 'en'
                                ? `Concepts low (${op.conceptHealth.freshConceptsCount}/${op.conceptHealth.totalSelectedConcepts} fresh)`
                                : `Cần bổ sung Concept (${op.conceptHealth.freshConceptsCount}/${op.conceptHealth.totalSelectedConcepts} còn mới)`}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {locale === 'en'
                                ? `${op.conceptHealth?.freshConceptsCount ?? 0}/${op.conceptHealth?.totalSelectedConcepts ?? 0} concepts fresh`
                                : `${op.conceptHealth?.freshConceptsCount ?? 0}/${op.conceptHealth?.totalSelectedConcepts ?? 0} concept còn mới`}
                            </span>
                          )}
                          <Link href={`/campaigns/${op.campaignId}`}>
                            <Button type="button" size="sm" variant="ghost" className="h-7 px-2 text-[11px]">
                              {locale === 'en' ? 'Open Content Plan' : 'Mở Content Plan'}
                            </Button>
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Collapsible 1-Click Recipe Templates */}
          {showRecipes && !canvasExpanded && (
            <Card>
              <CardHeader className="py-3">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Sparkles className="h-4 w-4 text-[var(--brand-accent)]" />
                  {t('recipesTitle')}
                </CardTitle>
                <CardDescription className="text-xs">{t('recipesSubtitle')}</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-2.5 pb-3 md:grid-cols-4">
                {WORKFLOW_RECIPES.map((rec) => {
                  const titleKey =
                    rec.id === 'weekly'
                      ? 'recipeWeeklyTitle'
                      : rec.id === 'seasonal'
                        ? 'recipeSeasonalTitle'
                        : rec.id === 'selfReview'
                          ? 'recipeSelfReviewTitle'
                          : 'recipeQuickTitle';
                  const descKey =
                    rec.id === 'weekly'
                      ? 'recipeWeeklyDesc'
                      : rec.id === 'seasonal'
                        ? 'recipeSeasonalDesc'
                        : rec.id === 'selfReview'
                          ? 'recipeSelfReviewDesc'
                          : 'recipeQuickDesc';
                  return (
                    <div
                      key={rec.id}
                      className="flex flex-col justify-between gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5"
                    >
                      <div className="space-y-0.5">
                        <p className="text-xs font-semibold text-[var(--text-primary)]">{t(titleKey)}</p>
                        <p className="text-[11px] leading-snug text-[var(--text-body)]">{t(descKey)}</p>
                      </div>
                      <Button
                        type="button"
                        variant="soft"
                        size="sm"
                        onClick={() => applyRecipe(rec)}
                        className="h-7 w-fit text-[11px]"
                      >
                        {t('useRecipeBtn')}
                      </Button>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}

          {/* Compact Horizontal Bar for Saved Workflows (frees full horizontal space for Canvas) */}
          {!canvasExpanded && (
            <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-semibold text-[var(--text-primary)] shrink-0">
                  {t('definitionsTitle')}:
                </span>
                {definitions.length === 0 ? (
                  <span className="text-xs text-[var(--text-muted)]">{t('definitionsEmpty')}</span>
                ) : (
                  <div className="flex flex-1 flex-wrap items-center gap-2">
                    {definitions.map((def) => {
                      const isSelected = editingDef?.id === def.id;
                      return (
                        <div
                          key={def.id}
                          onClick={() => loadDefinitionIntoBuilder(def)}
                          className={`flex items-center gap-2 rounded-[10px] border px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                            isSelected
                              ? 'border-[var(--brand-primary)] bg-[var(--bg-elevated)]'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-elevated)]/60'
                          }`}
                        >
                          <span className="font-semibold text-[var(--text-primary)]">{def.name}</span>
                          <span className="text-[11px] text-[var(--text-muted)]">
                            {humanizeWorkflowTrigger(def.triggerType, locale)} · v{def.activeVersionNo}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void toggleActiveMutation.mutateAsync({
                                defId: def.id,
                                active: !def.active,
                              });
                            }}
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                              def.active
                                ? 'bg-emerald-500/15 text-emerald-700'
                                : 'bg-zinc-500/15 text-zinc-600'
                            }`}
                          >
                            {def.active ? t('activeBadge') : t('inactiveBadge')}
                          </button>
                          <Button
                            type="button"
                            size="sm"
                            variant="soft"
                            onClick={(e) => {
                              e.stopPropagation();
                              void handleStartRun(def.id);
                            }}
                            disabled={startRunMutation.isPending || !def.active}
                            className="h-6 px-2 text-[11px]"
                          >
                            <Play className="mr-1 h-3 w-3" />
                            {t('startRunBtn')}
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Spacious 2-Pane Studio (Canvas 75-100% + Collapsible Inspector Drawer) */}
          <div
            className={`grid gap-4 ${
              showInspector ? 'lg:grid-cols-[1fr_320px]' : 'grid-cols-1'
            }`}
          >
            {/* Main Canvas Area */}
            <div className="min-w-0 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex gap-1 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
                    <button
                      type="button"
                      onClick={() => setStudioMode('builder')}
                      className={`flex items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                        studioMode === 'builder'
                          ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                          : 'text-[var(--text-body)]'
                      }`}
                    >
                      <GitBranch className="h-3.5 w-3.5" />
                      {t('builderTab')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setStudioMode('trace')}
                      className={`flex items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                        studioMode === 'trace'
                          ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                          : 'text-[var(--text-body)]'
                      }`}
                    >
                      <Activity className="h-3.5 w-3.5" />
                      {t('traceTab')}
                    </button>
                  </div>

                  {/* Canvas View Controls */}
                  <div className="flex items-center gap-1 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
                    <button
                      type="button"
                      onClick={() =>
                        setFlowDirection((d) => (d === 'horizontal' ? 'vertical' : 'horizontal'))
                      }
                      className="flex items-center gap-1 rounded-[8px] px-2.5 py-1.5 text-xs font-medium text-[var(--text-body)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                      title="Đổi hướng sơ đồ Ngang / Dọc"
                    >
                      {flowDirection === 'horizontal' ? (
                        <ArrowLeftRight className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowDownUp className="h-3.5 w-3.5" />
                      )}
                      <span>{flowDirection === 'horizontal' ? 'Ngang' : 'Dọc'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCanvasExpanded((v) => !v)}
                      className="flex items-center gap-1 rounded-[8px] px-2.5 py-1.5 text-xs font-medium text-[var(--text-body)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                      title={canvasExpanded ? 'Thu gọn' : 'Mở rộng toàn màn hình'}
                    >
                      {canvasExpanded ? (
                        <Minimize2 className="h-3.5 w-3.5" />
                      ) : (
                        <Maximize2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowInspector((v) => !v)}
                      className="flex items-center gap-1 rounded-[8px] px-2.5 py-1.5 text-xs font-medium text-[var(--text-body)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                      title={showInspector ? 'Ẩn bảng cấu hình' : 'Hiện bảng cấu hình'}
                    >
                      {showInspector ? (
                        <PanelRightClose className="h-3.5 w-3.5" />
                      ) : (
                        <PanelRightOpen className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {studioMode === 'builder' && (
                  <form onSubmit={(e) => void handleSaveWorkflow(e)} className="flex items-center gap-2">
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t('create.namePlaceholder')}
                      className="h-9 w-[240px] text-xs"
                      required
                    />
                    <Button
                      type="submit"
                      size="sm"
                      disabled={createDefMutation.isPending || updateDefMutation.isPending}
                    >
                      <Save className="mr-1.5 h-3.5 w-3.5" />
                      {editingDef ? t('updateFlowBtn') : t('create.submitBtn')}
                    </Button>
                  </form>
                )}
              </div>

              {studioMode === 'builder' && insertTarget && (
                <div className="flex flex-wrap items-center gap-2 rounded-[12px] border border-[var(--brand-accent)]/40 bg-[var(--bg-surface)] p-2.5 text-xs">
                  <span className="font-semibold text-[var(--text-primary)]">
                    {t('canvas.insertStepPrompt')}
                  </span>
                  {INSERTABLE_NODE_TYPES.map((nt) => (
                    <Button
                      key={nt}
                      type="button"
                      size="sm"
                      variant="soft"
                      onClick={() => handleInsertStep(nt)}
                      className="h-7 text-[11px]"
                    >
                      {t(`nodeTypes.${nt}`)}
                    </Button>
                  ))}
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setInsertTarget(null)}
                    className="h-7 text-[11px]"
                  >
                    ✕
                  </Button>
                </div>
              )}

              {studioMode === 'builder' ? (
                <WorkflowCanvas
                  nodes={builderFlow.nodes}
                  edges={builderFlow.edges}
                  direction={flowDirection}
                  expanded={canvasExpanded}
                  onSelectNode={(nodeId) => {
                    setSelectedNodeId(nodeId);
                    setShowInspector(true);
                  }}
                  onInsertStep={(afterStepKey, beforeStepKey) =>
                    setInsertTarget({ afterStepKey, beforeStepKey })
                  }
                />
              ) : (
                <div className="space-y-3">
                  {/* Run selector strip */}
                  <div className="flex flex-wrap items-center gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                    {runs.length === 0 ? (
                      <p className="text-xs text-[var(--text-muted)]">{t('runsEmpty')}</p>
                    ) : (
                      runs.slice(0, 6).map((run) => (
                        <button
                          key={run.id}
                          type="button"
                          onClick={() => setSelectedRunId(run.id)}
                          className={`flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1 text-xs cursor-pointer ${
                            selectedRunId === run.id
                              ? 'border-[var(--brand-primary)] bg-[var(--bg-elevated)] font-semibold'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                          }`}
                        >
                          <Badge variant="outline">
                            {humanizeWorkflowRunStatus(run.status, locale)}
                          </Badge>
                          <span className="text-[11px] text-[var(--text-muted)]">
                            {t('stepCount', { count: run.transitionCount })}
                          </span>
                        </button>
                      ))
                    )}

                    {runDetailQuery.data?.run && (
                      <div className="ml-auto flex gap-1.5">
                        {runDetailQuery.data.run.status === 'RUNNING' && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => void pauseMutation.mutateAsync(runDetailQuery.data!.run.id)}
                          >
                            <Pause className="mr-1 h-3 w-3" />
                            {t('pauseBtn')}
                          </Button>
                        )}
                        {(runDetailQuery.data.run.status === 'PAUSED' ||
                          runDetailQuery.data.run.status === 'PAUSE_REQUESTED') && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => void resumeMutation.mutateAsync(runDetailQuery.data!.run.id)}
                          >
                            <Play className="mr-1 h-3 w-3" />
                            {t('resumeBtn')}
                          </Button>
                        )}
                        {!['COMPLETED', 'FAILED', 'CANCELLED'].includes(runDetailQuery.data.run.status) && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => void cancelMutation.mutateAsync(runDetailQuery.data!.run.id)}
                          >
                            <Square className="mr-1 h-3 w-3" />
                            {t('cancelBtn')}
                          </Button>
                        )}
                      </div>
                    )}
                  </div>

                  <WorkflowCanvas
                    nodes={traceFlow.nodes}
                    edges={traceFlow.edges}
                    direction={flowDirection}
                    expanded={canvasExpanded}
                    readOnly
                    onSelectNode={(nodeId) => {
                      if (nodeId !== '__trigger__') {
                        setSelectedTraceStepKey(nodeId);
                        setShowInspector(true);
                      }
                    }}
                  />
                </div>
              )}
            </div>

            {/* Right Contextual Drawer */}
            {showInspector && (
              <div>
                {studioMode === 'builder' ? (
                  <NodeConfigDrawer
                    selectedNodeId={selectedNodeId}
                    triggerType={triggerType}
                    scheduleFreq={scheduleFreq}
                    scheduleDay={scheduleDay}
                    scheduleHour={scheduleHour}
                    cronOverride={cronOverride}
                    graph={graph}
                    jsonOverride={jsonOverride}
                    advancedMode={advancedMode}
                    campaigns={campaigns}
                    connections={connections}
                    onChangeTriggerType={setTriggerType}
                    onChangeScheduleFreq={setScheduleFreq}
                    onChangeScheduleDay={setScheduleDay}
                    onChangeScheduleHour={setScheduleHour}
                    onChangeCronOverride={setCronOverride}
                    onChangeNodeConfig={handleChangeNodeConfig}
                    onRemoveNode={handleRemoveNode}
                    onChangeJsonOverride={setJsonOverride}
                  />
                ) : (
                  <StepOutputDrawer
                    selectedStepKey={selectedTraceStepKey}
                    steps={runDetailQuery.data?.steps ?? []}
                    runContextJson={runDetailQuery.data?.contextJson}
                  />
                )}
              </div>
            )}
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
    <BrandSelectionGuard
      orgId={activeOrgId}
      workspaceId={activeWorkspaceId}
      brandId={activeBrandId}
    >
      {(scope) => <WorkflowsContent scope={scope} />}
    </BrandSelectionGuard>
  );
}
