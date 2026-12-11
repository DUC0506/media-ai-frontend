'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  Brain,
  CalendarDays,
  CheckSquare,
  FlaskConical,
  FolderOpen,
  KanbanSquare,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plug,
  Plus,
  Settings,
  Sparkles,
  Video,
  X,
  Zap,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { AiActivityPopover } from '@/components/layout/ai-activity-popover';
import { LanguageSwitcher } from '@/components/shared/language-switcher';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AuthGuard } from '@/features/auth/components/auth-guard';
import { authService } from '@/features/auth/services/auth.service';
import { SunriseMark } from '@/features/landing/components/landing-header';
import { useEntitlements } from '@/features/subscription/hooks/use-entitlements';
import { CreateBrandDialog } from '@/features/tenant/components/create-brand-dialog';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { useAuthStore } from '@/stores/auth.store';
import { useStudioItemsStore } from '@/stores/studio-items.store';
import { useTenantStore } from '@/stores/tenant.store';
import { useUiStore } from '@/stores/ui.store';

interface NavEntry {
  key: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  matchPrefixes?: string[];
}

interface NavGroup {
  labelKey?: string;
  items: NavEntry[];
}

export function StudioShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations('studio');
  const tCommon = useTranslations('common');
  const pathname = usePathname() ?? '';
  const router = useRouter();

  const user = useAuthStore((s) => s.user);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const resetTenant = useTenantStore((s) => s.resetTenant);
  const isSidebarCollapsed = useUiStore((s) => s.isSidebarCollapsed);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const isMobileNavOpen = useUiStore((s) => s.isMobileNavOpen);
  const setMobileNavOpen = useUiStore((s) => s.setMobileNavOpen);
  const advancedMode = useUiStore((s) => s.advancedMode);
  const hydrateAdvancedMode = useUiStore((s) => s.hydrateAdvancedMode);

  React.useEffect(() => {
    hydrateAdvancedMode();
  }, [hydrateAdvancedMode]);

  const [createBrandOpen, setCreateBrandOpen] = React.useState(false);

  const {
    organizations,
    workspaces,
    brands,
    activeOrgId,
    activeWorkspaceId,
    activeBrandId,
    setActiveOrg,
    setActiveWorkspace,
    setActiveBrand,
  } = useTenantContext();

  const { hasEntitlement, isSmePlan, creditMeter, planName } = useEntitlements(activeOrgId);

  const navGroups: NavGroup[] = [
    {
      items: [{ key: 'today', href: '/studio', icon: LayoutDashboard }],
    },
    {
      labelKey: 'groups.brand',
      items: [
        {
          key: 'brandBrain',
          href: '/brand-brain',
          icon: Brain,
          matchPrefixes: ['/brand-brain', '/onboarding'],
        },
      ],
    },
    {
      labelKey: 'groups.create',
      items: [
        { key: 'campaigns', href: '/campaigns', icon: Sparkles },
        ...(hasEntitlement('VIDEO_STUDIO_ENABLED')
          ? [{ key: 'videoStudio', href: '/video-studio', icon: Video }]
          : []),
        { key: 'library', href: '/library', icon: FolderOpen },
      ],
    },
    {
      labelKey: 'groups.publish',
      items: [
        { key: 'approvals', href: '/approvals', icon: CheckSquare },
        { key: 'calendar', href: '/calendar', icon: CalendarDays },
        { key: 'integrations', href: '/channels', icon: Plug },
        { key: 'tasks', href: '/tasks', icon: KanbanSquare },
      ],
    },
    {
      labelKey: 'groups.insights',
      items: [
        { key: 'opsReports', href: '/ops/reports', icon: BarChart3 },
        ...(!isSmePlan ? [{ key: 'intelligence', href: '/intelligence', icon: Zap }] : []),
      ],
    },
    ...(advancedMode
      ? [
          {
            labelKey: 'groups.advanced',
            items: [
              { key: 'eval', href: '/eval', icon: FlaskConical },
              { key: 'jobs', href: '/jobs', icon: ListChecks },
            ],
          },
        ]
      : []),
  ];

  const isSettingsActive =
    pathname.startsWith('/settings') ||
    pathname.startsWith('/governance') ||
    pathname.startsWith('/workflows');

  const handleLogout = async () => {
    await authService.logout();
    clearAuth();
    resetTenant();
    useStudioItemsStore.getState().clearAll();
    router.replace('/login');
  };

  const renderNavList = (onNavigate?: () => void) => (
    <nav className="space-y-4" aria-label="Studio navigation">
      {navGroups.map((group, groupIndex) => (
        <div key={group.labelKey ?? `group-${groupIndex}`} className="space-y-1">
          {!isSidebarCollapsed && group.labelKey && (
            <p className="px-3 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {t(group.labelKey)}
            </p>
          )}
          {group.items.map((item) => {
            const Icon = item.icon;
            const prefixes = item.matchPrefixes ?? [item.href];
            const isActive = prefixes.some((prefix) =>
              prefix === '/studio'
                ? pathname === '/studio'
                : pathname === prefix || pathname.startsWith(`${prefix}/`)
            );

            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={onNavigate}
                title={isSidebarCollapsed ? t(`nav.${item.key}`) : undefined}
                className={`flex items-center justify-between gap-2.5 rounded-[12px] px-3 py-2 text-[13px] font-semibold transition-colors ${
                  isActive
                    ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)] shadow-xs'
                    : 'text-[var(--text-body)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  {!isSidebarCollapsed && <span>{t(`nav.${item.key}`)}</span>}
                </span>
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );

  return (
    <AuthGuard>
      <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        {/* Desktop Sidebar */}
        <aside
          className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 transition-all lg:flex ${
            isSidebarCollapsed ? 'w-[72px]' : 'w-[244px]'
          }`}
        >
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto pr-0.5">
            <div className="flex items-center justify-between gap-2 px-1">
              <Link href="/" className="flex items-center gap-2.5 font-bold tracking-[-0.035em]">
                <SunriseMark className="h-8 w-8 shrink-0" />
                {!isSidebarCollapsed && (
                  <span className="truncate text-[16px] text-[var(--text-primary)]">
                    {tCommon('appName')}
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={toggleSidebar}
                aria-label={t('toggleSidebar')}
                className="rounded-[8px] p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                {isSidebarCollapsed ? (
                  <PanelLeftOpen className="h-4 w-4" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" />
                )}
              </button>
            </div>

            {!isSidebarCollapsed && planName && (
              <div className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2">
                <p className="font-mono text-[10px] uppercase text-[var(--text-muted)]">
                  {t('activePlan')}
                </p>
                <p className="truncate text-[12px] font-semibold text-[var(--text-primary)]">
                  {planName}
                </p>
              </div>
            )}

            {renderNavList()}
          </div>

          <div className="mt-3 shrink-0 space-y-1 border-t border-[var(--border-subtle)] pt-3">
            <Link
              href="/settings/team"
              title={isSidebarCollapsed ? t('nav.settings') : undefined}
              className={`flex items-center gap-2.5 rounded-[12px] px-3 py-2 text-[13px] font-semibold transition-colors ${
                isSettingsActive
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  : 'text-[var(--text-body)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              <Settings className="h-4 w-4 shrink-0" />
              {!isSidebarCollapsed && <span>{t('nav.settings')}</span>}
            </Link>

            <button
              type="button"
              onClick={() => void handleLogout()}
              title={isSidebarCollapsed ? t('nav.logout') : undefined}
              className="flex w-full items-center gap-2.5 rounded-[12px] px-3 py-2 text-left text-[13px] font-medium text-rose-600 hover:bg-rose-500/10 dark:text-rose-400 cursor-pointer"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {!isSidebarCollapsed && <span>{t('nav.logout')}</span>}
            </button>
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Compact Topbar */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--header-surface)] px-4 backdrop-blur-[14px] sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileNavOpen(!isMobileNavOpen)}
                aria-label={t('toggleSidebar')}
                className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] lg:hidden cursor-pointer"
              >
                {isMobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>

              {/* Tenant Context Selectors */}
              <div className="flex flex-wrap items-center gap-2">
                {organizations.length > 1 && (
                  <select
                    aria-label={t('selectOrg')}
                    value={activeOrgId ?? ''}
                    onChange={(e) => setActiveOrg(e.target.value)}
                    className="h-9 max-w-[150px] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-semibold text-[var(--text-primary)]"
                  >
                    {organizations.map((org) => (
                      <option key={org.id} value={org.id}>
                        {org.name}
                      </option>
                    ))}
                  </select>
                )}

                {workspaces.length > 1 && (
                  <select
                    aria-label={t('selectWorkspace')}
                    value={activeWorkspaceId ?? ''}
                    onChange={(e) => setActiveWorkspace(e.target.value)}
                    className="hidden h-9 max-w-[150px] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-medium text-[var(--text-primary)] sm:block"
                  >
                    {workspaces.map((ws) => (
                      <option key={ws.id} value={ws.id}>
                        {ws.name}
                      </option>
                    ))}
                  </select>
                )}

                {brands.length > 0 && (
                  <select
                    aria-label={t('selectBrand')}
                    value={activeBrandId ?? ''}
                    onChange={(e) => setActiveBrand(e.target.value)}
                    className="h-9 max-w-[170px] rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-semibold text-[var(--text-primary)]"
                  >
                    {brands.map((brand) => (
                      <option key={brand.id} value={brand.id}>
                        {brand.name}
                      </option>
                    ))}
                  </select>
                )}

                <Button
                  type="button"
                  variant="soft"
                  size="sm"
                  onClick={() => setCreateBrandOpen(true)}
                  className="h-9 px-2.5 text-[12px]"
                >
                  <Plus className="mr-1 h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t('newBrandBtn')}</span>
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <AiActivityPopover orgId={activeOrgId} />

              {/* Credit Meter Pill */}
              <Badge
                variant={creditMeter.isWarning || creditMeter.isCritical ? 'apricot' : 'mint'}
                className="hidden text-[11px] font-semibold sm:inline-flex"
              >
                {creditMeter.isUnlimited
                  ? t('creditsUnlimited')
                  : t('creditsPill', {
                      remaining: creditMeter.remaining,
                      limit: creditMeter.limit,
                    })}
              </Badge>

              <ThemeToggle />
              <div className="hidden sm:block">
                <LanguageSwitcher />
              </div>

              <Link
                href="/settings/profile"
                className="flex h-9 items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-[12px] font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#13302b] font-mono text-[10px] text-[#fbfaf7] dark:bg-[#cdeee0] dark:text-[#13302b]">
                  {(user?.fullName || user?.email || 'U').slice(0, 2).toUpperCase()}
                </span>
                <span className="hidden max-w-[110px] truncate md:inline">
                  {user?.fullName || user?.email}
                </span>
              </Link>
            </div>
          </header>

          {/* Mobile Drawer */}
          {isMobileNavOpen && (
            <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:hidden">
              {renderNavList(() => setMobileNavOpen(false))}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                <Link
                  href="/settings/team"
                  onClick={() => setMobileNavOpen(false)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <Settings className="h-3.5 w-3.5" />
                  {t('nav.settings')}
                </Link>
                <div className="flex items-center gap-3">
                  <LanguageSwitcher showIcon />
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="text-xs font-semibold text-rose-600 dark:text-rose-400"
                  >
                    {t('nav.logout')}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Main Content */}
          <main className="mx-auto w-full max-w-[1280px] flex-1 p-4 sm:p-6">{children}</main>
        </div>
      </div>

      <CreateBrandDialog
        open={createBrandOpen}
        onOpenChange={setCreateBrandOpen}
        orgId={activeOrgId}
        workspaceId={activeWorkspaceId}
      />
    </AuthGuard>
  );
}
