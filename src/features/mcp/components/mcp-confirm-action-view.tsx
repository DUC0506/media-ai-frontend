'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { ApiError } from '@/lib/api/api-error';
import { useAuthStore } from '@/stores/auth.store';
import { mcpService } from '../services/mcp.service';

interface McpConfirmActionViewProps {
  actionId: string;
}

export function McpConfirmActionView({ actionId }: McpConfirmActionViewProps) {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [mutationError, setMutationError] = useState<string | null>(null);

  const queryKey = ['mcp', 'action', actionId] as const;

  // Read-only GET — never executes the pending action on page load
  const actionQuery = useQuery({
    queryKey,
    queryFn: () => mcpService.getPendingAction(actionId),
    enabled: isAuthenticated && Boolean(actionId),
    retry: false,
  });

  const confirmMutation = useMutation({
    mutationFn: (payloadSha256: string) => mcpService.confirmAction(actionId, payloadSha256),
    onSuccess: async () => {
      setMutationError(null);
      await queryClient.invalidateQueries({ queryKey });
    },
    onError: (err) => {
      setMutationError(err instanceof Error ? err.message : 'Unable to confirm action.');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: () => mcpService.rejectAction(actionId),
    onSuccess: async () => {
      setMutationError(null);
      await queryClient.invalidateQueries({ queryKey });
    },
    onError: (err) => {
      setMutationError(err instanceof Error ? err.message : 'Unable to reject action.');
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-2xl p-6" data-testid="mcp-confirm-unauthorized">
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900">
          <h1 className="text-lg font-semibold">Sign In Required</h1>
          <p className="mt-1 text-sm">
            You must sign in as the action owner to review and confirm this MCP action.
          </p>
        </div>
      </div>
    );
  }

  if (actionQuery.isLoading) {
    return (
      <div className="mx-auto max-w-2xl p-6 text-sm text-slate-600" data-testid="mcp-confirm-loading">
        Loading pending action details...
      </div>
    );
  }

  if (actionQuery.isError) {
    const err = actionQuery.error;
    const msg =
      err instanceof ApiError && err.status === 404
        ? 'Pending action not found or you are not authorized to view it.'
        : err instanceof Error
          ? err.message
          : 'Failed to load pending action.';
    return (
      <div className="mx-auto max-w-2xl p-6" data-testid="mcp-confirm-error">
        <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800" role="alert">
          {msg}
        </div>
      </div>
    );
  }

  const action = actionQuery.data;
  if (!action) {
    return null;
  }

  const isPending = action.status === 'PENDING';
  const isBusy = confirmMutation.isPending || rejectMutation.isPending;

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6">
      <header className="space-y-1 border-b pb-4">
        <h1 className="text-2xl font-semibold">Confirm MCP Action</h1>
        <p className="text-sm text-slate-600">
          Review the server-verified operation details below before confirming.
        </p>
      </header>

      {mutationError && (
        <div className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800" role="alert">
          {mutationError}
        </div>
      )}

      <div className="space-y-4 rounded-lg border bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-500">Status</span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              action.status === 'PENDING'
                ? 'bg-amber-100 text-amber-800'
                : action.status === 'EXECUTED' || action.status === 'CONFIRMED'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-100 text-slate-700'
            }`}
            data-testid="mcp-action-status"
          >
            {action.status === 'PENDING' && <Clock className="h-3.5 w-3.5" />}
            {(action.status === 'EXECUTED' || action.status === 'CONFIRMED') && (
              <CheckCircle2 className="h-3.5 w-3.5" />
            )}
            {(action.status === 'EXPIRED' || action.status === 'REJECTED') && (
              <XCircle className="h-3.5 w-3.5" />
            )}
            {action.status}
          </span>
        </div>

        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">Tool / Action</dt>
            <dd className="font-mono font-medium">
              {action.toolName} ({action.actionType})
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Estimated Credits</dt>
            <dd className="font-semibold">{action.estimatedCredits} credits</dd>
          </div>
          <div>
            <dt className="text-slate-500">Organization</dt>
            <dd className="font-mono text-xs">{action.organizationId}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Expires At</dt>
            <dd>{new Date(action.expiresAt).toLocaleString()}</dd>
          </div>
        </dl>

        <div className="rounded-md bg-slate-50 p-3 text-sm">
          <div className="font-medium text-slate-700">Summary</div>
          <p className="mt-1 text-slate-800">{action.actionSummary}</p>
          <div className="mt-2 text-xs text-slate-500">
            Payload Hash (RFC 8785 SHA-256): <code>{action.payloadSha256}</code>
          </div>
        </div>

        {!isPending && (
          <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
            <AlertTriangle className="h-4 w-4 text-slate-500" />
            <span>
              This action is <strong>{action.status}</strong> and cannot be confirmed again.
            </span>
          </div>
        )}

        {isPending && (
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => rejectMutation.mutate()}
              disabled={isBusy}
              className="rounded-md border px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {rejectMutation.isPending ? 'Rejecting...' : 'Reject'}
            </button>
            <button
              type="button"
              onClick={() => confirmMutation.mutate(action.payloadSha256)}
              disabled={isBusy}
              className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
            >
              {confirmMutation.isPending ? 'Confirming...' : 'Confirm & Execute'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
