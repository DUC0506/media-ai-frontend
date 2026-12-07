import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/api/query-keys';
import { auditLogsService } from '../services/audit-logs.service';
import type { AuditLogFilter } from '../types/audit-logs.types';

export function useAuditLogs(orgId: string | null, filter: AuditLogFilter, page = 0) {
  const filtersKey = `${filter.action || ''}:${filter.resourceType || ''}:${page}`;
  return useQuery({
    queryKey: queryKeys.auditLogs.list(orgId ?? 'none', filtersKey),
    queryFn: () => auditLogsService.listAuditLogs(orgId!, filter, page, 20),
    enabled: Boolean(orgId),
  });
}
