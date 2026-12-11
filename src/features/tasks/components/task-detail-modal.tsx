'use client';

import * as React from 'react';
import { Link2, MessageSquare, Paperclip, RotateCcw, UserCheck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useAssets } from '@/features/assets/hooks/use-assets';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import {
  humanizeAssigneeType,
  humanizeTaskStatus,
  humanizeTaskType,
} from '@/lib/i18n/human-labels';
import { useUiStore } from '@/stores/ui.store';
import {
  useAddTaskAttachment,
  useAddTaskComment,
  useAddTaskDependency,
  useReassignTask,
  useRetryTask,
  useTransitionTaskStatus,
} from '../hooks/use-tasks';
import type {
  MediaTaskComment,
  MediaTaskStatus,
  MediaTaskView,
  TaskAssigneeType,
} from '../types/task.types';

export function TaskDetailModal({
  scope,
  task,
  allTasks = [],
  open,
  onOpenChange,
}: {
  scope: BrandScope;
  task: MediaTaskView;
  allTasks?: MediaTaskView[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations('tasks.detail');
  const locale = useLocale();
  const advancedMode = useUiStore((s) => s.advancedMode);

  const [status, setStatus] = React.useState<MediaTaskStatus>(task.status as MediaTaskStatus);
  const [assigneeType, setAssigneeType] = React.useState<TaskAssigneeType>(
    task.assigneeType as TaskAssigneeType
  );
  const [assigneeId, setAssigneeId] = React.useState(task.assigneeId ?? '');
  const [dependsOnId, setDependsOnId] = React.useState('');
  const [commentBody, setCommentBody] = React.useState('');
  const [comments, setComments] = React.useState<MediaTaskComment[]>([]);
  const [assetId, setAssetId] = React.useState('');
  const [assetVersionNo, setAssetVersionNo] = React.useState(1);

  const assetsQuery = useAssets(scope, { page: 0, size: 50 });
  const assets = assetsQuery.data?.content ?? [];
  const effectiveAssetId = assetId || assets[0]?.id || '';
  const otherTasks = allTasks.filter((other) => other.id !== task.id);

  const transitionMutation = useTransitionTaskStatus(scope);
  const reassignMutation = useReassignTask(scope);
  const retryMutation = useRetryTask(scope);
  const depMutation = useAddTaskDependency(scope);
  const commentMutation = useAddTaskComment(scope);
  const attachMutation = useAddTaskAttachment(scope);

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentBody.trim()) return;
    try {
      const created = await commentMutation.mutateAsync({
        taskId: task.id,
        body: commentBody.trim(),
      });
      setComments((prev) => [created, ...prev]);
      setCommentBody('');
    } catch {
      // Handled globally via QueryProvider MutationCache
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader>
        <div className="flex flex-wrap items-center gap-2 pr-6">
          <DialogTitle className="truncate">{task.title}</DialogTitle>
          <Badge variant="outline" className="text-[11px]">
            {humanizeTaskType(task.taskType, locale)}
          </Badge>
        </div>
        <DialogDescription className="text-xs">
          {humanizeTaskStatus(task.status, locale)} · {humanizeAssigneeType(task.assigneeType, locale)}
          {advancedMode ? ` · ${task.id}` : ''}
        </DialogDescription>
      </DialogHeader>

      <div className="mt-4 max-h-[70vh] space-y-4 overflow-y-auto pr-1 text-xs">
        {task.description && <p className="text-[var(--text-body)]">{task.description}</p>}

        {/* Status Transition */}
        <div className="flex flex-wrap items-center gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as MediaTaskStatus)}
            aria-label={t('statusLabel')}
            className="h-9 flex-1 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs"
          >
            <option value="TODO">{humanizeTaskStatus('TODO', locale)}</option>
            <option value="IN_PROGRESS">{humanizeTaskStatus('IN_PROGRESS', locale)}</option>
            <option value="WAITING_APPROVAL">
              {humanizeTaskStatus('WAITING_APPROVAL', locale)}
            </option>
            <option value="BLOCKED">{humanizeTaskStatus('BLOCKED', locale)}</option>
            <option value="DONE">{humanizeTaskStatus('DONE', locale)}</option>
            <option value="FAILED">{humanizeTaskStatus('FAILED', locale)}</option>
            <option value="CANCELLED">{humanizeTaskStatus('CANCELLED', locale)}</option>
          </select>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={transitionMutation.isPending}
            onClick={() =>
              transitionMutation.mutate({
                taskId: task.id,
                targetStatus: status,
                expectedLockVersion: task.lockVersion,
              })
            }
          >
            {t('updateStatusBtn')}
          </Button>
          {task.status === 'FAILED' && (
            <Button
              type="button"
              variant="soft"
              size="sm"
              disabled={retryMutation.isPending}
              onClick={() => retryMutation.mutate(task.id)}
            >
              <RotateCcw className="mr-1 h-3.5 w-3.5" />
              {t('retryBtn')}
            </Button>
          )}
        </div>

        {/* Assignee */}
        <div className="flex flex-wrap items-center gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
          <select
            value={assigneeType}
            onChange={(e) => setAssigneeType(e.target.value as TaskAssigneeType)}
            aria-label={t('assigneeTypeLabel')}
            className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs"
          >
            <option value="USER">{humanizeAssigneeType('USER', locale)}</option>
            <option value="AI_AGENT">{humanizeAssigneeType('AI_AGENT', locale)}</option>
          </select>
          {assigneeType === 'USER' ? (
            <Input
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              placeholder={t('assigneeIdPlaceholder')}
              className="h-9 flex-1 text-xs"
            />
          ) : (
            <span className="flex-1 text-[11px] text-[var(--text-muted)]">{t('autoAiHint')}</span>
          )}
          <Button
            type="button"
            variant="soft"
            size="sm"
            disabled={reassignMutation.isPending}
            onClick={() =>
              reassignMutation.mutate({
                taskId: task.id,
                assigneeType,
                assigneeId: assigneeType === 'USER' ? assigneeId.trim() || undefined : undefined,
                expectedLockVersion: task.lockVersion,
              })
            }
          >
            <UserCheck className="mr-1 h-3.5 w-3.5" />
            {t('reassignBtn')}
          </Button>
        </div>

        {/* Prerequisite Task (replaces raw Depends on Task ID) */}
        {(otherTasks.length > 0 || advancedMode) && (
          <div className="flex items-center gap-2">
            {otherTasks.length > 0 ? (
              <select
                value={dependsOnId}
                onChange={(e) => setDependsOnId(e.target.value)}
                aria-label={t('dependencyPlaceholder')}
                className="h-9 flex-1 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
              >
                <option value="">{t('noDependency')}</option>
                {otherTasks.map((other) => (
                  <option key={other.id} value={other.id}>
                    {other.title} ({humanizeTaskStatus(other.status, locale)})
                  </option>
                ))}
              </select>
            ) : (
              <Input
                value={dependsOnId}
                onChange={(e) => setDependsOnId(e.target.value)}
                placeholder={t('dependencyPlaceholder')}
                className="h-9 flex-1 font-mono text-xs"
              />
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!dependsOnId.trim() || depMutation.isPending}
              onClick={() =>
                depMutation.mutate(
                  {
                    taskId: task.id,
                    dependsOnTaskId: dependsOnId.trim(),
                  },
                  {
                    onSuccess: () => setDependsOnId(''),
                  }
                )
              }
            >
              <Link2 className="mr-1 h-3.5 w-3.5" />
              {t('addDepBtn')}
            </Button>
          </div>
        )}

        {/* Attachment */}
        {(assets.length > 0 || advancedMode) && (
          <div className="flex flex-wrap items-center gap-2">
            {assets.length > 0 ? (
              <select
                value={effectiveAssetId}
                onChange={(e) => setAssetId(e.target.value)}
                aria-label={t('assetLabel')}
                className="h-9 flex-1 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs"
              >
                {assets.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title}
                  </option>
                ))}
              </select>
            ) : (
              <Input
                value={assetId}
                onChange={(e) => setAssetId(e.target.value)}
                placeholder={t('assetIdPlaceholder')}
                className="h-9 flex-1 font-mono text-xs"
              />
            )}
            {advancedMode && (
              <Input
                type="number"
                min={1}
                value={assetVersionNo}
                onChange={(e) => setAssetVersionNo(Math.max(1, Number(e.target.value) || 1))}
                className="h-9 w-20 text-xs"
              />
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!effectiveAssetId || attachMutation.isPending}
              onClick={() =>
                attachMutation.mutate({
                  taskId: task.id,
                  assetId: effectiveAssetId,
                  assetVersionNo,
                })
              }
            >
              <Paperclip className="mr-1 h-3.5 w-3.5" />
              {t('attachBtn')}
            </Button>
          </div>
        )}

        {/* Comments */}
        <form onSubmit={(e) => void handleComment(e)} className="space-y-2">
          <div className="flex gap-2">
            <Input
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              placeholder={t('commentPlaceholder')}
              className="h-9 flex-1 text-xs"
            />
            <Button
              type="submit"
              variant="soft"
              size="sm"
              disabled={!commentBody.trim() || commentMutation.isPending}
            >
              <MessageSquare className="mr-1 h-3.5 w-3.5" />
              {t('commentBtn')}
            </Button>
          </div>
          {comments.map((c) => (
            <div
              key={c.id}
              className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2"
            >
              <p className="text-[var(--text-primary)]">{c.body}</p>
            </div>
          ))}
        </form>
      </div>
    </Dialog>
  );
}
