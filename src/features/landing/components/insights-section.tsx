'use client';

import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { StepBars } from '@/components/ui/step-bars';
import { HEATMAP_MATRIX } from '../data/landing-content';

export function InsightsSection() {
  const t = useTranslations('landing.insights');
  const dayKeys = ['d1', 'd2', 'd3', 'd4', 'd5'] as const;
  const slotKeys = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'] as const;

  return (
    <section className="mx-auto max-w-[1180px] px-4 sm:px-7 lg:px-10">
      {/* Split Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <h2 className="max-w-xl text-[36px] font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--text-primary)] sm:text-[50px]">
          {t('title')}
        </h2>
        <p className="max-w-sm text-[15px] leading-[1.55] text-[var(--text-body)]">
          {t('subtitle')}
        </p>
      </div>

      {/* Asymmetric Bento */}
      <div className="mt-10 grid gap-6 lg:grid-cols-12">
        {/* Left Tall Heatmap Card */}
        <div className="flex flex-col justify-between rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-ink-card lg:col-span-6">
          <div className="rounded-[16px] bg-[var(--bg-canvas)] p-5">
            <div className="mb-5 flex justify-center">
              <Badge variant="pill" showDiamond>
                {t('heatmap.pill')}
              </Badge>
            </div>

            <div className="space-y-2.5">
              <div className="grid grid-cols-[36px_repeat(8,1fr)] gap-1.5 text-center font-mono text-[10px] text-[var(--text-muted)]">
                <span />
                {slotKeys.map((slotKey) => (
                  <span key={slotKey}>{t(`heatmap.slots.${slotKey}`)}</span>
                ))}
              </div>

              {HEATMAP_MATRIX.map((row, dayIdx) => (
                <div key={dayKeys[dayIdx]} className="grid grid-cols-[36px_repeat(8,1fr)] items-center gap-1.5">
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    {t(`heatmap.days.${dayKeys[dayIdx]}`)}
                  </span>
                  {row.map((cell, slotIdx) => (
                    <span
                      key={slotIdx}
                      className={`aspect-square w-full rounded-[6px] ${
                        cell === 'peak'
                          ? 'bg-[var(--brand-accent)]'
                          : cell === 'mid'
                            ? 'bg-[var(--surface-mint-deep)]'
                            : 'bg-[var(--surface-sage)]'
                      }`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 space-y-1.5">
            <h3 className="text-[18px] font-semibold text-[var(--text-primary)]">
              {t('heatmap.title')}
            </h3>
            <p className="text-[14px] leading-[1.55] text-[var(--text-body)]">
              {t('heatmap.desc')}
            </p>
          </div>
        </div>

        {/* Right 2 stacked cards */}
        <div className="flex flex-col gap-6 lg:col-span-6">
          {/* Cost split card */}
          <div className="grid items-center gap-5 rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-ink-card sm:grid-cols-[1.15fr_1fr]">
            <div className="rounded-[16px] bg-[var(--bg-canvas)] p-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[12px] text-[var(--text-muted)]">{t('cost.label')}</span>
                <span className="font-mono text-[22px] font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
                  {t('cost.value')}
                </span>
              </div>

              <div className="mt-3 flex h-3.5 w-full gap-1 overflow-hidden rounded-full">
                <span className="w-[42%] rounded-full bg-[var(--brand-accent)]" />
                <span className="w-[26%] rounded-full bg-[#13302b] dark:bg-[#cdeee0]" />
                <span className="w-[22%] rounded-full bg-[var(--surface-mint-deep)]" />
                <span className="w-[10%] rounded-full bg-[var(--border-subtle)]" />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[var(--text-body)]">
                    <span className="h-2 w-2 rounded-full bg-[var(--brand-accent)]" />
                    {t('cost.c1')}
                  </span>
                  <span className="font-mono font-semibold text-[var(--text-primary)]">
                    {t('cost.c1Val')}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[var(--text-body)]">
                    <span className="h-2 w-2 rounded-full bg-[#13302b] dark:bg-[#cdeee0]" />
                    {t('cost.c2')}
                  </span>
                  <span className="font-mono font-semibold text-[var(--text-primary)]">
                    {t('cost.c2Val')}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[var(--text-body)]">
                    <span className="h-2 w-2 rounded-full bg-[var(--surface-mint-deep)]" />
                    {t('cost.c3')}
                  </span>
                  <span className="font-mono font-semibold text-[var(--text-primary)]">
                    {t('cost.c3Val')}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[var(--text-body)]">
                    <span className="h-2 w-2 rounded-full bg-[var(--border-subtle)]" />
                    {t('cost.c4')}
                  </span>
                  <span className="font-mono font-semibold text-[var(--text-primary)]">
                    {t('cost.c4Val')}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-[18px] font-semibold text-[var(--text-primary)]">
                {t('cost.title')}
              </h3>
              <p className="text-[14px] leading-[1.55] text-[var(--text-body)]">
                {t('cost.desc')}
              </p>
            </div>
          </div>

          {/* Active campaigns card */}
          <div className="grid items-center gap-5 rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-ink-card sm:grid-cols-[1.15fr_1fr]">
            <div className="space-y-2.5 rounded-[16px] bg-[var(--bg-canvas)] p-4">
              {[
                {
                  title: t('campaigns.p1Title'),
                  owner: t('campaigns.p1Owner'),
                  completed: 4,
                  total: 6,
                },
                {
                  title: t('campaigns.p2Title'),
                  owner: t('campaigns.p2Owner'),
                  completed: 3,
                  total: 6,
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </span>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--surface-mint)] font-mono text-[10px] font-bold text-[#13302b]">
                      {item.owner}
                    </span>
                  </div>
                  <StepBars total={item.total} completed={item.completed} className="mt-2.5" />
                </div>
              ))}
            </div>

            <div className="space-y-1.5">
              <h3 className="text-[18px] font-semibold text-[var(--text-primary)]">
                {t('campaigns.title')}
              </h3>
              <p className="text-[14px] leading-[1.55] text-[var(--text-body)]">
                {t('campaigns.desc')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
