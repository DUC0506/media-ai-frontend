'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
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

export function RegisterForm() {
  const t = useTranslations('auth.register');
  const tVal = useTranslations('auth.validation');
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const setAuth = useAuthStore((s) => s.setAuth);
  const seedDefaults = useTenantStore((s) => s.seedDefaults);
  const [serverError, setServerError] = React.useState<{ message: string; traceId?: string | null } | null>(null);

  const planParam = searchParams.get('plan');
  const defaultSegment: 'SME' | 'MID_MARKET' =
    planParam === 'MIDMARKET_GROWTH' || planParam === 'ENTERPRISE_CUSTOM' ? 'MID_MARKET' : 'SME';

  const schema = React.useMemo(
    () =>
      z.object({
        fullName: z.string().trim().min(1, tVal('fullNameRequired')).max(150),
        email: z.string().trim().email(tVal('emailInvalid')).max(255),
        password: z.string().min(8, tVal('passwordMin')).max(128),
        organizationName: z.string().trim().max(150).optional(),
        segment: z.enum(['SME', 'MID_MARKET']),
      }),
    [tVal]
  );

  type FormValues = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      organizationName: '',
      segment: defaultSegment,
    },
  });

  const selectedSegment = watch('segment');
  const nextParam = searchParams.get('next');
  const safeNext = sanitizeNextPath(nextParam);

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    try {
      const result = await authService.register({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        organizationName: values.organizationName || undefined,
        segment: values.segment,
        locale,
        timezone: 'Asia/Ho_Chi_Minh',
      });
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
            <label className="block text-[13px] font-semibold text-[var(--text-primary)]">
              {t('segmentLabel')}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'SME', label: t('segmentSme') },
                  { id: 'MID_MARKET', label: t('segmentMid') },
                ] as const
              ).map((opt) => {
                const active = selectedSegment === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setValue('segment', opt.id)}
                    className={`rounded-[12px] border p-2.5 text-left text-[12px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--brand-accent)] bg-[var(--brand-accent-soft)]/60 text-[var(--text-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-body)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-fullname" className="block text-[13px] font-semibold text-[var(--text-primary)]">
              {t('fullNameLabel')}
            </label>
            <Input
              id="reg-fullname"
              type="text"
              autoComplete="name"
              placeholder={t('fullNamePlaceholder')}
              {...register('fullName')}
            />
            {errors.fullName && (
              <p className="text-[11px] font-medium text-rose-500">{errors.fullName.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-org" className="block text-[13px] font-semibold text-[var(--text-primary)]">
              {t('orgLabel')}
            </label>
            <Input
              id="reg-org"
              type="text"
              placeholder={t('orgPlaceholder')}
              {...register('organizationName')}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-email" className="block text-[13px] font-semibold text-[var(--text-primary)]">
              {t('emailLabel')}
            </label>
            <Input
              id="reg-email"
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
            <label htmlFor="reg-password" className="block text-[13px] font-semibold text-[var(--text-primary)]">
              {t('passwordLabel')}
            </label>
            <Input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              placeholder={t('passwordHint')}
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
          {t('hasAccount')}{' '}
          <Link
            href={nextParam ? `/login?next=${encodeURIComponent(nextParam)}` : '/login'}
            className="font-semibold text-[var(--text-primary)] underline decoration-[var(--brand-accent)] underline-offset-4"
          >
            {t('loginLink')}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
