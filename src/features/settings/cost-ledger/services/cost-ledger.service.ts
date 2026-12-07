import { apiClient } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { PageResponse } from '@/types/common.types';
import type {
  AiCostLedgerEntry,
  AssetCostTraceView,
  CostLedgerFilter,
  CostLedgerSummaryView,
} from '../types/cost-ledger.types';

export const costLedgerService = {
  async getSummary(
    orgId: string,
    workspaceId?: string | null,
    brandId?: string | null
  ): Promise<CostLedgerSummaryView> {
    const res = await apiClient.get<CostLedgerSummaryView>(
      API_ENDPOINTS.COST_LEDGER.SUMMARY(orgId),
      {
        params: {
          workspaceId: workspaceId || undefined,
          brandId: brandId || undefined,
        },
      }
    );
    return res.data;
  },

  async listEntries(
    orgId: string,
    filter: CostLedgerFilter = {},
    page = 0,
    size = 20
  ): Promise<PageResponse<AiCostLedgerEntry>> {
    const res = await apiClient.get<PageResponse<AiCostLedgerEntry>>(
      API_ENDPOINTS.COST_LEDGER.ENTRIES(orgId),
      {
        params: {
          capability: filter.capability || undefined,
          providerCode: filter.providerCode?.trim() || undefined,
          page,
          size,
        },
      }
    );
    return res.data;
  },

  async getAssetCostTrace(orgId: string, assetId: string): Promise<AssetCostTraceView> {
    const res = await apiClient.get<AssetCostTraceView>(
      API_ENDPOINTS.COST_LEDGER.ASSET_TRACE(orgId, assetId)
    );
    return res.data;
  },
};
