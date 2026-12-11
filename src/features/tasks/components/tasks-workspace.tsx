'use client';

import * as React from 'react';
import { KanbanSquare, LayoutList, Plus, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { BrandSelectionGuard } from '@/features/brand-brain/components/provenance-badge';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { useCampaigns } from '@/features/campaigns/hooks/use-campaigns';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import {
  humanizeAssigneeType,
  humanizeTaskStatus,
  humanizeTaskType,
} from '@/lib/i18n/human-labels';
import { useCreateTask, useRetryTask, useTasks } from '../hooks/use-tasks';
import type {
  MediaTaskStatus,
  MediaTaskType,
  MediaTaskView,
  TaskAssigneeType,
} from '../types/task.types';
import { DecomposeBriefCard } from './decompose-brief-card';
import { TaskDetailModal } from './task-detail-modal';

function getTaskStatusVariant(status: string): 'mint' | 'apricot' | 'outline' {
  if (status === 'DONE') return 'mint';
  if (status === 'IN_PROGRESS' || status === 'WAITING_APPROVAL') return 'apricot';
  return 'outline';
}

const BOARD_COLUMNS: Array<{ key: string; statuses: string[]; labelStatus: string }> = [
  { key: 'todo', statuses: ['TODO'], labelStatus: 'TODO' },
  { key: 'inProgress', statuses: ['IN_PROGRESS', 'BLOCKED'], labelStatus: 'IN_PROGRESS' },
  { key: 'review', statuses: ['WAITING_APPROVAL'], labelStatus: 'WAITING_APPROVAL' },
  { key: 'done', statuses: ['DONE'], labelStatus: 'DONE' },
];

function TasksContent({ scope }: { scope: BrandScope }) {
  const t = useTranslations('tasks');
  const locale = useLocale();
  const campaignsQuery = useCampaigns(scope);
  const campaigns = campaignsQuery.data?.content ?? [];

  const [selectedCampaignId, setSelectedCampaignId] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<MediaTaskStatus | ''>('');
  const [viewMode, setViewMode] = React.useState<'list' | 'board'>('list');
  const [showCreate, setShowCreate] = React.useState(false);
  const [title, setTitle] = React.useState('');
  const [taskType, setTaskType] = React.useState<MediaTaskType>('COPYWRITING');
  const [assigneeType, setAssigneeType] = React.useState<TaskAssigneeType>('USER');
  const [selectedTask, setSelectedTask] = React.useState<MediaTaskView | null>(null);

  const effectiveCampaignId = selectedCampaignId || campaigns[0]?.id || '';
  const tasksQuery = useTasks(scope, { status: statusFilter, page: 0, size: 50 });
  const createMutation = useCreateTask(scope);
  const retryMutation = useRetryTask(scope);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveCampaignId || !title.trim()) return;
    try {
      await createMutation.mutateAsync({
        campaignId: effectiveCampaignId,
        title: title.trim(),
        taskType,
        assigneeType,
      });
      setTitle('');
      setShowCreate(false);
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  const tasks = tasksQuery.data?.content ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <KanbanSquare className="h-5 w-5 text-[var(--brand-accent)]" />
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {t('title')}
            </h1>
          </div>
          <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
        </div>

        <Button
          type="button"
          variant="soft"
          size="sm"
          onClick={() => setShowCreate((prev) => !prev)}
        >
          <Plus className="mr-1.5 h-3.5 w-3.5" />
          {t('createBtn')}
        </Button>
      </div>

      <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
        <DecomposeBriefCard
          scope={scope}
          selectedCampaignId={effectiveCampaignId}
          onSelectCampaign={setSelectedCampaignId}
        />

        <div className="space-y-4">
          {showCreate && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">{t('createTitle')}</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={(e) => void handleCreate(e)} className="grid gap-2 sm:grid-cols-4">
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={t('titlePlaceholder')}
                    className="h-9 text-xs sm:col-span-2"
                    required
                  />
                  <select
                    value={taskType}
                    onChange={(e) => setTaskType(e.target.value as MediaTaskType)}
                    aria-label={t('typeLabel')}
                    className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs"
                  >
                    <option value="COPYWRITING">{humanizeTaskType('COPYWRITING', locale)}</option>
                    <option value="IMAGE_GEN">{humanizeTaskType('IMAGE_GEN', locale)}</option>
                    <option value="VIDEO_GEN">{humanizeTaskType('VIDEO_GEN', locale)}</option>
                    <option value="QC_REVIEW">{humanizeTaskType('QC_REVIEW', locale)}</option>
                    <option value="PUBLISHING">{humanizeTaskType('PUBLISHING', locale)}</option>
                  </select>
                  <select
                    value={assigneeType}
                    onChange={(e) => setAssigneeType(e.target.value as TaskAssigneeType)}
                    aria-label={t('assigneeLabel')}
                    className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs"
                  >
                    <option value="USER">{humanizeAssigneeType('USER', locale)}</option>
                    <option value="AI_AGENT">{humanizeAssigneeType('AI_AGENT', locale)}</option>
                  </select>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={!effectiveCampaignId || createMutation.isPending}
                    className="sm:col-span-4 sm:w-fit"
                  >
                    {t('saveBtn')}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardContent className="flex flex-wrap items-center justify-between gap-3 p-3">
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                {t('listTitle')} ({tasks.length})
              </span>
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    title={t('viewList')}
                    className={`inline-flex items-center gap-1 rounded-[8px] px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                      viewMode === 'list'
                        ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    <LayoutList className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{t('viewList')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('board')}
                    title={t('viewBoard')}
                    className={`inline-flex items-center gap-1 rounded-[8px] px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                      viewMode === 'board'
                        ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    <KanbanSquare className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{t('viewBoard')}</span>
                  </button>
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as MediaTaskStatus | '')}
                  aria-label={t('statusFilterLabel')}
                  className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
                >
                  <option value="">{t('allStatuses')}</option>
                  <option value="TODO">{humanizeTaskStatus('TODO', locale)}</option>
                  <option value="IN_PROGRESS">{humanizeTaskStatus('IN_PROGRESS', locale)}</option>
                  <option value="WAITING_APPROVAL">
                    {humanizeTaskStatus('WAITING_APPROVAL', locale)}
                  </option>
                  <option value="BLOCKED">{humanizeTaskStatus('BLOCKED', locale)}</option>
                  <option value="DONE">{humanizeTaskStatus('DONE', locale)}</option>
                  <option value="FAILED">{humanizeTaskStatus('FAILED', locale)}</option>
                </select>
              </div>
            </CardContent>
          </Card>

          {tasksQuery.isLoading ? (
            <LoadingSpinner text={t('loading')} />
          ) : tasks.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-xs text-[var(--text-muted)]">
                {t('empty')}
              </CardContent>
            </Card>
          ) : viewMode === 'board' ? (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {BOARD_COLUMNS.map((col) => {
                const colTasks = tasks.filter((tk) => col.statuses.includes(tk.status));
                return (
                  <div
                    key={col.key}
                    className="space-y-2 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-primary)]">
                      <span>{humanizeTaskStatus(col.labelStatus, locale)}</span>
                      <Badge variant="outline" className="text-[10px]">
                        {colTasks.length}
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      {colTasks.map((task) => (
                        <button
                          key={task.id}
                          type="button"
                          onClick={() => setSelectedTask(task)}
                          className="w-full rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-left transition-colors hover:bg-[var(--bg-elevated)] cursor-pointer"
                        >
                          <p className="text-xs font-semibold text-[var(--text-primary)]">
                            {task.title}
                          </p>
                          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                            {humanizeTaskType(task.taskType, locale)} ·{' '}
                            {humanizeAssigneeType(task.assigneeType, locale)}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2.5">
              {tasks.map((task) => (
                <Card key={task.id}>
                  <CardContent className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-center">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-semibold text-[var(--text-primary)]">
                          {task.title}
                        </span>
                        <Badge variant={getTaskStatusVariant(task.status)}>
                          {humanizeTaskStatus(task.status, locale)}
                        </Badge>
                        <Badge variant="outline" className="text-[11px]">
                          {humanizeTaskType(task.taskType, locale)}
                        </Badge>
                        <Badge variant="outline" className="text-[11px]">
                          {humanizeAssigneeType(task.assigneeType, locale)}
                        </Badge>
                      </div>
                      {task.blockedReason && (
                        <p className="text-xs text-rose-600 dark:text-rose-400">
                          {task.blockedReason}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {task.status === 'FAILED' && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={retryMutation.isPending}
                          onClick={() => retryMutation.mutate(task.id)}
                        >
                          <RotateCcw className="mr-1 h-3.5 w-3.5" />
                          {t('detail.retryBtn')}
                        </Button>
                      )}
                      <Button
                        type="button"
                        variant="soft"
                        size="sm"
                        onClick={() => setSelectedTask(task)}
                      >
                        <SlidersHorizontal className="mr-1 h-3.5 w-3.5" />
                        {t('inspectBtn')}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedTask && (
        <TaskDetailModal
          key={`${selectedTask.id}-${selectedTask.lockVersion}`}
          scope={scope}
          task={selectedTask}
          allTasks={tasks}
          open={Boolean(selectedTask)}
          onOpenChange={(isOpen) => {
            if (!isOpen) setSelectedTask(null);
          }}
        />
      )}
    </div>
  );
}

export function TasksWorkspace() {
  const { activeOrgId, activeWorkspaceId, activeBrandId } = useTenantContext();

  return (
    <BrandSelectionGuard orgId={activeOrgId} workspaceId={activeWorkspaceId} brandId={activeBrandId}>
      {(scope) => <TasksContent scope={scope} />}
    </BrandSelectionGuard>
  );
}
