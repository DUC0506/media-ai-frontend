'use client';

import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { LanguageSwitcher } from '@/components/shared/language-switcher';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { Badge } from '@/components/ui/badge';
import { siteConfig } from '@/config/site.config';

export function AppHeader() {
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');

  return (
    <header className="sticky top-[14px] z-40 px-4 sm:px-6">
      <div className="mx-auto flex h-[60px] max-w-[880px] items-center justify-between rounded-[16px] border border-[var(--border-subtle)] bg-[var(--header-surface)] px-4 shadow-ink-card backdrop-blur-[14px]">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-bold tracking-[-0.035em] text-[var(--text-primary)]"
        >
          <span className="relative flex h-8 w-8 items-center justify-center rounded-[10px] bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)] shadow-ink-button">
            <Sparkles className="h-4 w-4" />
            <span
              aria-hidden
              className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[var(--brand-accent)] ring-2 ring-[var(--bg-surface)]"
            />
          </span>
          <span className="text-[17px] leading-none">{tCommon('appName')}</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {siteConfig.navItems.map((item) => {
            const isBootstrapHome = item.href === '/';
            return isBootstrapHome ? (
              <Link
                key={item.key}
                href={item.href}
                className="rounded-[10px] bg-[var(--bg-elevated)] px-3 py-1.5 text-[13px] font-medium text-[var(--text-primary)] transition-colors"
              >
                {tNav(item.key)}
              </Link>
            ) : (
              <span
                key={item.key}
                title={tCommon('comingSoon')}
                className="inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-[13px] font-medium text-[var(--text-muted)] opacity-80"
              >
                {tNav(item.key)}
                <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
                  {tCommon('comingSoon')}
                </Badge>
              </span>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LanguageSwitcher showIcon />
        </div>
      </div>
    </header>
  );
}
