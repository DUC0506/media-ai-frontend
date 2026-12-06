'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useCreateBrandMutation } from '@/features/tenant/hooks/use-tenant-context';
import { ApiError } from '@/lib/api/api-error';
import { notify } from '@/stores/notification.store';

interface CreateBrandDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orgId: string | null;
  workspaceId: string | null;
}

export function CreateBrandDialog({
  open,
  onOpenChange,
  orgId,
  workspaceId,
}: CreateBrandDialogProps) {
  const t = useTranslations('studio.createBrand');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const createBrand = useCreateBrandMutation();

  const schema = React.useMemo(
    () =>
      z.object({
        name: z.string().trim().min(1, t('nameRequired')).max(150),
        industry: z.string().trim().max(100).optional(),
        websiteUrl: z.string().trim().max(512).optional(),
        primaryLanguage: z.enum(['vi', 'en']),
      }),
    [t]
  );

  type FormValues = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      industry: '',
      websiteUrl: '',
      primaryLanguage: locale === 'en' ? 'en' : 'vi',
    },
  });

  const onSubmit = async (values: FormValues) => {
    if (!orgId || !workspaceId) return;
    try {
      const created = await createBrand.mutateAsync({
        orgId,
        workspaceId,
        payload: {
          name: values.name,
          industry: values.industry || undefined,
          websiteUrl: values.websiteUrl || undefined,
          primaryLanguage: values.primaryLanguage,
        },
      });
      notify.success(t('successTitle'), t('successMsg', { name: created.name }));
      reset();
      onOpenChange(false);
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader>
        <DialogTitle>{t('title')}</DialogTitle>
        <DialogDescription>{t('subtitle')}</DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
        <div className="space-y-1.5">
          <label className="block text-[13px] font-semibold text-[var(--text-primary)]">
            {t('nameLabel')}
          </label>
          <Input type="text" placeholder={t('namePlaceholder')} {...register('name')} />
          {errors.name && (
            <p className="text-[11px] font-medium text-rose-500">{errors.name.message}</p>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-[var(--text-primary)]">
              {t('industryLabel')}
            </label>
            <Input type="text" placeholder={t('industryPlaceholder')} {...register('industry')} />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-semibold text-[var(--text-primary)]">
              {t('languageLabel')}
            </label>
            <select
              {...register('primaryLanguage')}
              className="flex h-[46px] w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
            >
              <option value="vi">Tiếng Việt</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[13px] font-semibold text-[var(--text-primary)]">
            {t('websiteLabel')}
          </label>
          <Input type="url" placeholder="https://thuonghieu.vn" {...register('websiteUrl')} />
        </div>

        <DialogFooter>
          <Button type="button" variant="soft" size="sm" onClick={() => onOpenChange(false)}>
            {tCommon('cancel')}
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={createBrand.isPending || !orgId || !workspaceId}
          >
            {createBrand.isPending && <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />}
            {t('submit')}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
