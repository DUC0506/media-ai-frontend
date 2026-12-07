'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Building2, Cpu, LogOut, Scale, ShieldCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { LanguageSwitcher } from '@/components/shared/language-switcher';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { Badge } from '@/components/ui/badge';
import { authService } from '@/features/auth/services/auth.service';
import { useAuthStore } from '@/stores/auth.store';
import { useTenantStore } from '@/stores/tenant.store';
import { AdminGuard } from './admin-guard';

const ADMIN_NAV = [
  { key: 'portal', href: '/admin', icon: Building2 },
  { key: 'aiProviders', href: '/admin/ai-providers', icon: Cpu },
  { key: 'reconciliation', href: '/admin/reconciliation', icon: Scale },
] as const;

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '/admin';
  const router = useRouter();
  const t = useTranslations('admin.shell');
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const resetTenant = useTenantStore((s) => s.resetTenant);
  const user = useAuthStore((s) => s.user);

  const handleLogout = async () => {
    await authService.logout();
    clearAuth();
    resetTenant();
    router.replace('/admin/login');
  };

  return (
    <AdminGuard>
      <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--header-surface)] backdrop-blur-[14px]">
          <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-4">
              <Link href="/admin" className="flex items-center gap-2 font-semibold">
                <ShieldCheck className="h-5 w-5 text-[var(--brand-accent)]" />
                <span className="text-sm font-bold tracking-[-0.02em] text-[var(--text-primary)]">
                  {t('brand')}
                </span>
              </Link>
              <Badge variant="apricot">{t('isolatedBadge')}</Badge>

              <nav className="hidden items-center gap-1 md:flex" aria-label={t('navAria')}>
                {ADMIN_NAV.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === '/admin'
                      ? pathname === '/admin'
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.key}
                      href={item.href}
                      className={`inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                          : 'text-[var(--text-body)] hover:bg-[var(--bg-elevated)]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{t(`nav.${item.key}`)}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/studio"
                className="hidden text-xs font-medium text-[var(--text-muted)] underline hover:text-[var(--text-primary)] sm:inline"
              >
                {t('toStudioLink')}
              </Link>
              <ThemeToggle />
              <LanguageSwitcher />
              <span className="hidden font-mono text-[11px] text-[var(--text-muted)] md:inline">
                {user?.email}
              </span>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex cursor-pointer items-center gap-1 rounded-[10px] px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{t('logoutBtn')}</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] p-4 sm:p-6">{children}</main>
      </div>
    </AdminGuard>
  );
}
