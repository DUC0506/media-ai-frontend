'use client';

import { useEffect, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ShieldAlert } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/stores/auth.store';

export function isPlatformAdmin(roles: string[] | undefined, platformRole?: string): boolean {
  if (platformRole === 'ADMIN' || platformRole === 'PLATFORM_ADMIN') {
    return true;
  }
  if (!roles) return false;
  return roles.some(
    (role) => role === 'ROLE_ADMIN' || role === 'ADMIN' || role === 'ROLE_PLATFORM_ADMIN'
  );
}

export function AdminGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname() ?? '/admin';
  const t = useTranslations('admin.guard');
  const tCommon = useTranslations('common');
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      const next = pathname.startsWith('/') ? `?next=${encodeURIComponent(pathname)}` : '';
      router.replace(`/admin/login${next}`);
    }
  }, [isAuthenticated, isLoading, pathname, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)]">
        <LoadingSpinner size="md" text={tCommon('loading')} />
      </div>
    );
  }

  if (!isPlatformAdmin(user?.roles, user?.platformRole)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] p-6">
        <Card className="w-full max-w-md border-rose-500/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg text-rose-700 dark:text-rose-300">
              <ShieldAlert className="h-5 w-5" />
              {t('forbiddenTitle')}
            </CardTitle>
            <CardDescription>{t('forbiddenDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Link href="/admin/login">
              <Button type="button" size="sm">
                {t('adminLoginBtn')}
              </Button>
            </Link>
            <Link href="/studio">
              <Button type="button" size="sm" variant="outline">
                {t('backStudioBtn')}
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
