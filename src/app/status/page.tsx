'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { AppHeader } from '@/components/layout/app-header';
import { Badge } from '@/components/ui/badge';
import { MorningPanel } from '@/components/ui/morning-panel';
import { BackendStatusCard } from '@/features/health/components/backend-status-card';

export default function StatusPage() {
  const t = useTranslations('status');

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />

      <main className="mx-auto flex w-full max-w-[1180px] flex-1 flex-col gap-8 px-4 py-10 sm:px-7 lg:px-10">
        <MorningPanel className="space-y-4 border border-[var(--border-subtle)]/70">
          <Badge variant="pill" showDiamond className="w-fit">
            {t('badge')}
          </Badge>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[var(--text-primary)] sm:text-[42px]">
            {t('title')}
          </h1>
          <p className="max-w-2xl text-[16px] leading-[1.6] text-[var(--text-body)]">
            {t('subtitle')}
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[14px] font-semibold text-[var(--text-primary)] underline decoration-[var(--brand-accent)] underline-offset-4"
          >
            <ArrowLeft className="h-4 w-4" />
            {t('backHome')}
          </Link>
        </MorningPanel>

        <BackendStatusCard />
      </main>
    </div>
  );
}
