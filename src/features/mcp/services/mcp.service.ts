import { apiClient, withIdempotencyKey } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import type { McpConnectionView, McpPendingActionView } from '../types/mcp.types';

export const mcpService = {
  async listConnections(): Promise<McpConnectionView[]> {
    const { data } = await apiClient.get<McpConnectionView[]>(API_ENDPOINTS.MCP.CONNECTIONS);
    return data;
  },

  async revokeConnection(connectionId: string): Promise<McpConnectionView> {
    const { data } = await apiClient.post<McpConnectionView>(
      API_ENDPOINTS.MCP.REVOKE_CONNECTION(connectionId),
      {},
      withIdempotencyKey()
    );
    return data;
  },

  async getPendingAction(actionId: string): Promise<McpPendingActionView> {
    const { data } = await apiClient.get<McpPendingActionView>(
      API_ENDPOINTS.MCP.ACTION_BY_ID(actionId)
    );
    return data;
  },

  async confirmAction(actionId: string, payloadSha256: string): Promise<McpPendingActionView> {
    const { data } = await apiClient.post<McpPendingActionView>(
      API_ENDPOINTS.MCP.CONFIRM_ACTION(actionId),
      { payloadSha256 },
      withIdempotencyKey()
    );
    return data;
  },

  async rejectAction(actionId: string): Promise<McpPendingActionView> {
    const { data } = await apiClient.post<McpPendingActionView>(
      API_ENDPOINTS.MCP.REJECT_ACTION(actionId),
      {},
      withIdempotencyKey()
    );
    return data;
  },
};
