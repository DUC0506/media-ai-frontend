export interface AuditLogEntry {
  id: string;
  organizationId: string;
  workspaceId: string | null;
  actorUserId: string | null;
  actorType: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  outcome: 'SUCCESS' | 'FAILURE' | 'DENIED' | string;
  traceId: string | null;
  ipAddress: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface AuditLogFilter {
  action?: string;
  resourceType?: string;
}
