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
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="text-base text-[var(--text-primary)]">{tCommon('appName')}</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            {siteConfig.navItems.map((item) => {
              const isBootstrapHome = item.href === '/';
              return isBootstrapHome ? (
                <Link
                  key={item.key}
                  href={item.href}
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-[var(--text-primary)] bg-[var(--bg-elevated)]"
                >
                  {tNav(item.key)}
                </Link>
              ) : (
                <span
                  key={item.key}
                  title={tCommon('comingSoon')}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-[var(--text-muted)] opacity-70"
                >
                  {tNav(item.key)}
                  <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
                    {tCommon('comingSoon')}
                  </Badge>
                </span>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <LanguageSwitcher showIcon />
        </div>
      </div>
    </header>
  );
}
