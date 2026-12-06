'use client';

import { Bell, Cpu, Layers, ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { AppHeader } from '@/components/layout/app-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MorningPanel } from '@/components/ui/morning-panel';
import { BackendStatusCard } from '@/features/health/components/backend-status-card';
import { notify } from '@/stores/notification.store';

export default function HomePage() {
  const tHome = useTranslations('home');
  const tNotifications = useTranslations('notifications');

  const pillars = [
    {
      key: 'contract',
      icon: Layers,
      title: tHome('pillars.contract.title'),
      description: tHome('pillars.contract.description'),
    },
    {
      key: 'security',
      icon: ShieldCheck,
      title: tHome('pillars.security.title'),
      description: tHome('pillars.security.description'),
    },
    {
      key: 'dx',
      icon: Cpu,
      title: tHome('pillars.dx.title'),
      description: tHome('pillars.dx.description'),
    },
  ] as const;

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />

      <main className="mx-auto flex w-full max-w-[1180px] flex-1 flex-col gap-12 px-4 py-10 sm:px-7 lg:px-10">
        <MorningPanel className="space-y-6 border border-[var(--border-subtle)]/70">
          <Badge variant="pill" showDiamond className="w-fit">
            {tHome('badge')}
          </Badge>

          <div className="max-w-3xl space-y-4">
            <h1 className="text-4xl font-semibold leading-[1.06] tracking-[-0.03em] text-[var(--text-primary)] sm:text-[52px]">
              {tHome('title')}
            </h1>
            <p className="text-[17px] leading-[1.6] text-[var(--text-body)]">
              {tHome('subtitle')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              type="button"
              variant="primary"
              onClick={() =>
                notify.success(tNotifications('demoTitle'), tNotifications('demoMessage'))
              }
            >
              <Bell className="mr-2 h-4 w-4" />
              {tHome('testNotification')}
            </Button>
          </div>
        </MorningPanel>

        <BackendStatusCard />

        <section className="space-y-4">
          <h2 className="text-lg font-bold tracking-tight text-[var(--text-primary)]">
            {tHome('architectureTitle')}
          </h2>

          <div className="grid gap-4 md:grid-cols-3">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Card key={pillar.key}>
                  <CardHeader className="pb-3">
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-[12px] bg-[var(--surface-mint)] text-[var(--text-primary)]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-base">{pillar.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-[var(--text-body)]">
                      {pillar.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
