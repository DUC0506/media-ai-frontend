'use client';

import * as React from 'react';
import { FolderLock, Inbox, Sparkles } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { StepBars } from '@/components/ui/step-bars';
import { DOT_MATRIX_COLUMNS, STUDIO_TABS, type StudioTabId } from '../data/landing-content';
import { SunriseMark } from './landing-header';

export function StudioPreviewSection() {
  const t = useTranslations('landing.studioPreview');
  const [activeTab, setActiveTab] = React.useState<StudioTabId>('today');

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

      {/* Gradient Frame */}
      <div className="mt-10 rounded-[28px] border border-[var(--border-subtle)]/70 surface-morning-panel p-3 sm:p-5">
        <div className="grid overflow-hidden rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-ink-card lg:grid-cols-[210px_1fr]">
          {/* Sidebar */}
          <aside className="flex flex-col justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 lg:border-b-0 lg:border-r">
            <div className="space-y-5">
              <div className="flex items-center gap-2 font-bold tracking-[-0.03em] text-[var(--text-primary)]">
                <SunriseMark className="h-7 w-7" />
                <span className="text-[15px]">Media AI</span>
              </div>

              <div className="space-y-1" role="tablist" aria-label="Studio preview tabs">
                {STUDIO_TABS.map((tab) => {
                  const isActive = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab)}
                      className={`flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left text-[13px] font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                          : 'text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isActive ? 'bg-[var(--brand-accent)]' : 'border border-current'
                        }`}
                      />
                      <span>{t(`tabs.${tab}`)}</span>
                    </button>
                  );
                })}
              </div>

              <div className="hidden space-y-1 border-t border-[var(--border-subtle)] pt-3 lg:block">
                <div className="flex items-center gap-2 px-3 py-1.5 text-[12px] text-[var(--text-muted)]">
                  <FolderLock className="h-3.5 w-3.5" />
                  <span>{t('sideExtra.library')}</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 text-[12px] text-[var(--text-muted)]">
                  <Inbox className="h-3.5 w-3.5" />
                  <span>{t('sideExtra.approvals')}</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 text-[12px] text-[var(--text-muted)]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{t('sideExtra.memory')}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 hidden items-center gap-2.5 border-t border-[var(--border-subtle)] pt-3 lg:flex">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--surface-mint)] text-[11px] font-bold text-[#13302b]">
                MA
              </span>
              <div className="min-w-0">
                <p className="truncate text-[12px] font-semibold text-[var(--text-primary)]">
                  Minh Anh
                </p>
                <p className="truncate text-[11px] text-[var(--text-muted)]">{t('userRole')}</p>
              </div>
            </div>
          </aside>

          {/* Main Dashboard Panel */}
          <div className="p-5 sm:p-6">
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
              <div>
                <h3 className="text-[18px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
                  {t('greeting')}
                </h3>
                <p className="text-[12px] text-[var(--text-muted)]">{t('greetingSub')}</p>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-[12px] text-[var(--text-muted)] sm:inline-block">
                  {t('searchPlaceholder')}
                </span>
                <span className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-[12px] font-semibold text-[var(--text-primary)]">
                  {t('shareAction')}
                </span>
                <span className="rounded-[10px] bg-[var(--brand-primary)] px-3 py-1.5 text-[12px] font-semibold text-[var(--brand-primary-foreground)]">
                  {t('newAction')}
                </span>
              </div>
            </div>

            {activeTab === 'today' && (
              <div className="mt-5 grid gap-5 lg:grid-cols-12">
                {/* Left 7 cols */}
                <div className="space-y-4 lg:col-span-7">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                      <p className="text-[12px] text-[var(--text-muted)]">
                        {t('today.stat1Label')}
                      </p>
                      <p className="mt-1 text-[32px] font-semibold leading-none tracking-[-0.04em] text-[var(--text-primary)]">
                        {t('today.stat1Value')}
                        <span className="text-[16px] text-[var(--text-muted)]">
                          {t('today.stat1Total')}
                        </span>
                      </p>
                      <p className="mt-2 font-mono text-[11px] text-[var(--brand-accent-ink)]">
                        {t('today.stat1Note')}
                      </p>
                    </div>

                    <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                      <p className="text-[12px] text-[var(--text-muted)]">
                        {t('today.stat2Label')}
                      </p>
                      <p className="mt-1 text-[32px] font-semibold leading-none tracking-[-0.04em] text-[var(--text-primary)]">
                        {t('today.stat2Value')}
                        <span className="text-[16px] text-[var(--text-muted)]">
                          {t('today.stat2Total')}
                        </span>
                      </p>
                      <p className="mt-2 font-mono text-[11px] text-emerald-700 dark:text-emerald-300">
                        {t('today.stat2Note')}
                      </p>
                    </div>
                  </div>

                  {/* Dot Matrix */}
                  <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                        {t('today.matrixTitle')}
                      </p>
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">
                        {t('today.matrixLegend')}
                      </span>
                    </div>
                    <div className="mt-4 grid grid-cols-10 gap-2">
                      {DOT_MATRIX_COLUMNS.map((col) => (
                        <div key={col.hour} className="flex flex-col items-center gap-1.5">
                          <div className="flex flex-col-reverse gap-1.5">
                            {Array.from({ length: 6 }).map((_, dotIdx) => {
                              const filled = dotIdx < col.dots;
                              return (
                                <span
                                  key={dotIdx}
                                  className={`h-2.5 w-2.5 rounded-full ${
                                    !filled
                                      ? 'bg-[var(--bg-elevated)]'
                                      : col.isPeak
                                        ? 'bg-[var(--brand-accent)]'
                                        : 'bg-[var(--surface-mint-deep)]'
                                  }`}
                                />
                              );
                            })}
                          </div>
                          <span className="font-mono text-[10px] text-[var(--text-muted)]">
                            {col.hour}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Waiting on you */}
                  <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                        {t('today.waitingTitle')}
                      </p>
                      <Badge variant="apricot">{t('today.waitingChip')}</Badge>
                    </div>
                    <div className="mt-3 space-y-2.5">
                      <div className="flex items-start gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--surface-mint)] font-mono text-[10px] font-bold text-[#13302b]">
                          FB
                        </span>
                        <div>
                          <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                            {t('today.waiting1Name')}
                          </p>
                          <p className="text-[12px] text-[var(--text-muted)]">
                            {t('today.waiting1Text')}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--surface-apricot)] font-mono text-[10px] font-bold text-[#13302b]">
                          VD
                        </span>
                        <div>
                          <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                            {t('today.waiting2Name')}
                          </p>
                          <p className="text-[12px] text-[var(--text-muted)]">
                            {t('today.waiting2Text')}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right 5 cols: Up next */}
                <div className="space-y-3 lg:col-span-5">
                  <div className="flex items-center justify-between">
                    <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                      {t('today.upNextTitle')}
                    </p>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {t('today.upNextCount')}
                    </span>
                  </div>

                  {[
                    {
                      title: t('today.upNext1Title'),
                      desc: t('today.upNext1Desc'),
                      steps: t('today.upNext1Steps'),
                      total: 4,
                      completed: 2,
                    },
                    {
                      title: t('today.upNext2Title'),
                      desc: t('today.upNext2Desc'),
                      steps: t('today.upNext2Steps'),
                      total: 3,
                      completed: 1,
                    },
                    {
                      title: t('today.upNext3Title'),
                      desc: t('today.upNext3Desc'),
                      steps: t('today.upNext3Steps'),
                      total: 5,
                      completed: 3,
                    },
                  ].map((card, idx) => (
                    <div
                      key={idx}
                      className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
                    >
                      <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                        {card.title}
                      </p>
                      <p className="mt-1 text-[12px] text-[var(--text-muted)]">{card.desc}</p>
                      <StepBars total={card.total} completed={card.completed} className="mt-3" />
                      <p className="mt-1.5 text-right font-mono text-[10px] text-[var(--text-muted)]">
                        {card.steps}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'campaigns' && (
              <div className="mt-5 space-y-4">
                <p className="text-[14px] font-semibold text-[var(--text-primary)]">
                  {t('campaigns.title')}
                </p>
                <div className="grid gap-3 sm:grid-cols-5">
                  {(
                    [
                      { col: 'brief', item: 'c4', tone: 'bg-[var(--bg-elevated)]' },
                      { col: 'studio', item: 'c5', tone: 'bg-[var(--brand-accent-soft)]' },
                      { col: 'qc', item: 'c3', tone: 'bg-[var(--surface-sage)]' },
                      { col: 'approval', item: 'c2', tone: 'bg-[var(--brand-accent)] text-white' },
                      { col: 'ready', item: 'c1', tone: 'bg-[var(--surface-mint)] text-[#13302b]' },
                    ] as const
                  ).map((stage) => (
                    <div
                      key={stage.col}
                      className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
                    >
                      <p className="font-mono text-[11px] uppercase text-[var(--text-muted)]">
                        {t(`campaigns.cols.${stage.col}`)}
                      </p>
                      <div className={`mt-2.5 rounded-[10px] p-2.5 text-[12px] font-semibold ${stage.tone}`}>
                        {t(`campaigns.items.${stage.item}`)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'team' && (
              <div className="mt-5 space-y-4">
                <div>
                  <p className="text-[14px] font-semibold text-[var(--text-primary)]">
                    {t('team.title')}
                  </p>
                  <p className="font-mono text-[11px] text-[var(--text-muted)]">
                    {t('team.subtitle')}
                  </p>
                </div>
                <div className="space-y-3">
                  {[
                    { key: 'm1', pct: 88, overload: true },
                    { key: 'm2', pct: 62, overload: false },
                    { key: 'm3', pct: 54, overload: false },
                    { key: 'm4', pct: 70, overload: false },
                  ].map((row) => (
                    <div
                      key={row.key}
                      className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5"
                    >
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {t(`team.members.${row.key}`)}
                        </span>
                        <Badge variant={row.overload ? 'apricot' : 'mint'}>
                          {row.overload ? t('team.overloadTag') : t('team.healthyTag')}
                        </Badge>
                      </div>
                      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                        <div
                          style={{ width: `${row.pct}%` }}
                          className={`h-full rounded-full ${
                            row.overload ? 'bg-[var(--brand-accent)]' : 'bg-[var(--surface-mint-deep)]'
                          }`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3-pillar numbered strip */}
      <div className="mt-8 grid gap-6 border-t border-[var(--border-subtle)] pt-6 sm:grid-cols-3">
        {(['01', '02', '03'] as const).map((num) => (
          <div key={num} className="space-y-1.5">
            <span className="font-mono text-[11px] text-[var(--brand-accent)]">{num}</span>
            <h3 className="text-[16px] font-semibold text-[var(--text-primary)]">
              {t(`pillars.${num}Title`)}
            </h3>
            <p className="text-[13px] leading-[1.55] text-[var(--text-body)]">
              {t(`pillars.${num}Desc`)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
