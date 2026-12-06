'use client';

import * as React from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { notify } from '@/stores/notification.store';
import { SunriseMark } from './landing-header';

interface ClosingCtaFooterProps {
  onOpenEarlyAccess: () => void;
}

export function ClosingCtaFooter({ onOpenEarlyAccess }: ClosingCtaFooterProps) {
  const tCommon = useTranslations('common');
  const tClose = useTranslations('landing.closing');
  const tFoot = useTranslations('landing.footer');
  const [email, setEmail] = React.useState('');
  const [emailError, setEmailError] = React.useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setEmailError(true);
      return;
    }
    setEmailError(false);
    notify.success(
      tFoot('newsletterSuccessTitle'),
      tFoot('newsletterSuccessMsg', { email: trimmed })
    );
    setEmail('');
  };

  return (
    <div className="space-y-16 pb-12">
      {/* Closing Sage Band */}
      <section className="mx-auto max-w-[1180px] px-4 sm:px-7 lg:px-10">
        <div className="grid items-center gap-10 rounded-[28px] border border-[var(--border-subtle)]/70 bg-[var(--surface-sage)] p-7 sm:p-12 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <Badge variant="pill" showDiamond className="w-fit">
              {tClose('pill')}
            </Badge>
            <h2 className="text-[36px] font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--text-primary)] sm:text-[48px]">
              {tClose('title')}
            </h2>
            <p className="max-w-lg text-[16px] leading-[1.6] text-[var(--text-body)]">
              {tClose('subtitle')}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Button type="button" variant="primary" onClick={onOpenEarlyAccess}>
                {tClose('cta')}
              </Button>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                {tClose('note')}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-ink-card lg:rotate-[1.5deg]">
              <div className="flex items-center justify-between gap-2 pb-3">
                <p className="text-[14px] font-semibold text-[var(--text-primary)]">
                  {tClose('cardTitle')}
                </p>
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--brand-accent)]" />
              </div>

              <ul className="space-y-2.5 border-b border-[var(--border-subtle)] pb-4 text-[13px]">
                {[
                  { text: tClose('c1'), done: true },
                  { text: tClose('c2'), done: true },
                  { text: tClose('c3'), done: false },
                ].map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2.5">
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] ${
                        item.done
                          ? 'bg-[#13302b] text-white dark:bg-[#cdeee0] dark:text-[#13302b]'
                          : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                      }`}
                    >
                      {item.done && <Check className="h-3 w-3" />}
                    </span>
                    <span className={item.done ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}>
                      {item.text}
                    </span>
                  </li>
                ))}
              </ul>

              <p className="pt-3 text-[12px] leading-[1.5] text-[var(--text-body)]">
                <strong className="font-semibold text-[var(--text-primary)]">
                  {tClose('tomorrowLabel')}
                </strong>{' '}
                {tClose('tomorrowText')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mx-auto max-w-[1180px] border-t border-[var(--border-subtle)] px-4 pt-12 sm:px-7 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            <div className="flex items-center gap-2.5 font-bold tracking-[-0.035em] text-[var(--text-primary)]">
              <SunriseMark className="h-7 w-7" />
              <span className="text-[17px]">{tCommon('appName')}</span>
            </div>
            <p className="max-w-sm text-[13px] leading-[1.6] text-[var(--text-body)]">
              {tFoot('description')}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div className="space-y-2.5 text-[13px]">
              <p className="font-semibold text-[var(--text-primary)]">{tFoot('col1Title')}</p>
              <ul className="space-y-2 text-[var(--text-body)]">
                <li>
                  <a href="#" className="hover:text-[var(--text-primary)]">
                    {tFoot('col1Home')}
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="hover:text-[var(--text-primary)]">
                    {tFoot('col1Plans')}
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-[var(--text-primary)]">
                    {tFoot('col1Faq')}
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5 text-[13px]">
              <p className="font-semibold text-[var(--text-primary)]">{tFoot('col2Title')}</p>
              <ul className="space-y-2 text-[var(--text-body)]">
                <li>
                  <a href="#product" className="hover:text-[var(--text-primary)]">
                    {tFoot('col2Product')}
                  </a>
                </li>
                <li>
                  <a href="#stories" className="hover:text-[var(--text-primary)]">
                    {tFoot('col2Stories')}
                  </a>
                </li>
                <li>
                  <a href="#setup" className="hover:text-[var(--text-primary)]">
                    {tFoot('col2Setup')}
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5 text-[13px]">
              <p className="font-semibold text-[var(--text-primary)]">{tFoot('col3Title')}</p>
              <ul className="space-y-2 text-[var(--text-body)]">
                <li>
                  <Link href="/status" className="font-medium text-[var(--text-primary)] underline decoration-[var(--brand-accent)] underline-offset-4">
                    {tFoot('col3Status')}
                  </Link>
                </li>
                <li>{tFoot('col3Location')}</li>
                <li>{tFoot('col3Email')}</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Newsletter */}
        <div className="mt-10 max-w-md space-y-2">
          <p className="text-[13px] font-semibold text-[var(--text-primary)]">
            {tFoot('newsletterTitle')}
          </p>
          <p className="text-[12px] text-[var(--text-muted)]">{tFoot('newsletterDesc')}</p>
          <form onSubmit={handleSubscribe} className="flex gap-2 pt-1" noValidate>
            <Input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) setEmailError(false);
              }}
              placeholder={tFoot('newsletterPlaceholder')}
              aria-label={tFoot('newsletterTitle')}
              className="bg-[var(--bg-elevated)]"
            />
            <Button type="submit" variant="primary" className="shrink-0">
              {tFoot('newsletterSubmit')}
            </Button>
          </form>
          {emailError && (
            <p className="text-[11px] font-medium text-rose-500">{tFoot('newsletterError')}</p>
          )}
        </div>

        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-[var(--border-subtle)] pt-6 text-[12px] text-[var(--text-muted)] sm:flex-row">
          <span>{tFoot('copyright')}</span>
          <span className="font-mono text-[11px]">{tFoot('madeIn')}</span>
        </div>
      </footer>
    </div>
  );
}
