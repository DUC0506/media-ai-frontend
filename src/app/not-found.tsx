import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { buttonVariants } from '@/components/ui/button';

export default async function NotFoundPage() {
  const t = await getTranslations('errors');

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <p className="font-mono text-5xl font-extrabold text-[var(--brand-primary)]">404</p>
      <h1 className="mt-3 text-2xl font-bold text-[var(--text-primary)]">{t('notFoundTitle')}</h1>
      <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">{t('notFoundDescription')}</p>
      <Link href="/" className={buttonVariants({ variant: 'primary', className: 'mt-6' })}>
        {t('backHome')}
      </Link>
    </div>
  );
}
