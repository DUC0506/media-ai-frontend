'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, Loader2, ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { authService } from '@/features/auth/services/auth.service';
import { ApiError } from '@/lib/api/api-error';
import { useAuthStore } from '@/stores/auth.store';

export function AdminLoginForm() {
  const t = useTranslations('admin.login');
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const result = await authService.adminLogin({ email: email.trim(), password });
      setAuth(result.accessToken, {
        id: result.userId,
        email: result.email,
        fullName: result.fullName,
        displayName: result.fullName,
        platformRole: result.platformRole,
        roles: [`ROLE_${result.platformRole}`],
      });
      router.replace('/admin');
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg(t('genericError'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] p-4">
      <Card className="w-full max-w-md border-[var(--border-subtle)]">
        <CardHeader>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[var(--brand-accent)]" />
            <CardTitle className="text-xl">{t('title')}</CardTitle>
          </div>
          <CardDescription>{t('subtitle')}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div className="flex items-center gap-2 rounded-[10px] border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-1">
              <label
                htmlFor="admin-email"
                className="text-xs font-medium text-[var(--text-body)]"
              >
                {t('emailLabel')}
              </label>
              <Input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@media-ai.vn"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="admin-password"
                className="text-xs font-medium text-[var(--text-body)]"
              >
                {t('passwordLabel')}
              </label>
              <Input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t('submitBtn')}
            </Button>

            <div className="text-center text-xs text-[var(--text-muted)]">
              <Link href="/login" className="underline hover:text-[var(--text-primary)]">
                {t('tenantLoginLink')}
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
