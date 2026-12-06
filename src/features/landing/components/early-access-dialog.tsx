'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { notify } from '@/stores/notification.store';
import type { PlanCode } from '../data/landing-content';

interface EarlyAccessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultPlan?: PlanCode;
}

export function EarlyAccessDialog({
  open,
  onOpenChange,
  defaultPlan = 'SME_STARTER',
}: EarlyAccessDialogProps) {
  const t = useTranslations('landing.earlyAccess');
  const tCommon = useTranslations('common');
  const [segment, setSegment] = React.useState<'SME_STARTER' | 'MIDMARKET_GROWTH'>(
    defaultPlan === 'MIDMARKET_GROWTH' || defaultPlan === 'ENTERPRISE_CUSTOM'
      ? 'MIDMARKET_GROWTH'
      : 'SME_STARTER'
  );
  const [website, setWebsite] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [error, setError] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError(true);
      return;
    }
    setError(false);
    notify.success(
      t('successTitle'),
      t('successMsg', {
        segment: segment === 'SME_STARTER' ? 'SME Starter' : 'Mid-Market Growth',
        email: trimmedEmail,
      })
    );
    setEmail('');
    setWebsite('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader>
        <DialogTitle>{t('title')}</DialogTitle>
        <DialogDescription>{t('subtitle')}</DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
        <div className="space-y-2">
          <label className="block text-[12px] font-semibold text-[var(--text-primary)]">
            {t('segmentLabel')}
          </label>
          <div className="grid gap-2 sm:grid-cols-2">
            {(
              [
                { id: 'SME_STARTER', label: t('smeOption') },
                { id: 'MIDMARKET_GROWTH', label: t('midOption') },
              ] as const
            ).map((opt) => {
              const active = segment === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSegment(opt.id)}
                  className={`rounded-[12px] border p-3 text-left text-[12px] font-semibold transition-colors cursor-pointer ${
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
          <label className="block text-[12px] font-semibold text-[var(--text-primary)]">
            {t('websiteLabel')}
          </label>
          <Input
            type="url"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder={t('websitePlaceholder')}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-[12px] font-semibold text-[var(--text-primary)]">
            {t('emailLabel')}
          </label>
          <Input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(false);
            }}
            placeholder={t('emailPlaceholder')}
          />
          {error && <p className="text-[11px] font-medium text-rose-500">{t('emailError')}</p>}
        </div>

        <DialogFooter>
          <Button type="button" variant="soft" size="sm" onClick={() => onOpenChange(false)}>
            {tCommon('cancel')}
          </Button>
          <Button type="submit" variant="primary" size="sm">
            {t('submit')}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
