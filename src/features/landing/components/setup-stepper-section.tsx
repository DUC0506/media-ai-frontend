'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';

export function SetupStepperSection() {
  const t = useTranslations('landing.setup');
  const [appliedIds, setAppliedIds] = React.useState<string[]>(['p1']);

  const toggleProposal = (id: string) => {
    setAppliedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  return (
    <section id="setup" className="mx-auto max-w-[1180px] px-4 sm:px-7 lg:px-10">
      {/* Split Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <h2 className="max-w-xl text-[36px] font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--text-primary)] sm:text-[50px]">
          {t('title')}
        </h2>
        <p className="max-w-sm text-[15px] leading-[1.55] text-[var(--text-body)]">
          {t('subtitle')}
        </p>
      </div>

      {/* 3-step connected horizontal rail */}
      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {/* Step 1 */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#13302b] font-mono text-[12px] font-semibold text-[#fbfaf7] dark:bg-[#cdeee0] dark:text-[#13302b]">
              1
            </span>
            <div className="hidden h-[1.5px] flex-1 bg-[var(--border-subtle)] lg:block" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-[20px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--text-primary)]">
              {t('step1Title')}
            </h3>
            <p className="text-[14px] leading-[1.55] text-[var(--text-body)]">{t('step1Desc')}</p>
          </div>

          <div className="space-y-2.5 pt-1">
            {[
              {
                letter: 'W',
                name: t('step1Sources.s1Name'),
                meta: t('step1Sources.s1Meta'),
                status: t('step1Sources.s1Status'),
                tone: 'ink',
              },
              {
                letter: 'P',
                name: t('step1Sources.s2Name'),
                meta: t('step1Sources.s2Meta'),
                status: t('step1Sources.s2Status'),
                tone: 'ink',
              },
              {
                letter: 'Z',
                name: t('step1Sources.s3Name'),
                meta: t('step1Sources.s3Meta'),
                status: t('step1Sources.s3Status'),
                tone: 'apricot',
              },
            ].map((src, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[var(--bg-elevated)] font-mono text-[12px] font-semibold text-[var(--text-primary)]">
                    {src.letter}
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                      {src.name}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">{src.meta}</p>
                  </div>
                </div>
                {src.tone === 'apricot' ? (
                  <Badge variant="apricot">{src.status}</Badge>
                ) : (
                  <span className="rounded-[8px] bg-[#13302b] px-2.5 py-1 font-mono text-[10px] font-medium text-[#fbfaf7] dark:bg-[#cdeee0] dark:text-[#13302b]">
                    {src.status}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step 2 */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#13302b] font-mono text-[12px] font-semibold text-[#fbfaf7] dark:bg-[#cdeee0] dark:text-[#13302b]">
              2
            </span>
            <div className="hidden h-[1.5px] flex-1 bg-[var(--brand-accent)] lg:block" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-[20px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--text-primary)]">
              {t('step2Title')}
            </h3>
            <p className="text-[14px] leading-[1.55] text-[var(--text-body)]">{t('step2Desc')}</p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-1">
            <div className="rounded-[16px] border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <p className="font-mono text-[11px] font-semibold text-[var(--brand-accent-ink)]">
                {t('step2Cols.verify')}
              </p>
              <div className="mt-2.5 space-y-2">
                <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 text-[11px] font-medium text-[var(--text-primary)]">
                  {t('step2Cols.verify1')}
                </div>
                <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 text-[11px] font-medium text-[var(--text-primary)]">
                  {t('step2Cols.verify2')}
                </div>
              </div>
            </div>

            <div className="rounded-[16px] border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <p className="font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                {t('step2Cols.studio')}
              </p>
              <div className="mt-2.5 space-y-2">
                <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 text-[11px] font-medium text-[var(--text-primary)]">
                  {t('step2Cols.studio1')}
                </div>
                <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 text-[11px] font-medium text-[var(--text-primary)]">
                  {t('step2Cols.studio2')}
                </div>
              </div>
            </div>

            <div className="rounded-[16px] border border-dashed border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <p className="font-mono text-[11px] font-semibold text-[var(--text-muted)]">
                {t('step2Cols.ready')}
              </p>
              <div className="mt-2.5">
                <div className="rounded-[10px] bg-[var(--surface-mint)] p-2 text-[11px] font-semibold text-[#13302b]">
                  {t('step2Cols.ready1')}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Step 3 (Interactive) */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#13302b] font-mono text-[12px] font-semibold text-[#fbfaf7] dark:bg-[#cdeee0] dark:text-[#13302b]">
              3
            </span>
            <div className="hidden h-[1.5px] flex-1 bg-[var(--brand-accent)] lg:block" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-[20px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--text-primary)]">
              {t('step3Title')}
            </h3>
            <p className="text-[14px] leading-[1.55] text-[var(--text-body)]">{t('step3Desc')}</p>
          </div>

          <div className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-ink-card">
            <div className="flex items-center justify-between gap-2 pb-3">
              <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                {t('step3Header')}
              </p>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                {t('step3Counter', { count: appliedIds.length })}
              </span>
            </div>

            <div className="space-y-2">
              {(['p1', 'p2', 'p3'] as const).map((id) => {
                const isApplied = appliedIds.includes(id);
                return (
                  <div
                    key={id}
                    className={`flex items-center justify-between gap-3 rounded-[12px] border p-2.5 transition-colors ${
                      isApplied
                        ? 'border-[var(--brand-accent)]/35 bg-[var(--brand-accent-soft)]/50'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                    }`}
                  >
                    <p className="text-[12px] leading-snug text-[var(--text-primary)]">
                      {t(`proposals.${id}`)}
                    </p>
                    <button
                      type="button"
                      onClick={() => toggleProposal(id)}
                      aria-pressed={isApplied}
                      className={`shrink-0 rounded-[8px] px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        isApplied
                          ? 'bg-[var(--brand-accent)] text-white'
                          : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                      }`}
                    >
                      {isApplied ? t('appliedBtn') : t('applyBtn')}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
