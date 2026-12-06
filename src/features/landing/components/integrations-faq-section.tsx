'use client';

import * as React from 'react';
import {
  Check,
  FileSpreadsheet,
  Globe,
  MessageSquare,
  Minus,
  Plus,
  Share2,
  Sparkles,
  Webhook,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MorningPanel } from '@/components/ui/morning-panel';
import { CONNECTOR_IDS, FAQ_IDS, type FaqId } from '../data/landing-content-helpers';
import { SunriseMark } from './landing-header';

const CONNECTOR_ICONS = {
  web: Globe,
  zalo: MessageSquare,
  docs: FileSpreadsheet,
  social: Share2,
  webhook: Webhook,
  voc: Sparkles,
} as const;

interface IntegrationsFaqSectionProps {
  onOpenEarlyAccess: () => void;
}

export function IntegrationsFaqSection({ onOpenEarlyAccess }: IntegrationsFaqSectionProps) {
  const tInt = useTranslations('landing.integrations');
  const tFaq = useTranslations('landing.faq');
  const [openFaq, setOpenFaq] = React.useState<FaqId | null>('01');

  return (
    <div className="space-y-[90px] lg:space-y-[120px]">
      {/* Integrations Split */}
      <section className="mx-auto max-w-[1180px] px-4 sm:px-7 lg:px-10">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <h2 className="text-[36px] font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--text-primary)] sm:text-[46px]">
              {tInt('title')}
            </h2>
            <p className="text-[15px] leading-[1.6] text-[var(--text-body)]">{tInt('subtitle')}</p>

            <ul className="space-y-2.5 pt-1">
              {(['g1', 'g2', 'g3'] as const).map((key) => (
                <li
                  key={key}
                  className="flex items-start gap-2.5 text-[14px] text-[var(--text-primary)]"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--surface-sage)] text-[#1f4a42] dark:text-[#cdeee0]">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>{tInt(key)}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <Button type="button" variant="primary" onClick={onOpenEarlyAccess}>
                {tInt('cta')}
              </Button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-[24px] border border-[var(--border-subtle)]/70 surface-morning-panel p-6 sm:p-10">
              <div className="flex flex-col items-center">
                <div className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 shadow-ink-card">
                  <SunriseMark className="h-11 w-11" />
                </div>
                <div className="h-6 w-[1.5px] border-l border-dashed border-[var(--text-muted)]/60" />
              </div>

              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
                {CONNECTOR_IDS.map((id, idx) => {
                  const Icon = CONNECTOR_ICONS[id];
                  const isApricot = idx % 2 === 1;
                  return (
                    <div
                      key={id}
                      className="flex flex-col items-center justify-center gap-2.5 rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-center shadow-ink-card"
                    >
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-[10px] ${
                          isApricot
                            ? 'bg-[var(--brand-accent-soft)] text-[var(--brand-accent-ink)]'
                            : 'bg-[var(--surface-sage)] text-[var(--text-primary)]'
                        }`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="text-[13px] font-semibold text-[var(--text-primary)]">
                        {tInt(`connectors.${id}`)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ inside MorningPanel */}
      <section id="faq" className="px-3 sm:px-4">
        <MorningPanel className="border border-[var(--border-subtle)]/70 px-5 py-12 sm:px-10 lg:px-14 lg:py-16">
          <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-12">
            {/* Sticky Left */}
            <div className="space-y-4 lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
              <Badge variant="pill" showDiamond className="w-fit">
                {tFaq('pill')}
              </Badge>
              <h2 className="text-[36px] font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--text-primary)] sm:text-[46px]">
                {tFaq('title')}
              </h2>
              <p className="max-w-sm text-[15px] leading-[1.55] text-[var(--text-body)]">
                {tFaq('subtitle')}
              </p>
              <div className="pt-1">
                <Button type="button" variant="soft" size="sm" onClick={onOpenEarlyAccess}>
                  {tFaq('cta')}
                </Button>
              </div>
            </div>

            {/* Right Accordion */}
            <div className="space-y-3 lg:col-span-7">
              {FAQ_IDS.map((id) => {
                const isOpen = openFaq === id;
                return (
                  <div
                    key={id}
                    className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xs"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : id)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                    >
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono text-[11px] font-medium text-[var(--brand-accent)]">
                          {id}
                        </span>
                        <span className="text-[15px] font-semibold text-[var(--text-primary)]">
                          {tFaq(`items.${id}.q`)}
                        </span>
                      </div>
                      <span className="shrink-0 text-[var(--text-muted)]">
                        {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 pl-12 text-[14px] leading-[1.6] text-[var(--text-body)]">
                        {tFaq(`items.${id}.a`)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </MorningPanel>
      </section>
    </div>
  );
}
