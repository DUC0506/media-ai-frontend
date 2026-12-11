'use client';

import * as React from 'react';
import Link from 'next/link';
import { Activity, CheckCircle2, Loader2, RotateCcw, XCircle } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useJobs, useRequeueJob } from '@/features/jobs/hooks/use-jobs';
import { IN_FLIGHT_JOB_STATUSES } from '@/features/jobs/types/job.types';
import { humanizeJobStatus, humanizeJobType } from '@/lib/i18n/human-labels';
import { useUiStore } from '@/stores/ui.store';

export function AiActivityPopover({ orgId }: { orgId: string | null }) {
  const t = useTranslations('studio.activity');
  const locale = useLocale();
  const advancedMode = useUiStore((s) => s.advancedMode);
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  const jobsQuery = useJobs(orgId, { page: 0, size: 6 });
  const requeueMutation = useRequeueJob(orgId);

  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  if (!orgId) return null;

  const jobs = jobsQuery.data?.content ?? [];
  const inFlightCount = jobs.filter((j) => IN_FLIGHT_JOB_STATUSES.has(j.status)).length;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t('buttonAria')}
        title={t('buttonAria')}
        className="relative inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
      >
        {inFlightCount > 0 ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--brand-accent)]" />
        ) : (
          <Activity className="h-3.5 w-3.5 text-[var(--text-muted)]" />
        )}
        <span className="hidden md:inline">{t('buttonLabel')}</span>
        {inFlightCount > 0 && (
          <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--brand-accent)] px-1 text-[10px] font-bold text-white">
            {inFlightCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-[330px] rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-ink-card">
          <div className="mb-2 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
            <div>
              <p className="text-xs font-semibold text-[var(--text-primary)]">{t('title')}</p>
              <p className="text-[11px] text-[var(--text-muted)]">{t('subtitle')}</p>
            </div>
            {inFlightCount > 0 && (
              <Badge variant="apricot" className="text-[10px]">
                {t('runningCount', { count: inFlightCount })}
              </Badge>
            )}
          </div>

          {jobs.length === 0 ? (
            <p className="py-6 text-center text-xs text-[var(--text-muted)]">{t('empty')}</p>
          ) : (
            <div className="max-h-72 space-y-2 overflow-y-auto pr-0.5">
              {jobs.map((job) => {
                const isInFlight = IN_FLIGHT_JOB_STATUSES.has(job.status);
                const isFailed = job.status === 'FAILED' || job.status === 'DEAD_LETTERED';
                const isSucceeded = job.status === 'SUCCEEDED';
                return (
                  <div
                    key={job.id}
                    className="flex items-start justify-between gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        {isInFlight && (
                          <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[var(--brand-accent)]" />
                        )}
                        {isSucceeded && (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        )}
                        {isFailed && (
                          <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-600" />
                        )}
                        <span className="truncate font-semibold text-[var(--text-primary)]">
                          {humanizeJobType(job.jobType, locale)}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {humanizeJobStatus(job.status, locale)}
                      </p>
                    </div>

                    {isFailed && (
                      <Button
                        type="button"
                        variant="soft"
                        size="sm"
                        className="h-7 shrink-0 px-2 text-[11px]"
                        disabled={requeueMutation.isPending}
                        onClick={() => requeueMutation.mutate(job.id)}
                      >
                        <RotateCcw className="mr-1 h-3 w-3" />
                        {t('retryBtn')}
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {advancedMode && (
            <div className="mt-2 border-t border-[var(--border-subtle)] pt-2 text-right">
              <Link
                href="/jobs"
                onClick={() => setOpen(false)}
                className="text-[11px] font-semibold text-[var(--brand-accent-ink)] hover:underline"
              >
                {t('viewAllAdvanced')}
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
