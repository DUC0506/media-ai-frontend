'use client';

import * as React from 'react';
import { Check } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { COMPARISON_ROW_KEYS, PRICING_PLANS, formatVnd, type PlanCode } from '../data/landing-content';

interface PricingSectionProps {
  onSelectPlan: (code: PlanCode) => void;
}

export function PricingSection({ onSelectPlan }: PricingSectionProps) {
  const t = useTranslations('landing.pricing');
  const locale = useLocale();
  const [isYearly, setIsYearly] = React.useState(true);
  const [compareOpen, setCompareOpen] = React.useState(false);

  return (
    <section id="pricing" className="mx-auto max-w-[1080px] px-4 sm:px-7">
      {/* Split Header + Billing Toggle */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-4">
          <h2 className="max-w-xl text-[36px] font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--text-primary)] sm:text-[50px]">
            {t('title')}
          </h2>

          <div className="flex items-center gap-3">
            <button
              type="button"
              role="switch"
              aria-checked={isYearly}
              aria-label={t('yearlyLabel')}
              onClick={() => setIsYearly((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                isYearly ? 'bg-[#13302b] dark:bg-[#cdeee0]' : 'bg-[var(--border-subtle)]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-white transition-transform dark:bg-[#13302b] ${
                  isYearly ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className="text-[14px] font-medium text-[var(--text-primary)]">
              {t('yearlyLabel')}
            </span>
            <span className="rounded-full bg-[var(--brand-accent)] px-2.5 py-0.5 text-[11px] font-semibold text-white">
              {t('savePill')}
            </span>
          </div>
        </div>

        <p className="max-w-sm text-[15px] leading-[1.55] text-[var(--text-body)]">
          {t('subtitle')}
        </p>
      </div>

      {/* 3 Plan Cards */}
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {PRICING_PLANS.map((plan) => {
          const priceNumber = isYearly ? plan.yearlyMonthlyVnd : plan.monthlyVnd;
          const displayPrice =
            priceNumber !== null ? formatVnd(priceNumber, locale) : t('customPrice');

          return (
            <div
              key={plan.code}
              className={`flex flex-col justify-between rounded-[20px] border bg-[var(--bg-surface)] p-6 shadow-ink-card sm:p-7 ${
                plan.featured
                  ? 'border-[#13302b]/30 ring-1 ring-[#13302b]/15 dark:border-[#cdeee0]/35'
                  : 'border-[var(--border-subtle)]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[18px] font-semibold text-[var(--text-primary)]">
                    {t(`plans.${plan.code}.name`)}
                  </h3>
                  {plan.featured && (
                    <Badge variant="apricot" className="font-sans text-[11px] font-semibold">
                      {t('featuredTag')}
                    </Badge>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-baseline gap-1.5">
                  <span className="text-[38px] font-semibold leading-none tracking-[-0.04em] text-[var(--text-primary)] sm:text-[42px]">
                    {displayPrice}
                  </span>
                  {priceNumber !== null && (
                    <span className="text-[13px] text-[var(--text-muted)]">{t('perMonth')}</span>
                  )}
                </div>

                <p className="mt-1.5 font-mono text-[11px] text-[var(--text-muted)]">
                  {plan.yearlyTotalVnd !== null
                    ? isYearly
                      ? t('billedYearly', { total: formatVnd(plan.yearlyTotalVnd, locale) })
                      : t('billedMonthly')
                    : t('customBilling')}
                </p>

                <p className="mt-4 text-[14px] leading-[1.55] text-[var(--text-body)]">
                  {t(`plans.${plan.code}.desc`)}
                </p>

                <Button
                  type="button"
                  variant={plan.featured ? 'primary' : 'soft'}
                  className="mt-6 w-full"
                  onClick={() => onSelectPlan(plan.code)}
                >
                  {t(`plans.${plan.code}.cta`)}
                </Button>
              </div>

              <div className="mt-6 border-t border-[var(--border-subtle)] pt-5">
                <p className="text-[12px] font-semibold text-[var(--text-primary)]">
                  {t(`plans.${plan.code}.featuresTitle`)}
                </p>
                <ul className="mt-3 space-y-2.5">
                  {(['f1', 'f2', 'f3', 'f4'] as const).map((fKey) => (
                    <li
                      key={fKey}
                      className="flex items-start gap-2.5 text-[13px] text-[var(--text-body)]"
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--surface-sage)] text-[#1f4a42] dark:text-[#cdeee0]">
                        <Check className="h-3 w-3" />
                      </span>
                      <span>{t(`plans.${plan.code}.${fKey}`)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>

      {/* Comparison trigger */}
      <div className="mt-7 text-center">
        <button
          type="button"
          onClick={() => setCompareOpen(true)}
          className="text-[13px] font-semibold text-[var(--text-primary)] underline decoration-[var(--brand-accent)] underline-offset-4 hover:text-[var(--brand-accent-ink)] cursor-pointer"
        >
          {t('compareTrigger')}
        </button>
      </div>

      <Dialog open={compareOpen} onOpenChange={setCompareOpen}>
        <DialogHeader>
          <DialogTitle>{t('compareTitle')}</DialogTitle>
          <DialogDescription>{t('compareDesc')}</DialogDescription>
        </DialogHeader>
        <div className="mt-4 max-h-[60vh] overflow-auto rounded-[12px] border border-[var(--border-subtle)]">
          <table className="w-full text-left text-[12px]">
            <thead className="bg-[var(--bg-elevated)] font-semibold text-[var(--text-primary)]">
              <tr>
                <th className="px-3 py-2.5">{t('comparison.dimension')}</th>
                <th className="px-3 py-2.5">SME</th>
                <th className="px-3 py-2.5">Mid-Market</th>
                <th className="px-3 py-2.5">Enterprise</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {COMPARISON_ROW_KEYS.map((rowKey) => (
                <tr key={rowKey}>
                  <td className="px-3 py-2 font-medium text-[var(--text-primary)]">
                    {t(`comparison.rows.${rowKey}.label`)}
                  </td>
                  <td className="px-3 py-2 text-[var(--text-body)]">
                    {t(`comparison.rows.${rowKey}.sme`)}
                  </td>
                  <td className="px-3 py-2 font-medium text-[var(--text-primary)]">
                    {t(`comparison.rows.${rowKey}.mid`)}
                  </td>
                  <td className="px-3 py-2 text-[var(--text-body)]">
                    {t(`comparison.rows.${rowKey}.ent`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Dialog>
    </section>
  );
}
