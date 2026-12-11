'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { KeyRound, Loader2, SlidersHorizontal, User } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ErrorBoundaryView } from '@/components/shared/error-boundary-view';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { OrgSettingsNav } from '@/features/settings/components/org-settings-nav';
import { ApiError } from '@/lib/api/api-error';
import { queryKeys } from '@/lib/api/query-keys';
import { useAuthStore } from '@/stores/auth.store';
import { notify } from '@/stores/notification.store';
import { useUiStore } from '@/stores/ui.store';
import { authService } from '../services/auth.service';
import type { UserProfileView } from '../types/auth.types';

function ProfileFormCard({ profile }: { profile: UserProfileView }) {
  const t = useTranslations('profile');
  const tVal = useTranslations('auth.validation');
  const queryClient = useQueryClient();
  const updateUser = useAuthStore((s) => s.updateUser);

  const schema = React.useMemo(
    () =>
      z.object({
        fullName: z.string().trim().min(1, tVal('fullNameRequired')).max(150),
        avatarUrl: z.string().trim().max(512).optional(),
        locale: z.enum(['vi', 'en']),
        timezone: z.string().trim().min(1).max(64),
      }),
    [tVal]
  );

  type FormValues = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: profile.fullName ?? '',
      avatarUrl: profile.avatarUrl ?? '',
      locale: profile.locale === 'en' ? 'en' : 'vi',
      timezone: profile.timezone ?? 'Asia/Ho_Chi_Minh',
    },
  });

  const mutation = useMutation({
    mutationFn: (values: FormValues) =>
      authService.updateProfile({
        fullName: values.fullName,
        avatarUrl: values.avatarUrl || undefined,
        locale: values.locale,
        timezone: values.timezone,
      }),
    onSuccess: async (updated) => {
      updateUser({
        fullName: updated.fullName,
        displayName: updated.fullName,
        avatarUrl: updated.avatarUrl ?? undefined,
        locale: updated.locale,
        timezone: updated.timezone,
      });
      await queryClient.invalidateQueries({ queryKey: queryKeys.users.me() });
      notify.success(t('savedTitle'), t('savedMsg'));
    },
    onError: (err) => {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    },
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <User className="h-4 w-4 text-[var(--brand-accent)]" />
            {t('infoTitle')}
          </CardTitle>
          <Badge variant="mint" className="font-mono text-[11px]">
            {profile.platformRole}
          </Badge>
        </div>
        <CardDescription>{profile.email}</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-[var(--text-primary)]">
                {t('fullNameLabel')}
              </label>
              <Input type="text" {...register('fullName')} />
              {errors.fullName && (
                <p className="text-[11px] font-medium text-rose-500">{errors.fullName.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-[var(--text-primary)]">
                {t('timezoneLabel')}
              </label>
              <Input type="text" className="font-mono text-xs" {...register('timezone')} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-[var(--text-primary)]">
                {t('avatarLabel')}
              </label>
              <Input type="url" placeholder="https://..." {...register('avatarUrl')} />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-[var(--text-primary)]">
                {t('localeLabel')}
              </label>
              <select
                {...register('locale')}
                className="flex h-[46px] w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
              >
                <option value="vi">Tiếng Việt (vi)</option>
                <option value="en">English (en)</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <Button type="submit" variant="primary" size="sm" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />}
              {t('saveBtn')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function PasswordFormCard() {
  const t = useTranslations('profile');
  const tVal = useTranslations('auth.validation');

  const schema = React.useMemo(
    () =>
      z.object({
        currentPassword: z.string().min(1, tVal('passwordRequired')),
        newPassword: z.string().min(8, tVal('passwordMin')).max(128),
      }),
    [tVal]
  );

  type FormValues = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: '', newPassword: '' },
  });

  const mutation = useMutation({
    mutationFn: (values: FormValues) => authService.changePassword(values),
    onSuccess: () => {
      reset();
      notify.success(t('passwordSavedTitle'), t('passwordSavedMsg'));
    },
    onError: (err) => {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <KeyRound className="h-4 w-4 text-[var(--brand-accent)]" />
          {t('passwordTitle')}
        </CardTitle>
        <CardDescription>{t('passwordDesc')}</CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-[var(--text-primary)]">
                {t('currentPasswordLabel')}
              </label>
              <Input type="password" autoComplete="current-password" {...register('currentPassword')} />
              {errors.currentPassword && (
                <p className="text-[11px] font-medium text-rose-500">
                  {errors.currentPassword.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="block text-[13px] font-semibold text-[var(--text-primary)]">
                {t('newPasswordLabel')}
              </label>
              <Input type="password" autoComplete="new-password" {...register('newPassword')} />
              {errors.newPassword && (
                <p className="text-[11px] font-medium text-rose-500">
                  {errors.newPassword.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <Button type="submit" variant="soft" size="sm" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />}
              {t('passwordBtn')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export function ProfileSettingsView() {
  const t = useTranslations('profile');
  const tCommon = useTranslations('common');
  const advancedMode = useUiStore((s) => s.advancedMode);
  const setAdvancedMode = useUiStore((s) => s.setAdvancedMode);

  const profileQuery = useQuery({
    queryKey: queryKeys.users.me(),
    queryFn: () => authService.getProfile(),
  });

  if (profileQuery.isLoading) {
    return <LoadingSpinner text={tCommon('loading')} />;
  }

  if (profileQuery.isError || !profileQuery.data) {
    return (
      <ErrorBoundaryView
        message={profileQuery.error instanceof ApiError ? profileQuery.error.message : undefined}
        reset={() => void profileQuery.refetch()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
          {t('pageTitle')}
        </h1>
        <p className="mt-1 text-sm text-[var(--text-body)]">{t('pageSubtitle')}</p>
      </div>

      <OrgSettingsNav />

      <ProfileFormCard key={profileQuery.data.updatedAt} profile={profileQuery.data} />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <SlidersHorizontal className="h-4 w-4 text-[var(--brand-accent)]" />
            {t('advancedCardTitle')}
          </CardTitle>
          <CardDescription>{t('advancedCardDesc')}</CardDescription>
        </CardHeader>
        <CardContent>
          <label className="flex cursor-pointer items-start gap-3 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
            <input
              type="checkbox"
              checked={advancedMode}
              onChange={(e) => setAdvancedMode(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[var(--brand-accent)]"
            />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                {t('advancedModeLabel')}
              </p>
              <p className="text-xs text-[var(--text-body)]">{t('advancedModeHint')}</p>
            </div>
          </label>
        </CardContent>
      </Card>

      <PasswordFormCard />
    </div>
  );
}
