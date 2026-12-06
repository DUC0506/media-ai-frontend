'use client';

import { Globe } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { LOCALES } from '@/i18n/config';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/providers/i18n-provider';

interface LanguageSwitcherProps {
  className?: string;
  showIcon?: boolean;
}

export function LanguageSwitcher({ className, showIcon = false }: LanguageSwitcherProps) {
  const { locale, setLocale, isPending } = useLanguage();
  const tNav = useTranslations('nav');

  return (
    <div
      role="group"
      aria-label={tNav('languageSelector')}
      className={cn(
        'inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-0.5 select-none transition-opacity',
        isPending && 'opacity-75 cursor-wait',
        className
      )}
    >
      {showIcon && (
        <Globe className="ml-2 mr-1 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" aria-hidden />
      )}
      {LOCALES.map((lang) => {
        const isActive = locale === lang;
        return (
          <button
            key={lang}
            type="button"
            onClick={() => setLocale(lang)}
            disabled={isPending && isActive}
            aria-pressed={isActive}
            aria-label={`Switch to ${lang === 'vi' ? 'Vietnamese' : 'English'}`}
            className={cn(
              'rounded-full px-2.5 py-1 text-xs font-bold transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] cursor-pointer',
              isActive
                ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)] shadow-xs'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            )}
          >
            {lang.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}
