'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { STORY_ITEMS } from '../data/landing-content';

export function StoriesSection() {
  const t = useTranslations('landing.stories');
  const tMetrics = useTranslations('landing.stories.metrics');
  const [activeIndex, setActiveIndex] = React.useState(0);
  const activeStory = STORY_ITEMS[activeIndex] ?? STORY_ITEMS[0];

  return (
    <section id="stories" className="mx-auto max-w-[1180px] px-4 sm:px-7 lg:px-10">
      {/* Split Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <h2 className="max-w-xl text-[36px] font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--text-primary)] sm:text-[50px]">
          {t('title')}
        </h2>
        <p className="max-w-sm text-[15px] leading-[1.55] text-[var(--text-body)]">
          {t('subtitle')}
        </p>
      </div>

      {/* Interactive Quote + Switcher */}
      <div className="mt-10 grid gap-6 lg:grid-cols-12">
        <div className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-ink-card sm:p-8 lg:col-span-8">
          <div className="grid items-center gap-6 sm:grid-cols-[200px_1fr]">
            {/* 4:5 Drawn Editorial Portrait Card */}
            <div
              className={`relative flex aspect-[4/5] w-full flex-col justify-between overflow-hidden rounded-[24px] p-5 ${activeStory.accentBg} ${activeStory.accentText}`}
            >
              <span className="font-mono text-[11px] uppercase tracking-wider opacity-75">
                {t(`items.${activeStory.id}.brand`)}
              </span>
              <div className="flex flex-1 items-center justify-center">
                <span className="text-[54px] font-bold tracking-[-0.04em]">
                  {activeStory.initials}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] font-medium opacity-80">
                <span>{t(`items.${activeStory.id}.name`)}</span>
                <span className="h-2 w-2 rounded-full bg-[var(--brand-accent)]" />
              </div>
            </div>

            <div className="space-y-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
                {t(`items.${activeStory.id}.brand`)}
              </p>

              <blockquote className="text-[22px] font-medium leading-[1.28] tracking-[-0.025em] text-[var(--text-primary)] sm:text-[26px]">
                “{t(`items.${activeStory.id}.quote`)}”
              </blockquote>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div>
                  <p className="text-[15px] font-semibold text-[var(--text-primary)]">
                    {t(`items.${activeStory.id}.name`)}
                  </p>
                  <p className="text-[13px] text-[var(--text-muted)]">
                    {t(`items.${activeStory.id}.role`)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Badge variant="apricot">{t(`items.${activeStory.id}.chip1`)}</Badge>
                  <Badge variant="apricot">{t(`items.${activeStory.id}.chip2`)}</Badge>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Person Picker */}
        <div className="flex flex-col gap-2 lg:col-span-4" role="tablist" aria-label="Customer stories">
          {STORY_ITEMS.map((item, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveIndex(idx)}
                className={`flex w-full items-center gap-3.5 rounded-[16px] border p-3.5 text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-ink-card ring-1 ring-[var(--brand-accent)]/30'
                    : 'border-transparent bg-transparent hover:bg-[var(--bg-elevated)]/70'
                }`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${item.accentBg} ${item.accentText}`}
                >
                  {item.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-semibold text-[var(--text-primary)]">
                    {t(`items.${item.id}.name`)}
                  </p>
                  <p className="truncate text-[12px] text-[var(--text-muted)]">
                    {t(`items.${item.id}.role`)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dark Ink Metrics Band */}
      <div className="mt-6 grid divide-y divide-white/15 rounded-[24px] bg-[#13302b] px-7 py-8 text-[#fbfaf7] shadow-ink-card sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-10 dark:bg-[#16372f]">
        <div className="pb-5 sm:pb-0 sm:pr-8">
          <p className="text-[36px] font-semibold leading-[1.1] tracking-[-0.04em]">
            {tMetrics('m1Value')}{' '}
            <span className="text-[20px] font-semibold text-[#f2612e]">{tMetrics('m1Unit')}</span>
          </p>
          <p className="mt-2 text-[13px] leading-[1.5] text-[#cdeee0]/85">
            {tMetrics('m1Desc')}
          </p>
        </div>

        <div className="py-5 sm:px-8 sm:py-0">
          <p className="text-[36px] font-semibold leading-[1.1] tracking-[-0.04em]">
            {tMetrics('m2Value')}
            <span className="text-[22px] font-semibold text-[#f2612e]">{tMetrics('m2Unit')}</span>
          </p>
          <p className="mt-2 text-[13px] leading-[1.5] text-[#cdeee0]/85">
            {tMetrics('m2Desc')}
          </p>
        </div>

        <div className="pt-5 sm:pl-8 sm:pt-0">
          <p className="text-[36px] font-semibold leading-[1.1] tracking-[-0.04em]">
            {tMetrics('m3Value')}
            <span className="text-[24px] font-semibold text-[#f2612e]">{tMetrics('m3Unit')}</span>
          </p>
          <p className="mt-2 text-[13px] leading-[1.5] text-[#cdeee0]/85">
            {tMetrics('m3Desc')}
          </p>
        </div>
      </div>
    </section>
  );
}
