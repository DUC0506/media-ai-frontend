'use client';

import * as React from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { LanguageSwitcher } from '@/components/shared/language-switcher';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/auth.store';

export function SunriseMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-[10px] bg-[#13302b] text-[#fbfaf7] shadow-ink-button dark:bg-[#cdeee0] dark:text-[#13302b] ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
        <path
          d="M6 16a6 6 0 0 1 12 0"
          stroke="#f2612e"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M4 16h16"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="12" cy="12" r="1.6" fill="#f2612e" />
      </svg>
    </span>
  );
}

interface LandingHeaderProps {
  onOpenEarlyAccess: () => void;
}

export function LandingHeader({ onOpenEarlyAccess }: LandingHeaderProps) {
  const tCommon = useTranslations('common');
  const t = useTranslations('landing.header');
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navLinks = [
    { href: '#product', label: t('product') },
    { href: '#stories', label: t('stories') },
    { href: '#pricing', label: t('pricing') },
    { href: '#faq', label: t('faq') },
  ];

  return (
    <header className="sticky top-[14px] z-40 px-3 sm:px-4">
      <div className="mx-auto max-w-[880px]">
        <div className="flex h-[60px] items-center justify-between rounded-[16px] border border-[var(--border-subtle)] bg-[var(--header-surface)] px-3.5 shadow-ink-card backdrop-blur-[14px] sm:px-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-bold tracking-[-0.035em] text-[var(--text-primary)]"
          >
            <SunriseMark className="h-8 w-8" />
            <span className="text-[18px] leading-none">{tCommon('appName')}</span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex" aria-label="Landing navigation">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-[13px] font-medium text-[var(--text-body)] transition-colors hover:text-[var(--text-primary)]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>
            {isAuthenticated ? (
              <Link href="/studio" className="hidden sm:inline-flex">
                <Button type="button" variant="primary" size="sm">
                  {t('openStudio')}
                </Button>
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden text-[13px] font-semibold text-[var(--text-primary)] hover:text-[var(--brand-accent-ink)] sm:inline-block"
                >
                  {t('signIn')}
                </Link>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={onOpenEarlyAccess}
                  className="hidden sm:inline-flex"
                >
                  {t('cta')}
                </Button>
              </>
            )}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={t('menuLabel')}
              aria-expanded={mobileOpen}
              className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] md:hidden cursor-pointer"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="mt-2 rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-ink-card md:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile landing navigation">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-[10px] px-3 py-2 text-[15px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
              <LanguageSwitcher showIcon />
              {isAuthenticated ? (
                <Link href="/studio" onClick={() => setMobileOpen(false)}>
                  <Button type="button" variant="primary" size="sm">
                    {t('openStudio')}
                  </Button>
                </Link>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="px-2 py-1 text-[13px] font-semibold text-[var(--text-primary)]"
                  >
                    {t('signIn')}
                  </Link>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenEarlyAccess();
                    }}
                  >
                    {t('cta')}
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
