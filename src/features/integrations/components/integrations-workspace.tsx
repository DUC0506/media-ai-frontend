'use client';

import * as React from 'react';
import { Plug } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Card, CardContent } from '@/components/ui/card';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { ConnectionsPanel } from './connections-panel';
import { FileImportsPanel } from './file-imports-panel';
import { ZaloOaPanel } from './zalo-oa-panel';

export function IntegrationsWorkspace() {
  const t = useTranslations('integrations');
  const { activeOrgId, activeWorkspaceId, activeBrandId, isLoading } = useTenantContext();
  const [activeTab, setActiveTab] = React.useState<'connections' | 'imports' | 'zalo'>(
    'connections'
  );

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

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <Plug className="h-5 w-5 text-[var(--brand-accent)]" />
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {t('title')}
          </h1>
        </div>
        <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-2">
        {(['connections', 'imports', 'zalo'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`rounded-[10px] px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === tab
                ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                : 'text-[var(--text-body)] hover:bg-[var(--bg-elevated)]'
            }`}
          >
            {t(`tabs.${tab}`)}
          </button>
        ))}
      </div>

      {activeTab === 'connections' && (
        <ConnectionsPanel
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
      {activeTab === 'zalo' && (
        <ZaloOaPanel
          orgId={activeOrgId}
          workspaceId={activeWorkspaceId}
          brandId={activeBrandId}
        />
      )}
    </div>
  );
}
