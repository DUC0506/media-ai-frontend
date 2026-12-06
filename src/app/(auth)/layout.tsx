import type { ReactNode } from 'react';
import Link from 'next/link';
import { LanguageSwitcher } from '@/components/shared/language-switcher';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { SunriseMark } from '@/features/landing/components/landing-header';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col bg-[var(--bg-canvas)]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-80 surface-morning-panel opacity-75"
      />

      <header className="relative z-10 mx-auto flex w-full max-w-[1180px] items-center justify-between px-4 py-5 sm:px-7">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-bold tracking-[-0.035em] text-[var(--text-primary)]"
        >
          <SunriseMark className="h-8 w-8" />
          <span className="text-[18px] leading-none">Media AI Studio</span>
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LanguageSwitcher showIcon />
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8">
        {children}
      </main>
    </div>
  );
}
