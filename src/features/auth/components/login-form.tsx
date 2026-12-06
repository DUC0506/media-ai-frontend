'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ApiError } from '@/lib/api/api-error';
import { useAuthStore } from '@/stores/auth.store';
import { useTenantStore } from '@/stores/tenant.store';
import { authService, sanitizeNextPath } from '../services/auth.service';

export function LoginForm() {
  const t = useTranslations('auth.login');
  const tVal = useTranslations('auth.validation');
  const router = useRouter();
  const searchParams = useSearchParams();
  const setAuth = useAuthStore((s) => s.setAuth);
  const seedDefaults = useTenantStore((s) => s.seedDefaults);
  const [serverError, setServerError] = React.useState<{ message: string; traceId?: string | null } | null>(null);

  const schema = React.useMemo(
    () =>
      z.object({
        email: z.string().trim().email(tVal('emailInvalid')),
        password: z.string().min(1, tVal('passwordRequired')),
      }),
    [tVal]
  );

  type FormValues = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const nextParam = searchParams.get('next');
  const safeNext = sanitizeNextPath(nextParam);

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    try {
      const result = await authService.login(values);
      setAuth(result.accessToken, {
        id: result.userId,
        email: result.email,
        fullName: result.fullName,
        displayName: result.fullName,
        platformRole: result.platformRole,
        roles: [`ROLE_${result.platformRole}`],
      });
      seedDefaults(result.defaultOrganizationId ?? null, result.defaultWorkspaceId ?? null);
      router.replace(safeNext);
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError({ message: err.message, traceId: err.traceId });
      } else {
        setServerError({ message: t('genericError') });
      }
    }
  };

  return (
    <Card className="w-full max-w-md p-2">
      <CardHeader className="space-y-2">
        <Badge variant="pill" showDiamond className="w-fit">
          {t('badge')}
        </Badge>
        <CardTitle className="text-2xl font-semibold tracking-[-0.02em]">{t('title')}</CardTitle>
        <CardDescription>{t('subtitle')}</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[12px] border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="space-y-0.5">
                <p className="font-medium">{serverError.message}</p>
                {serverError.traceId && (
                  <p className="font-mono text-[10px] opacity-80">traceId: {serverError.traceId}</p>
                )}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="login-email" className="block text-[13px] font-semibold text-[var(--text-primary)]">
              {t('emailLabel')}
            </label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder={t('emailPlaceholder')}
              {...register('email')}
            />
            {errors.email && (
              <p className="text-[11px] font-medium text-rose-500">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="login-password" className="block text-[13px] font-semibold text-[var(--text-primary)]">
              {t('passwordLabel')}
            </label>
            <Input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              {...register('password')}
            />
            {errors.password && (
              <p className="text-[11px] font-medium text-rose-500">{errors.password.message}</p>
            )}
          </div>

          <Button type="submit" variant="primary" className="w-full" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {t('submit')}
          </Button>
        </form>

        <p className="mt-5 text-center text-[13px] text-[var(--text-body)]">
          {t('noAccount')}{' '}
          <Link
            href={nextParam ? `/register?next=${encodeURIComponent(nextParam)}` : '/register'}
            className="font-semibold text-[var(--text-primary)] underline decoration-[var(--brand-accent)] underline-offset-4"
          >
            {t('registerLink')}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
