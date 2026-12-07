import { apiClient } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { PageResponse } from '@/types/common.types';
import type { AuditLogEntry, AuditLogFilter } from '../types/audit-logs.types';

export const auditLogsService = {
  async listAuditLogs(
    orgId: string,
    filter: AuditLogFilter = {},
    page = 0,
    size = 20
  ): Promise<PageResponse<AuditLogEntry>> {
    const res = await apiClient.get<PageResponse<AuditLogEntry>>(
      API_ENDPOINTS.AUDIT_LOGS.LIST(orgId),
      {
        params: {
          action: filter.action?.trim() || undefined,
          resourceType: filter.resourceType?.trim() || undefined,
          page,
          size,
        },
      }
    );
    return res.data;
  },
};
