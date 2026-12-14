'use client';

import * as React from 'react';
import { FileSpreadsheet, MessageCircle, Plug, Send, Share2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { useConnections } from '../hooks/use-integrations';
import { ConnectionsPanel } from './connections-panel';
import { FileImportsPanel } from './file-imports-panel';
import { TelegramBotPanel } from './telegram-bot-panel';
import { ZaloOaPanel } from './zalo-oa-panel';

type WorkspaceTab = 'connections' | 'telegram' | 'zalo' | 'imports';

const subscribeNoop = () => () => {};

function getTabFromLocation(): WorkspaceTab | null {
  if (typeof window === 'undefined') return null;
  const tabParam = new URLSearchParams(window.location.search).get('tab');
  return tabParam === 'telegram' ||
    tabParam === 'zalo' ||
    tabParam === 'connections' ||
    tabParam === 'imports'
    ? tabParam
    : null;
}

export function IntegrationsWorkspace() {
  const t = useTranslations('integrations');
  const {
    activeOrgId,
    activeWorkspaceId,
    activeBrandId,
    brands,
    isLoading,
  } = useTenantContext();

  const urlTab = React.useSyncExternalStore(subscribeNoop, getTabFromLocation, () => null);
  const [selectedTab, setSelectedTab] = React.useState<WorkspaceTab | null>(null);
  const activeTab: WorkspaceTab = selectedTab ?? urlTab ?? 'connections';
  const setActiveTab = setSelectedTab;

  const connectionsQuery = useConnections(activeOrgId);
  const activeCount = (connectionsQuery.data?.content ?? []).filter(
    (c) => c.status.toUpperCase() === 'ACTIVE' && !c.revokedAt
  ).length;

  const activeBrandName = brands.find((b) => b.id === activeBrandId)?.name ?? null;

  if (isLoading) {
    return <LoadingSpinner text={t('loading')} />;
  }

  if (!activeOrgId) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-sm text-[var(--text-muted)]">
          {t('noOrg')}
        </CardContent>
      </Card>
    );
  }

  const tabs: Array<{
    id: WorkspaceTab;
    icon: React.ComponentType<{ className?: string }>;
    title: string;
    subtitle: string;
    badge?: string;
  }> = [
    {
      id: 'connections',
      icon: Share2,
      title: t('tabs.connections'),
      subtitle: t('tabHints.connections'),
      badge: activeCount > 0 ? t('activeCountBadge', { count: activeCount }) : undefined,
    },
    {
      id: 'telegram',
      icon: Send,
      title: t('tabs.telegram'),
      subtitle: t('tabHints.telegram'),
    },
    {
      id: 'zalo',
      icon: MessageCircle,
      title: t('tabs.zalo'),
      subtitle: t('tabHints.zalo'),
    },
    {
      id: 'imports',
      icon: FileSpreadsheet,
      title: t('tabs.imports'),
      subtitle: t('tabHints.imports'),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[var(--surface-mint)] text-[var(--text-primary)]">
              <Plug className="h-4 w-4 text-[var(--brand-accent)]" />
            </span>
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
              {t('title')}
            </h1>
          </div>
          <p className="mt-1.5 max-w-2xl text-sm text-[var(--text-body)]">{t('subtitle')}</p>
        </div>

        {activeTab !== 'zalo' && (
          <Button
            type="button"
            variant="soft"
            size="sm"
            onClick={() => setActiveTab('zalo')}
            className="shrink-0"
          >
            <MessageCircle className="mr-1.5 h-4 w-4 text-[var(--brand-accent)]" />
            {t('quickZaloShortcut')}
          </Button>
        )}
      </div>

      {/* 4 Visual Tab Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" role="group" aria-label={t('title')}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={isActive}
              aria-label={tab.title}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-start gap-3 rounded-[16px] border p-3.5 text-left transition-all cursor-pointer ${
                isActive
                  ? 'border-[var(--brand-primary)] bg-[var(--bg-surface)] shadow-ink-card'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface)]'
              }`}
            >
              <span
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] ${
                  isActive
                    ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-sm font-semibold text-[var(--text-primary)]">
                    {tab.title}
                  </span>
                  {tab.badge && (
                    <Badge variant="mint" className="px-2 py-0 text-[11px]">
                      {tab.badge}
                    </Badge>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">{tab.subtitle}</p>
              </div>
            </button>
          );
        })}
      </div>

      {activeTab === 'connections' && (
        <ConnectionsPanel
          orgId={activeOrgId}
          workspaceId={activeWorkspaceId}
          brandId={activeBrandId}
          brandName={activeBrandName}
        />
      )}
      {activeTab === 'telegram' && (
        <TelegramBotPanel
          orgId={activeOrgId}
          workspaceId={activeWorkspaceId}
          brandId={activeBrandId}
        />
      )}
      {activeTab === 'zalo' && (
        <ZaloOaPanel
          orgId={activeOrgId}
          workspaceId={activeWorkspaceId}
          brandId={activeBrandId}
        />
      )}
      {activeTab === 'imports' && (
        <FileImportsPanel
          orgId={activeOrgId}
          workspaceId={activeWorkspaceId}
          brandId={activeBrandId}
        />
      )}
    </div>
  );
}
