'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useJobDetail } from '../hooks/use-jobs';

interface JobDetailModalProps {
  orgId: string;
  jobId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function JobDetailModal({ orgId, jobId, open, onOpenChange }: JobDetailModalProps) {
  const t = useTranslations('jobs.detail');
  const detailQuery = useJobDetail(orgId, jobId);
  const detail = detailQuery.data;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader>
        <DialogTitle>{t('title')}</DialogTitle>
        <DialogDescription className="font-mono text-xs">{jobId}</DialogDescription>
      </DialogHeader>

      {detailQuery.isLoading ? (
        <div className="py-8">
          <LoadingSpinner text={t('loading')} />
        </div>
      ) : !detail ? (
        <p className="py-6 text-sm text-[var(--text-muted)]">{t('notFound')}</p>
      ) : (
        <div className="mt-4 max-h-[70vh] space-y-4 overflow-y-auto pr-1 text-xs">
          <div className="grid grid-cols-2 gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
            <div>
              <span className="text-[var(--text-muted)]">{t('jobType')}:</span>{' '}
              <span className="font-mono font-semibold">{detail.summary.jobType}</span>
            </div>
            <div>
              <span className="text-[var(--text-muted)]">{t('status')}:</span>{' '}
              <Badge variant={detail.summary.status === 'SUCCEEDED' ? 'mint' : 'apricot'}>
                {detail.summary.status}
              </Badge>
            </div>
            <div>
              <span className="text-[var(--text-muted)]">{t('attempts')}:</span>{' '}
              <span className="font-mono">
                {detail.summary.attemptCount}/{detail.summary.maxAttempts}
              </span>
            </div>
            <div>
              <span className="text-[var(--text-muted)]">{t('credits')}:</span>{' '}
              <span className="font-mono">
                {detail.summary.actualCredits ?? detail.summary.reservedCredits}
              </span>
            </div>
            {detail.summary.traceId && (
              <div className="col-span-2 truncate">
                <span className="text-[var(--text-muted)]">Trace:</span>{' '}
                <span className="font-mono">{detail.summary.traceId}</span>
              </div>
            )}
            {detail.summary.lastErrorMessage && (
              <div className="col-span-2 rounded-[8px] bg-rose-500/10 p-2 text-rose-700 dark:text-rose-300">
                <span className="font-mono font-semibold">
                  {detail.summary.lastErrorCode ?? 'ERROR'}:
                </span>{' '}
                {detail.summary.lastErrorMessage}
              </div>
            )}
          </div>

          <div>
            <h3 className="mb-1.5 font-semibold text-[var(--text-primary)]">{t('attemptsTitle')}</h3>
            {detail.attempts.length === 0 ? (
              <p className="text-[var(--text-muted)]">{t('noAttempts')}</p>
            ) : (
              <div className="space-y-1.5">
                {detail.attempts.map((attempt) => (
                  <div
                    key={attempt.id}
                    className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold">#{attempt.attemptNo}</span>
                      <Badge variant="outline">{attempt.status}</Badge>
                    </div>
                    {attempt.errorMessage && (
                      <p className="mt-1 text-rose-600 dark:text-rose-400">
                        {attempt.errorCode ? `[${attempt.errorCode}] ` : ''}
                        {attempt.errorMessage}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {detail.payload && (
            <div>
              <h3 className="mb-1 font-semibold text-[var(--text-primary)]">{t('payloadTitle')}</h3>
              <pre className="max-h-36 overflow-auto rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 font-mono text-[11px]">
                {JSON.stringify(detail.payload, null, 2)}
              </pre>
            </div>
          )}

          {detail.result && (
            <div>
              <h3 className="mb-1 font-semibold text-[var(--text-primary)]">{t('resultTitle')}</h3>
              <pre className="max-h-36 overflow-auto rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 font-mono text-[11px]">
                {JSON.stringify(detail.result, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </Dialog>
  );
}
