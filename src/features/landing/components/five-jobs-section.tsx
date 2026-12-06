'use client';

import * as React from 'react';
import { Check, CheckCircle2, Sparkles } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { StepBars } from '@/components/ui/step-bars';
import { FIVE_JOBS, type JobId } from '../data/landing-content';

export function FiveJobsSection() {
  const t = useTranslations('landing.fiveJobs');
  const [activeJob, setActiveJob] = React.useState<JobId>('01');

  return (
    <section id="product" className="mx-auto max-w-[1180px] px-4 sm:px-7 lg:px-10">
      {/* Split Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <h2 className="max-w-xl text-[36px] font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--text-primary)] sm:text-[50px]">
          {t('title')}
        </h2>
        <p className="max-w-sm text-[15px] leading-[1.55] text-[var(--text-body)]">
          {t('subtitle')}
        </p>
      </div>

      <div className="mt-10 grid items-center gap-8 lg:grid-cols-12">
        {/* Left numbered picker */}
        <div className="space-y-2 lg:col-span-5" role="tablist" aria-label="Core capabilities">
          {FIVE_JOBS.map(({ id }) => {
            const isActive = activeJob === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveJob(id)}
                className={`w-full rounded-[18px] border p-4 text-left transition-all cursor-pointer ${
                  isActive
                    ? 'border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-ink-card'
                    : 'border-transparent bg-transparent hover:bg-[var(--bg-elevated)]/60'
                }`}
              >
                <div className="flex items-baseline gap-3">
                  <span
                    className={`font-mono text-[12px] font-medium ${
                      isActive ? 'text-[var(--brand-accent)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {id}
                  </span>
                  <span className="text-[16px] font-semibold text-[var(--text-primary)]">
                    {t(`jobs.${id}.title`)}
                  </span>
                </div>
                {isActive && (
                  <p className="mt-2 pl-7 text-[14px] leading-[1.55] text-[var(--text-body)]">
                    {t(`jobs.${id}.desc`)}
                  </p>
                )}
              </button>
            );
          })}
        </div>

        {/* Right Gradient Preview Well */}
        <div className="lg:col-span-7">
          <div className="flex min-h-[340px] items-center justify-center rounded-[24px] border border-[var(--border-subtle)]/70 surface-morning-panel p-6 sm:p-10">
            {activeJob === '01' && (
              <div className="w-full max-w-md rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-ink-card">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[15px] font-semibold text-[var(--text-primary)]">
                    {t('previews.01.header')}
                  </p>
                  <Badge variant="mint" className="font-mono text-[11px]">
                    {t('previews.01.chip')}
                  </Badge>
                </div>
                <StepBars total={8} completed={6} className="mt-3" ariaLabel="Brand Brain verification" />
                <ul className="mt-4 space-y-2.5 text-[13px] text-[var(--text-primary)]">
                  {[
                    { text: t('previews.01.item1'), verified: true },
                    { text: t('previews.01.item2'), verified: true },
                    { text: t('previews.01.item3'), verified: true },
                    { text: t('previews.01.item4'), verified: false },
                  ].map((row, idx) => (
                    <li key={idx} className="flex items-center gap-2.5">
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] ${
                          row.verified
                            ? 'bg-[#13302b] text-white dark:bg-[#cdeee0] dark:text-[#13302b]'
                            : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                        }`}
                      >
                        {row.verified && <Check className="h-3 w-3" />}
                      </span>
                      <span className={row.verified ? '' : 'text-[var(--text-muted)]'}>
                        {row.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeJob === '02' && (
              <div className="w-full max-w-md rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-ink-card">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[15px] font-semibold text-[var(--text-primary)]">
                    {t('previews.02.header')}
                  </p>
                  <Badge variant="apricot">{t('previews.02.chip')}</Badge>
                </div>
                <div className="mt-4 space-y-2.5">
                  {[t('previews.02.item1'), t('previews.02.item2'), t('previews.02.item3')].map(
                    (item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-[13px] text-[var(--text-primary)]"
                      >
                        <span>{item}</span>
                        <Sparkles className="h-3.5 w-3.5 shrink-0 text-[var(--brand-accent)]" />
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

            {activeJob === '03' && (
              <div className="w-full max-w-md rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-ink-card">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[15px] font-semibold text-[var(--text-primary)]">
                    {t('previews.03.header')}
                  </p>
                  <Badge variant="mint" className="font-mono text-[11px]">
                    {t('previews.03.chip')}
                  </Badge>
                </div>
                <div className="mt-4 space-y-2.5">
                  {[t('previews.03.item1'), t('previews.03.item2'), t('previews.03.item3')].map(
                    (item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2.5 rounded-[12px] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-[13px] text-[var(--text-primary)]"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>{item}</span>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

            {activeJob === '04' && (
              <div className="w-full max-w-md rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-ink-card">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[15px] font-semibold text-[var(--text-primary)]">
                    {t('previews.04.header')}
                  </p>
                  <Badge variant="apricot">{t('previews.04.chip')}</Badge>
                </div>
                <StepBars total={4} completed={3} className="mt-3" ariaLabel="Workflow progress" />
                <div className="mt-4 space-y-2.5">
                  {[t('previews.04.item1'), t('previews.04.item2'), t('previews.04.item3')].map(
                    (item, idx) => (
                      <div
                        key={idx}
                        className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-[13px] text-[var(--text-primary)]"
                      >
                        {item}
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

            {activeJob === '05' && (
              <div className="w-full max-w-md rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-ink-card">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[15px] font-semibold text-[var(--text-primary)]">
                    {t('previews.05.header')}
                  </p>
                  <Badge variant="apricot">{t('previews.05.chip')}</Badge>
                </div>
                <p className="mt-1 text-[12px] text-[var(--text-muted)]">
                  {t('previews.05.caption')}
                </p>
                <div className="mt-6 flex h-32 items-end gap-3">
                  {(['m1', 'm2', 'm3', 'm4', 'm5', 'm6'] as const).map((mKey, idx) => {
                    const heights = [38, 48, 56, 68, 78, 92];
                    const isLast = idx === 5;
                    return (
                      <div key={mKey} className="flex flex-1 flex-col items-center gap-2">
                        <div
                          style={{ height: `${heights[idx]}%` }}
                          className={`w-full rounded-t-[8px] ${
                            isLast ? 'bg-[var(--brand-accent)]' : 'bg-[var(--surface-mint-deep)]'
                          }`}
                        />
                        <span className="font-mono text-[10px] text-[var(--text-muted)]">
                          {t(`previews.05.months.${mKey}`)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
