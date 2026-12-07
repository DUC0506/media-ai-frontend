import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/api/query-keys';
import { costLedgerService } from '../services/cost-ledger.service';
import type { CostLedgerFilter } from '../types/cost-ledger.types';

export function useCostLedgerSummary(
  orgId: string | null,
  workspaceId?: string | null,
  brandId?: string | null
) {
  return useQuery({
    queryKey: queryKeys.costLedger.summary(orgId ?? 'none'),
    queryFn: () => costLedgerService.getSummary(orgId!, workspaceId, brandId),
    enabled: Boolean(orgId),
  });
}

export function useCostLedgerEntries(orgId: string | null, filter: CostLedgerFilter) {
  const filtersKey = `${filter.capability || 'ALL'}:${filter.providerCode || ''}`;
  return useQuery({
    queryKey: queryKeys.costLedger.entries(orgId ?? 'none', filtersKey),
    queryFn: () => costLedgerService.listEntries(orgId!, filter),
    enabled: Boolean(orgId),
  });
}

export function useAssetCostTrace(orgId: string | null, assetId: string | null) {
  return useQuery({
    queryKey: queryKeys.costLedger.assetTrace(orgId ?? 'none', assetId ?? 'none'),
    queryFn: () => costLedgerService.getAssetCostTrace(orgId!, assetId!),
    enabled: Boolean(orgId && assetId),
  });
}
