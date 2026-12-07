'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CreditCard, FileSearch, Plug, Receipt, UserCircle2, Users } from 'lucide-react';
import { useTranslations } from 'next-intl';

const SETTINGS_ITEMS = [
  { key: 'team', href: '/settings/team', icon: Users },
  { key: 'billing', href: '/settings/billing', icon: CreditCard },
  { key: 'costLedger', href: '/settings/cost-ledger', icon: Receipt },
  { key: 'auditLogs', href: '/settings/audit-logs', icon: FileSearch },
  { key: 'integrations', href: '/settings/integrations', icon: Plug },
  { key: 'profile', href: '/settings/profile', icon: UserCircle2 },
] as const;

export function OrgSettingsNav() {
  const pathname = usePathname() ?? '';
  const t = useTranslations('settingsNav');

  return (
    <nav
      aria-label={t('ariaLabel')}
      className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-2.5"
    >
      {SETTINGS_ITEMS.map((item) => {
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
  );
}
