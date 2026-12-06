'use client';

import Link from 'next/link';
import { ArrowRight, BrainCircuit, LineChart, MessageSquareQuote, Radar, Zap } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function IntelligenceHubPage() {
  const t = useTranslations('intelligence');

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-[var(--brand-accent)]" />
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {t('title')}
          </h1>
        </div>
        <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <MessageSquareQuote className="h-5 w-5 text-[var(--brand-accent)]" />
              <Badge variant="mint">{t('activeBadge')}</Badge>
            </div>
            <CardTitle className="text-base">{t('cards.vocTitle')}</CardTitle>
            <CardDescription>{t('cards.vocDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/intelligence/voc"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] underline decoration-[var(--brand-accent)] underline-offset-4"
            >
              {t('openCta')}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <Radar className="h-5 w-5 text-[var(--brand-accent)]" />
              <Badge variant="mint">{t('activeBadge')}</Badge>
            </div>
            <CardTitle className="text-base">{t('cards.marketTitle')}</CardTitle>
            <CardDescription>{t('cards.marketDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/intelligence/market"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] underline decoration-[var(--brand-accent)] underline-offset-4"
            >
              {t('openCta')}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <LineChart className="h-5 w-5 text-[var(--brand-accent)]" />
              <Badge variant="mint">{t('activeBadge')}</Badge>
            </div>
            <CardTitle className="text-base">{t('cards.perfTitle')}</CardTitle>
            <CardDescription>{t('cards.perfDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/intelligence/performance"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] underline decoration-[var(--brand-accent)] underline-offset-4"
            >
              {t('openCta')}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <BrainCircuit className="h-5 w-5 text-[var(--brand-accent)]" />
              <Badge variant="mint">{t('activeBadge')}</Badge>
            </div>
            <CardTitle className="text-base">{t('cards.memoryTitle')}</CardTitle>
            <CardDescription>{t('cards.memoryDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/intelligence/memory"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] underline decoration-[var(--brand-accent)] underline-offset-4"
            >
              {t('openCta')}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
