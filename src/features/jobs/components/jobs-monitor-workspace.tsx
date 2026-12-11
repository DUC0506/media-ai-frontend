'use client';

import * as React from 'react';
import { AlertTriangle, Eye, ListChecks, RefreshCw, RotateCcw, XCircle } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { OrgSettingsNav } from '@/features/settings/components/org-settings-nav';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { humanizeJobStatus, humanizeJobType } from '@/lib/i18n/human-labels';
import { useUiStore } from '@/stores/ui.store';
import {
  useCancelJob,
  useDeadLetters,
  useJobs,
  useRequeueJob,
} from '../hooks/use-jobs';
import { IN_FLIGHT_JOB_STATUSES, type JobStatus } from '../types/job.types';
import { JobDetailModal } from './job-detail-modal';

function getJobStatusVariant(status: string): 'mint' | 'apricot' | 'outline' {
  if (status === 'SUCCEEDED') return 'mint';
  if (IN_FLIGHT_JOB_STATUSES.has(status)) return 'apricot';
  return 'outline';
}

export function JobsMonitorWorkspace() {
  const t = useTranslations('jobs');
  const locale = useLocale();
  const advancedMode = useUiStore((s) => s.advancedMode);
  const { activeOrgId, isLoading: tenantLoading } = useTenantContext();

  const [activeTab, setActiveTab] = React.useState<'jobs' | 'deadLetters'>('jobs');
  const [statusFilter, setStatusFilter] = React.useState<JobStatus | ''>('');
  const [jobTypeFilter, setJobTypeFilter] = React.useState('');
  const [jobsPage, setJobsPage] = React.useState(0);
  const [deadLetterPage, setDeadLetterPage] = React.useState(0);
  const [inspectJobId, setInspectJobId] = React.useState<string | null>(null);

  const jobsQuery = useJobs(activeOrgId, {
    status: statusFilter,
    jobType: jobTypeFilter,
    page: jobsPage,
    size: 20,
  });
  const deadLettersQuery = useDeadLetters(activeOrgId, deadLetterPage);
  const cancelMutation = useCancelJob(activeOrgId);
  const requeueMutation = useRequeueJob(activeOrgId);

  if (tenantLoading) {
    return <LoadingSpinner text={t('loading')} />;
  }

  if (!activeOrgId) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-sm text-[var(--text-muted)]">
          {t('noOrg')}
        </CardContent>
      </Card>
    );
  }

  const jobs = jobsQuery.data?.content ?? [];
  const deadLetters = deadLettersQuery.data?.content ?? [];
  const deadLetterCount = deadLettersQuery.data?.totalElements ?? deadLetters.length;
  const hasInFlight = jobs.some((j) => IN_FLIGHT_JOB_STATUSES.has(j.status));

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ListChecks className="h-5 w-5 text-[var(--brand-accent)]" />
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {t('title')}
            </h1>
            {hasInFlight && <Badge variant="apricot">{t('livePolling')}</Badge>}
          </div>
          <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            void jobsQuery.refetch();
            void deadLettersQuery.refetch();
          }}
        >
          <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
          {t('refreshBtn')}
        </Button>
      </div>

      <OrgSettingsNav />

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[var(--border-subtle)] pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('jobs')}
          className={`rounded-[10px] px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === 'jobs'
              ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
              : 'text-[var(--text-body)] hover:bg-[var(--bg-elevated)]'
          }`}
        >
          {t('tabs.jobs')}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('deadLetters')}
          className={`inline-flex items-center gap-2 rounded-[10px] px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === 'deadLetters'
              ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
              : 'text-[var(--text-body)] hover:bg-[var(--bg-elevated)]'
          }`}
        >
          <span>{t('tabs.deadLetters')}</span>
          {deadLetterCount > 0 && (
            <Badge variant="apricot" className="font-mono text-[10px]">
              {deadLetterCount}
            </Badge>
          )}
        </button>
      </div>

      {activeTab === 'jobs' && (
        <div className="space-y-4">
          <Card>
            <CardContent className="flex flex-wrap items-center gap-3 p-3">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as JobStatus | '');
                  setJobsPage(0);
                }}
                aria-label={t('filters.statusLabel')}
                className="h-9 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)]"
              >
                <option value="">{t('filters.allStatuses')}</option>
                <option value="QUEUED">{humanizeJobStatus('QUEUED', locale)}</option>
                <option value="RUNNING">{humanizeJobStatus('RUNNING', locale)}</option>
                <option value="RETRY_SCHEDULED">
                  {humanizeJobStatus('RETRY_SCHEDULED', locale)}
                </option>
                <option value="SUCCEEDED">{humanizeJobStatus('SUCCEEDED', locale)}</option>
                <option value="TIMED_OUT">{humanizeJobStatus('TIMED_OUT', locale)}</option>
                <option value="CANCELLED">{humanizeJobStatus('CANCELLED', locale)}</option>
                <option value="DEAD_LETTERED">{humanizeJobStatus('DEAD_LETTERED', locale)}</option>
              </select>

              <Input
                value={jobTypeFilter}
                onChange={(e) => {
                  setJobTypeFilter(e.target.value);
                  setJobsPage(0);
                }}
                placeholder={t('filters.jobTypePlaceholder')}
                className="h-9 max-w-xs text-xs"
                aria-label={t('filters.jobTypePlaceholder')}
              />
            </CardContent>
          </Card>

          {jobsQuery.isLoading ? (
            <LoadingSpinner text={t('loading')} />
          ) : jobs.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{t('emptyJobsTitle')}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{t('emptyJobsDesc')}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="overflow-x-auto rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] uppercase text-[var(--text-muted)]">
                  <tr>
                    <th className="px-4 py-3">{t('table.jobType')}</th>
                    <th className="px-4 py-3">{t('table.status')}</th>
                    <th className="px-4 py-3">{t('table.attempts')}</th>
                    <th className="px-4 py-3">{t('table.credits')}</th>
                    <th className="px-4 py-3">{t('table.error')}</th>
                    <th className="px-4 py-3 text-right">{t('table.actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {jobs.map((job) => {
                    const isInFlight = IN_FLIGHT_JOB_STATUSES.has(job.status);
                    return (
                      <tr key={job.id} className="hover:bg-[var(--bg-elevated)]/50">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[var(--text-primary)]">
                            {humanizeJobType(job.jobType, locale)}
                          </p>
                          {advancedMode && (
                            <p className="font-mono text-[10px] text-[var(--text-muted)]">
                              {job.id}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={getJobStatusVariant(job.status)}>
                            {humanizeJobStatus(job.status, locale)}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          {job.attemptCount}/{job.maxAttempts}
                        </td>
                        <td className="px-4 py-3">
                          {job.actualCredits ?? job.reservedCredits}
                        </td>
                        <td className="max-w-[220px] truncate px-4 py-3 text-rose-600 dark:text-rose-400">
                          {job.lastErrorMessage || '—'}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              type="button"
                              variant="soft"
                              size="sm"
                              onClick={() => setInspectJobId(job.id)}
                            >
                              <Eye className="mr-1 h-3.5 w-3.5" />
                              {t('inspectBtn')}
                            </Button>
                            {isInFlight && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={cancelMutation.isPending}
                                onClick={() => cancelMutation.mutate(job.id)}
                              >
                                <XCircle className="mr-1 h-3.5 w-3.5" />
                                {t('cancelBtn')}
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {jobsQuery.data && jobsQuery.data.totalPages > 1 && (
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={jobsQuery.data.first}
                onClick={() => setJobsPage((p) => Math.max(0, p - 1))}
              >
                {t('prevPage')}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={jobsQuery.data.last}
                onClick={() => setJobsPage((p) => p + 1)}
              >
                {t('nextPage')}
              </Button>
            </div>
          )}
        </div>
      )}

      {activeTab === 'deadLetters' && (
        <div className="space-y-4">
          {deadLettersQuery.isLoading ? (
            <LoadingSpinner text={t('loading')} />
          ) : deadLetters.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{t('emptyDlTitle')}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{t('emptyDlDesc')}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {deadLetters.map((dl) => (
                <Card key={dl.id}>
                  <CardContent className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                        <span className="text-xs font-semibold text-[var(--text-primary)]">
                          {humanizeJobType(dl.jobType, locale)}
                        </span>
                        {advancedMode && (
                          <Badge variant="outline" className="font-mono text-[10px]">
                            {dl.jobId}
                          </Badge>
                        )}
                        {dl.requeuedAt && <Badge variant="mint">{t('requeuedBadge')}</Badge>}
                      </div>
                      <p className="text-xs text-rose-700 dark:text-rose-300">
                        {dl.finalErrorCode ? `[${dl.finalErrorCode}] ` : ''}
                        {dl.finalErrorMessage || t('noErrorMessage')}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <Button
                        type="button"
                        variant="soft"
                        size="sm"
                        onClick={() => setInspectJobId(dl.jobId)}
                      >
                        {t('inspectBtn')}
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        disabled={Boolean(dl.requeuedAt) || requeueMutation.isPending}
                        onClick={() => requeueMutation.mutate(dl.jobId)}
                      >
                        <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                        {t('requeueBtn')}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {deadLettersQuery.data && deadLettersQuery.data.totalPages > 1 && (
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={deadLettersQuery.data.first}
                onClick={() => setDeadLetterPage((p) => Math.max(0, p - 1))}
              >
                {t('prevPage')}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={deadLettersQuery.data.last}
                onClick={() => setDeadLetterPage((p) => p + 1)}
              >
                {t('nextPage')}
              </Button>
            </div>
          )}
        </div>
      )}

      {inspectJobId && (
        <JobDetailModal
          key={inspectJobId}
          orgId={activeOrgId}
          jobId={inspectJobId}
          open={Boolean(inspectJobId)}
          onOpenChange={(isOpen) => {
            if (!isOpen) setInspectJobId(null);
          }}
        />
      )}
    </div>
  );
}
