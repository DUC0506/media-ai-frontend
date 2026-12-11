'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { ApiError } from '@/lib/api/api-error';
import { useCompleteOAuthCallback } from '../hooks/use-integrations';

function subscribeLocation(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('popstate', callback);
  return () => window.removeEventListener('popstate', callback);
}

function getOAuthSearchSnapshot(): string {
  if (typeof window === 'undefined') return 'ssr';
  return `search:${window.location.search}`;
}

function getOAuthSearchServerSnapshot(): string {
  return 'ssr';
}

export function OAuthCallbackView() {
  const t = useTranslations('integrations.oauthCallback');
  const router = useRouter();
  const { activeOrgId, isLoading: isTenantLoading } = useTenantContext();
  const completeOAuthMutation = useCompleteOAuthCallback(activeOrgId);
  const mutateAsyncRef = React.useRef(completeOAuthMutation.mutateAsync);

  React.useEffect(() => {
    mutateAsyncRef.current = completeOAuthMutation.mutateAsync;
  }, [completeOAuthMutation.mutateAsync]);

  const searchSnapshot = React.useSyncExternalStore(
    subscribeLocation,
    getOAuthSearchSnapshot,
    getOAuthSearchServerSnapshot
  );
  const isClientReady = searchSnapshot !== 'ssr';

  const params = React.useMemo(() => {
    if (!isClientReady) return null;
    const rawSearch = searchSnapshot.slice('search:'.length);
    return new URLSearchParams(rawSearch);
  }, [isClientReady, searchSnapshot]);

  const oauthError = params ? params.get('error_description') || params.get('error') : null;
  const code = params?.get('code') ?? null;
  const state = params?.get('state') ?? null;
  const syncError =
    oauthError ?? (isClientReady && (!code || !state) ? t('missingParams') : null);

  const [asyncStatus, setAsyncStatus] = React.useState<'idle' | 'success' | 'error'>('idle');
  const [asyncErrorMessage, setAsyncErrorMessage] = React.useState<string | null>(null);
  const triggeredRef = React.useRef(false);

  React.useEffect(() => {
    if (isTenantLoading || !activeOrgId || !isClientReady) return;
    if (syncError || !code || !state) return;
    if (triggeredRef.current) return;

    triggeredRef.current = true;
    void (async () => {
      try {
        const connection = await mutateAsyncRef.current({
          state,
          authorizationCode: code,
        });
        setAsyncStatus('success');
        router.replace(`/channels?selectTarget=${encodeURIComponent(connection.id)}`);
      } catch (err) {
        setAsyncStatus('error');
        setAsyncErrorMessage(err instanceof ApiError ? err.message : t('exchangeFailed'));
      }
    })();
  }, [activeOrgId, code, isClientReady, isTenantLoading, router, state, syncError, t]);

  const status: 'processing' | 'success' | 'error' = syncError
    ? 'error'
    : asyncStatus === 'idle'
      ? 'processing'
      : asyncStatus;
  const errorMessage = syncError ?? asyncErrorMessage;

  return (
    <div className="mx-auto max-w-lg py-10">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            {status === 'processing' && (
              <Loader2 className="h-5 w-5 animate-spin text-[var(--brand-accent)]" />
            )}
            {status === 'success' && (
              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            )}
            {status === 'error' && <AlertCircle className="h-5 w-5 text-rose-500" />}
            <span>
              {status === 'processing'
                ? t('processingTitle')
                : status === 'success'
                  ? t('successTitle')
                  : t('errorTitle')}
            </span>
          </CardTitle>
          <CardDescription>
            {status === 'processing'
              ? t('processingDesc')
              : status === 'success'
                ? t('successDesc')
                : errorMessage || t('exchangeFailed')}
          </CardDescription>
        </CardHeader>

        {status === 'error' && (
          <CardContent>
            <Link href="/channels" className={buttonVariants({ variant: 'primary', size: 'sm' })}>
              {t('backToChannels')}
            </Link>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
