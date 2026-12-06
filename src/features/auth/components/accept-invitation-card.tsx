'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2, MailCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ApiError } from '@/lib/api/api-error';
import { useAuthStore } from '@/stores/auth.store';
import { notify } from '@/stores/notification.store';
import { useTenantStore } from '@/stores/tenant.store';
import { authService } from '../services/auth.service';

export function AcceptInvitationCard() {
  const t = useTranslations('auth.invitation');
  const router = useRouter();
  const searchParams = useSearchParams();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);
  const setActiveOrg = useTenantStore((s) => s.setActiveOrg);

  const initialToken = searchParams.get('token') ?? '';
  const [token, setToken] = React.useState(initialToken);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const currentNext = initialToken
    ? `/invitations/accept?token=${encodeURIComponent(initialToken)}`
    : '/invitations/accept';

  const handleAccept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) {
      setError(t('tokenRequired'));
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const membership = await authService.acceptInvitation(token.trim());
      setActiveOrg(membership.organizationId);
      notify.success(t('successTitle'), t('successMsg'));
      router.replace('/studio');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t('genericError'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-md p-2">
      <CardHeader className="space-y-2">
        <Badge variant="pill" showDiamond className="w-fit">
          {t('badge')}
        </Badge>
        <CardTitle className="flex items-center gap-2 text-2xl font-semibold">
          <MailCheck className="h-5 w-5 text-[var(--brand-accent)]" />
          {t('title')}
        </CardTitle>
        <CardDescription>{t('subtitle')}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {!isLoading && !isAuthenticated ? (
          <div className="space-y-3 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-[13px] text-[var(--text-body)]">{t('signInFirst')}</p>
            <div className="flex flex-wrap gap-2">
              <Link href={`/login?next=${encodeURIComponent(currentNext)}`} className="flex-1">
                <Button type="button" variant="primary" size="sm" className="w-full">
                  {t('goLogin')}
                </Button>
              </Link>
              <Link href={`/register?next=${encodeURIComponent(currentNext)}`} className="flex-1">
                <Button type="button" variant="soft" size="sm" className="w-full">
                  {t('goRegister')}
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleAccept} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-[var(--text-primary)]">
                {t('tokenLabel')}
              </label>
              <Input
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder={t('tokenPlaceholder')}
                className="font-mono text-xs"
              />
            </div>

            {error && <p className="text-xs font-medium text-rose-500">{error}</p>}

            <Button type="submit" variant="primary" className="w-full" disabled={submitting || isLoading}>
              {submitting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="mr-2 h-4 w-4" />
              )}
              {t('acceptButton')}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
