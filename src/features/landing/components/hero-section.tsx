'use client';

import { CheckCircle2, Globe, Layers, ShieldCheck, Sparkles, Store, Video } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MorningPanel } from '@/components/ui/morning-panel';

interface HeroSectionProps {
  onOpenEarlyAccess: () => void;
}

const ARCHETYPES = [
  { key: 'd2c', icon: Sparkles },
  { key: 'fnb', icon: Store },
  { key: 'fashion', icon: Layers },
  { key: 'retail', icon: Globe },
  { key: 'beauty', icon: ShieldCheck },
  { key: 'agency', icon: Video },
] as const;

const HOURS = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

export function HeroSection({ onOpenEarlyAccess }: HeroSectionProps) {
  const t = useTranslations('landing.hero');
  const tRail = useTranslations('landing.rail');

  return (
    <div className="px-3 pt-3 sm:px-4">
      <MorningPanel className="border border-[var(--border-subtle)]/70 px-5 py-10 sm:px-10 lg:px-14 lg:py-16">
        <div className="mx-auto grid max-w-[1180px] items-center gap-12 lg:grid-cols-12">
          {/* Left copy column */}
          <div className="space-y-6 lg:col-span-6">
            <Badge variant="pill" showDiamond className="w-fit">
              {t('pill')}
            </Badge>

            <h1 className="text-[40px] font-semibold leading-[1.03] tracking-[-0.035em] text-[var(--text-primary)] sm:text-[54px] lg:text-[62px]">
              {t('title')}
            </h1>

            <p className="max-w-xl text-[17px] leading-[1.6] text-[var(--text-body)]">
              {t('subtitle')}
            </p>

            <div className="flex flex-wrap items-center gap-5 pt-1">
              <Button type="button" variant="primary" onClick={onOpenEarlyAccess}>
                {t('primaryCta')}
              </Button>
              <a
                href="#product"
                className="border-b-2 border-[var(--brand-accent)] pb-0.5 text-[15px] font-semibold tracking-[-0.01em] text-[var(--text-primary)] transition-colors hover:text-[var(--brand-accent-ink)]"
              >
                {t('secondaryCta')}
              </a>
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
                {t('kicker')}
              </p>
              <div className="mt-3.5 grid grid-cols-2 gap-x-6 gap-y-2.5 sm:grid-cols-3">
                {ARCHETYPES.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.key}
                      className="flex items-center gap-2 text-[13px] font-semibold text-[var(--text-muted)]"
                    >
                      <Icon className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
                      <span>{t(`archetypes.${item.key}`)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Production Rail column */}
          <div className="relative lg:col-span-6">
            <div className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-ink-card">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--border-subtle)] pb-3.5">
                <div>
                  <p className="text-[18px] font-semibold leading-[1.3] tracking-[-0.01em] text-[var(--text-primary)]">
                    {tRail('date')}
                  </p>
                  <p className="font-mono text-[11px] text-[var(--text-muted)]">{tRail('summary')}</p>
                </div>
                <Badge variant="mint" className="font-mono text-[11px]">
                  {tRail('chip')}
                </Badge>
              </div>

              {/* Lane headers */}
              <div className="mt-3 grid grid-cols-[44px_1fr_1fr_1fr] gap-2 text-[11px] font-medium text-[var(--text-muted)]">
                <span />
                <span className="px-1">{tRail('lanes.brand')}</span>
                <span className="px-1">{tRail('lanes.studio')}</span>
                <span className="px-1">{tRail('lanes.publish')}</span>
              </div>

              {/* Rail Grid */}
              <div className="relative mt-2 grid grid-cols-[44px_1fr_1fr_1fr] gap-2">
                {/* Hours scale */}
                <div className="flex flex-col justify-between py-1 font-mono text-[10px] text-[var(--text-muted)]">
                  {HOURS.map((hour) => (
                    <span key={hour} className="leading-[26px]">
                      {hour}
                    </span>
                  ))}
                </div>

                {/* Lane 1: Brand & Brief */}
                <div className="relative flex flex-col gap-3 rounded-[12px] bg-[var(--bg-canvas)] p-1.5">
                  <div className="mt-14 rounded-[12px] bg-[var(--brand-accent)] p-2.5 text-white shadow-xs">
                    <p className="text-[12px] font-semibold leading-tight">
                      {tRail('blocks.activeVisuals')}
                    </p>
                    <p className="mt-1 font-mono text-[10px] opacity-90">
                      {tRail('blocks.activeProgress')}
                    </p>
                  </div>
                  <div className="mt-12 rounded-[12px] bg-[var(--surface-mint)] p-2.5 text-[#13302b]">
                    <p className="text-[12px] font-semibold leading-tight">
                      {tRail('blocks.videoRender')}
                    </p>
                    <p className="mt-1 font-mono text-[10px] opacity-80">
                      {tRail('blocks.videoTime')}
                    </p>
                  </div>
                </div>

                {/* Lane 2: Studio & QC */}
                <div className="relative flex flex-col gap-3 rounded-[12px] bg-[var(--bg-canvas)] p-1.5">
                  <div className="rounded-[12px] bg-[#13302b] p-2.5 text-[#fbfaf7]">
                    <p className="text-[12px] font-semibold leading-tight">
                      {tRail('blocks.brandScan')}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-[#cdeee0]">
                      {tRail('blocks.brandTime')}
                    </p>
                  </div>
                  <div className="mt-20 rounded-[12px] bg-[#13302b] p-2.5 text-[#fbfaf7]">
                    <p className="text-[12px] font-semibold leading-tight">
                      {tRail('blocks.copyVariations')}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-[#cdeee0]">
                      {tRail('blocks.copyTime')}
                    </p>
                  </div>
                  <div className="mt-16 rounded-[12px] bg-[#13302b] p-2.5 text-[#fbfaf7]">
                    <p className="text-[12px] font-semibold leading-tight">
                      {tRail('blocks.ownerApprove')}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-[#cdeee0]">
                      {tRail('blocks.ownerTime')}
                    </p>
                  </div>
                </div>

                {/* Lane 3: Approve & Publish */}
                <div className="relative flex flex-col gap-3 rounded-[12px] bg-[var(--bg-canvas)] p-1.5">
                  <div className="mt-28 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                    <p className="text-[12px] font-semibold leading-tight text-[var(--text-primary)]">
                      {tRail('blocks.qcCheck')}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-[var(--text-muted)]">
                      {tRail('blocks.qcTime')}
                    </p>
                  </div>
                  <div className="mt-24 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                    <p className="text-[12px] font-semibold leading-tight text-[var(--text-primary)]">
                      {tRail('blocks.schedule')}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-[var(--text-muted)]">
                      {tRail('blocks.scheduleTime')}
                    </p>
                  </div>
                </div>

                {/* Horizontal tangerine now line */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 right-0 top-[96px] z-10 flex items-center"
                >
                  <span className="rounded-full bg-[var(--brand-accent)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-white shadow-xs">
                    {tRail('nowTime')}
                  </span>
                  <div className="h-[1.5px] flex-1 bg-[var(--brand-accent)]" />
                </div>
              </div>
            </div>

            {/* Overlapping Zalo OA approval toast card */}
            <div className="mt-4 flex items-center gap-3 rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 shadow-ink-card lg:absolute lg:-left-8 lg:bottom-8 lg:mt-0 lg:max-w-[280px]">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--brand-accent-soft)] text-[var(--brand-accent-ink)]">
                <CheckCircle2 className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-[var(--text-primary)]">
                  {tRail('toastTitle')}
                </p>
                <p className="text-[12px] text-[var(--text-muted)]">{tRail('toastDesc')}</p>
              </div>
            </div>
          </div>
        </div>
      </MorningPanel>
    </div>
  );
}
