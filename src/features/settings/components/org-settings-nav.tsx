'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  CreditCard,
  FileSearch,
  FlaskConical,
  ListChecks,
  Receipt,
  Shield,
  SlidersHorizontal,
  UserCircle2,
  Users,
  Workflow,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useUiStore } from '@/stores/ui.store';

const CORE_SETTINGS_ITEMS = [
  { key: 'governance', href: '/governance', icon: Shield },
  { key: 'workflows', href: '/workflows', icon: Workflow },
  { key: 'team', href: '/settings/team', icon: Users },
  { key: 'billing', href: '/settings/billing', icon: CreditCard },
  { key: 'costLedger', href: '/settings/cost-ledger', icon: Receipt },
  { key: 'profile', href: '/settings/profile', icon: UserCircle2 },
] as const;

const ADVANCED_SETTINGS_ITEMS = [
  { key: 'eval', href: '/eval', icon: FlaskConical },
  { key: 'jobs', href: '/jobs', icon: ListChecks },
  { key: 'auditLogs', href: '/settings/audit-logs', icon: FileSearch },
] as const;

export function OrgSettingsNav() {
  const pathname = usePathname() ?? '';
  const t = useTranslations('settingsNav');
  const advancedMode = useUiStore((s) => s.advancedMode);
  const toggleAdvancedMode = useUiStore((s) => s.toggleAdvancedMode);
  const hydrateAdvancedMode = useUiStore((s) => s.hydrateAdvancedMode);

  React.useEffect(() => {
    hydrateAdvancedMode();
  }, [hydrateAdvancedMode]);

  const items = advancedMode
    ? [...CORE_SETTINGS_ITEMS, ...ADVANCED_SETTINGS_ITEMS]
    : CORE_SETTINGS_ITEMS;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
      <nav aria-label={t('ariaLabel')} className="flex flex-wrap gap-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.key}
              href={item.href}
              className={`inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                  : 'text-[var(--text-body)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t(item.key)}</span>
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={toggleAdvancedMode}
        aria-pressed={advancedMode}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
          advancedMode
            ? 'border-[var(--brand-accent)] bg-[var(--brand-accent-soft)] text-[var(--brand-accent-ink)]'
            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
        }`}
      >
        <SlidersHorizontal className="h-3 w-3" />
        <span>{t('advancedModeToggle')}</span>
      </button>
    </div>
  );
}
