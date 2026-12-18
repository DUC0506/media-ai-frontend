'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ShieldAlert, ShieldCheck, Trash2 } from 'lucide-react';
import { ApiError } from '@/lib/api/api-error';
import { useAuthStore } from '@/stores/auth.store';
import { mcpService } from '../services/mcp.service';
import type { McpConnectionView } from '../types/mcp.types';

const MCP_CONNECTIONS_KEY = ['mcp', 'connections'] as const;

export function McpConnectionsView() {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [pendingRevoke, setPendingRevoke] = useState<McpConnectionView | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const connectionsQuery = useQuery({
    queryKey: MCP_CONNECTIONS_KEY,
    queryFn: () => mcpService.listConnections(),
    enabled: isAuthenticated,
  });

  const revokeMutation = useMutation({
    mutationFn: (connectionId: string) => mcpService.revokeConnection(connectionId),
    onSuccess: async () => {
      setPendingRevoke(null);
      setActionError(null);
      await queryClient.invalidateQueries({ queryKey: MCP_CONNECTIONS_KEY });
    },
    onError: (err) => {
      setActionError(err instanceof Error ? err.message : 'Unable to revoke MCP connection.');
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-4xl p-6" data-testid="mcp-connections-unauthorized">
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900">
          <h1 className="text-lg font-semibold">Authentication Required</h1>
          <p className="mt-1 text-sm">
            Please sign in to manage your connected Remote MCP clients.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <header className="space-y-1 border-b pb-4">
        <h1 className="text-2xl font-semibold">MCP Connections</h1>
        <p className="text-sm text-slate-600">
          Each external AI client connection is bound to a single organization and restricted to its
          granted scopes intersected with your live role permissions. Tokens and secrets are never
          displayed.
        </p>
      </header>

      {actionError && (
        <div className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800" role="alert">
          {actionError}
        </div>
      )}

      {connectionsQuery.isLoading && (
        <div className="rounded-lg border p-6 text-sm text-slate-600" data-testid="mcp-connections-loading">
          Loading MCP connections...
        </div>
      )}

      {connectionsQuery.isError && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800" role="alert">
          {connectionsQuery.error instanceof ApiError && connectionsQuery.error.status === 401
            ? 'Your session is unauthorized or expired. Please sign in again.'
            : connectionsQuery.error instanceof Error
              ? connectionsQuery.error.message
              : 'Failed to load MCP connections.'}
        </div>
      )}

      {connectionsQuery.isSuccess && connectionsQuery.data.length === 0 && (
        <div className="rounded-lg border border-dashed p-8 text-center text-sm text-slate-600" data-testid="mcp-connections-empty">
          No external MCP clients are currently connected to your account.
        </div>
      )}

      {connectionsQuery.isSuccess && connectionsQuery.data.length > 0 && (
        <div className="space-y-4">
          {connectionsQuery.data.map((conn) => (
            <div
              key={conn.id}
              className="flex flex-col justify-between gap-4 rounded-lg border bg-white p-4 shadow-sm sm:flex-row sm:items-center"
              data-testid={`mcp-conn-${conn.id}`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {conn.status === 'ACTIVE' ? (
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <ShieldAlert className="h-4 w-4 text-slate-400" />
                  )}
                  <span className="font-medium">{conn.clientName}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      conn.status === 'ACTIVE'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {conn.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Organization: <code>{conn.organizationId}</code> • Client ID:{' '}
                  <code>{conn.clientId}</code>
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {conn.grantedScopes.map((scope) => (
                    <span
                      key={scope}
                      className="rounded bg-slate-100 px-2 py-0.5 text-xs font-mono text-slate-700"
                    >
                      {scope}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-slate-500">
                  Created: {new Date(conn.createdAt).toLocaleString()}
                  {conn.lastUsedAt ? ` • Last used: ${new Date(conn.lastUsedAt).toLocaleString()}` : ''}
                </p>
              </div>

              {conn.status === 'ACTIVE' && (
                <button
                  type="button"
                  onClick={() => setPendingRevoke(conn)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Revoke
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {pendingRevoke && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md space-y-4 rounded-lg bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold">Revoke MCP Connection?</h2>
            <p className="text-sm text-slate-600">
              Revoking <strong>{pendingRevoke.clientName}</strong> will immediately invalidate its
              refresh tokens and block further MCP requests.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingRevoke(null)}
                className="rounded-md border px-3 py-1.5 text-sm"
                disabled={revokeMutation.isPending}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => revokeMutation.mutate(pendingRevoke.id)}
                className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
                disabled={revokeMutation.isPending}
              >
                {revokeMutation.isPending ? 'Revoking...' : 'Confirm Revoke'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
