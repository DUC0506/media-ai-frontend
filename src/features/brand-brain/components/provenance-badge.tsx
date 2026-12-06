'use client';

import * as React from 'react';
import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MorningPanel } from '@/components/ui/morning-panel';
import { CreateBrandDialog } from '@/features/tenant/components/create-brand-dialog';
import type { BrandScope } from '../types/brand-brain.types';

export function ProvenanceBadge({ status }: { status: string }) {
  const t = useTranslations('brandBrain.provenance');

  if (status === 'SOURCE_VERIFIED') {
    return (
      <Badge variant="mint" className="font-mono text-[10px]">
        {t('SOURCE_VERIFIED')}
      </Badge>
    );
  }
  if (status === 'AI_INFERRED') {
    return (
      <Badge variant="apricot" className="font-mono text-[10px]">
        {t('AI_INFERRED')}
      </Badge>
    );
  }
  if (status === 'USER_CONFIRMED') {
    return (
      <Badge
        variant="default"
        className="border-transparent bg-[#13302b] font-mono text-[10px] text-[#fbfaf7] dark:bg-[#cdeee0] dark:text-[#13302b]"
      >
        {t('USER_CONFIRMED')}
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="font-mono text-[10px]">
      {t('UNKNOWN')}
    </Badge>
  );
}

export function BrandSelectionGuard({
  orgId,
  workspaceId,
  brandId,
  children,
}: {
  orgId: string | null;
  workspaceId: string | null;
  brandId: string | null;
  children: (scope: BrandScope) => React.ReactNode;
}) {
  const t = useTranslations('studio.dashboard');
  const [createOpen, setCreateOpen] = React.useState(false);

  if (!orgId || !workspaceId || !brandId) {
    return (
      <>
        <MorningPanel className="border border-[var(--border-subtle)]/70 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="space-y-2">
              <Badge variant="pill" showDiamond className="w-fit">
                {t('emptyBrandPill')}
              </Badge>
              <h2 className="text-xl font-semibold text-[var(--text-primary)]">
                {t('emptyBrandTitle')}
              </h2>
              <p className="max-w-xl text-sm text-[var(--text-body)]">{t('emptyBrandDesc')}</p>
            </div>
            <Button type="button" variant="primary" onClick={() => setCreateOpen(true)}>
              <Plus className="mr-1.5 h-4 w-4" />
              {t('emptyBrandCta')}
            </Button>
          </div>
        </MorningPanel>

        <CreateBrandDialog
          open={createOpen}
          onOpenChange={setCreateOpen}
          orgId={orgId}
          workspaceId={workspaceId}
        />
      </>
    );
  }

  return <>{children({ orgId, workspaceId, brandId })}</>;
}
