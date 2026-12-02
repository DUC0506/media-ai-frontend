'use client';

import { Bell, Cpu, Layers, ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { AppHeader } from '@/components/layout/app-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-10 px-4 py-12 sm:px-6 lg:px-8">
        <section className="space-y-5">
          <Badge variant="primary" className="w-fit">
            {tHome('badge')}
          </Badge>

          <div className="max-w-3xl space-y-3">
            <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl">
              {tHome('title')}
            </h1>
            <p className="text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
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
        </section>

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
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-[var(--brand-primary)]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-base">{pillar.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-[var(--text-muted)]">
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
