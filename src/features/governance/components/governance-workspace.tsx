'use client';

import * as React from 'react';
import { Shield } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { BrandSelectionGuard } from '@/features/brand-brain/components/provenance-badge';
import type { BrandScope } from '@/features/brand-brain/types/brand-brain.types';
import { OrgSettingsNav } from '@/features/settings/components/org-settings-nav';
import { useTenantContext } from '@/features/tenant/hooks/use-tenant-context';
import { useUiStore } from '@/stores/ui.store';
import { ComplianceRulesPanel } from './compliance-rules-panel';
import { GovernanceExceptionsPanel } from './governance-exceptions-panel';
import { GovernancePreviewPanel } from './governance-preview-panel';
import { GovernanceRulesPanel } from './governance-rules-panel';

function GovernanceContent({ scope }: { scope: BrandScope }) {
  const t = useTranslations('governance');
  const advancedMode = useUiStore((s) => s.advancedMode);
  const [activeTab, setActiveTab] = React.useState<'rules' | 'preview' | 'exceptions' | 'compliance'>(
    'rules'
  );

  const visibleTabs = advancedMode
    ? (['rules', 'preview', 'exceptions', 'compliance'] as const)
    : (['rules', 'preview'] as const);

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-[var(--brand-accent)]" />
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {t('title')}
          </h1>
        </div>
        <p className="mt-1 text-sm text-[var(--text-body)]">{t('subtitle')}</p>
      </div>

      <OrgSettingsNav />

      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-2">
        {visibleTabs.map((tab) => (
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

      {activeTab === 'rules' && <GovernanceRulesPanel scope={scope} />}
      {activeTab === 'preview' && <GovernancePreviewPanel scope={scope} />}
      {advancedMode && activeTab === 'exceptions' && <GovernanceExceptionsPanel scope={scope} />}
      {advancedMode && activeTab === 'compliance' && <ComplianceRulesPanel scope={scope} />}
    </div>
  );
}

export function GovernanceWorkspace() {
  const { activeOrgId, activeWorkspaceId, activeBrandId } = useTenantContext();

  return (
    <BrandSelectionGuard orgId={activeOrgId} workspaceId={activeWorkspaceId} brandId={activeBrandId}>
      {(scope) => <GovernanceContent scope={scope} />}
    </BrandSelectionGuard>
  );
}
