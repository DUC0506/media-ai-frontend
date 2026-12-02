'use client';

import { AlertTriangle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';

interface ErrorBoundaryViewProps {
  error?: Error;
  reset?: () => void;
  message?: string;
}

export function ErrorBoundaryView({ error, reset, message }: ErrorBoundaryViewProps) {
  const tErrors = useTranslations('errors');
  const tCommon = useTranslations('common');

  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center p-6 text-center">
      <div className="mb-4 rounded-2xl bg-rose-500/15 p-3.5 text-rose-500">
        <AlertTriangle className="h-8 w-8" />
      </div>
      <h2 className="mb-2 text-xl font-bold text-[var(--text-primary)]">
        {tErrors('genericTitle')}
      </h2>
      <p className="mb-6 max-w-md text-sm text-[var(--text-muted)]">
        {message || error?.message || tErrors('genericDescription')}
      </p>
      {reset && (
        <Button onClick={() => reset()} variant="primary">
          {tCommon('retry')}
        </Button>
      )}
    </div>
  );
}
