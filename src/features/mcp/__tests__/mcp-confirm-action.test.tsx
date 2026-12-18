import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { envConfig } from '@/config/env.config';
import { useAuthStore } from '@/stores/auth.store';
import { renderWithProviders } from '@/test/test-utils';
import { McpConfirmActionView } from '../components/mcp-confirm-action-view';

const server = setupServer();

function okEnvelope<T>(result: T) {
  return HttpResponse.json({
    success: true,
    code: 200,
    errorCode: null,
    message: 'OK',
    traceId: null,
    timestamp: new Date().toISOString(),
    result,
  });
}

describe('McpConfirmActionView', () => {
  beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
  afterEach(() => {
    server.resetHandlers();
    useAuthStore.getState().clearAuth();
  });
  afterAll(() => server.close());

  it('does not execute on page load and requires explicit authenticated confirmation', async () => {
    useAuthStore.getState().setAuth('jwt-1', {
      id: 'usr-1',
      email: 'owner@mediaai.test',
      roles: ['ROLE_USER'],
      fullName: 'Owner',
    });

    let confirmCalls = 0;
    server.use(
      http.get(`${envConfig.apiBaseUrl}/mcp/actions/act-1`, () =>
        okEnvelope({
          id: 'act-1',
          connectionId: 'conn-1',
          organizationId: 'org-1',
          workspaceId: 'ws-1',
          brandId: 'br-1',
          actionType: 'PREPARE_TEST',
          toolName: 'test_tool',
          actionSummary: 'Generate strategy draft',
          payloadSha256: 'abc123sha',
          estimatedCredits: 5,
          status: confirmCalls > 0 ? 'EXECUTED' : 'PENDING',
          expiresAt: '2026-12-16T04:15:00Z',
          confirmedAt: null,
          executedAt: null,
          createdAt: '2026-12-16T04:00:00Z',
        })
      ),
      http.post(`${envConfig.apiBaseUrl}/mcp/actions/act-1/confirm`, async ({ request }) => {
        const body = (await request.json()) as { payloadSha256: string };
        expect(body.payloadSha256).toBe('abc123sha');
        confirmCalls++;
        return okEnvelope({
          id: 'act-1',
          connectionId: 'conn-1',
          organizationId: 'org-1',
          workspaceId: 'ws-1',
          brandId: 'br-1',
          actionType: 'PREPARE_TEST',
          toolName: 'test_tool',
          actionSummary: 'Generate strategy draft',
          payloadSha256: 'abc123sha',
          estimatedCredits: 5,
          status: 'EXECUTED',
          expiresAt: '2026-12-16T04:15:00Z',
          confirmedAt: '2026-12-16T04:01:00Z',
          executedAt: '2026-12-16T04:01:00Z',
          createdAt: '2026-12-16T04:00:00Z',
        });
      })
    );

    renderWithProviders(<McpConfirmActionView actionId="act-1" />);
    await waitFor(() => expect(screen.getByText('Generate strategy draft')).toBeInTheDocument());
    expect(confirmCalls).toBe(0);
    expect(screen.getByTestId('mcp-action-status')).toHaveTextContent('PENDING');

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /confirm & execute/i }));
    await waitFor(() => expect(screen.getByTestId('mcp-action-status')).toHaveTextContent('EXECUTED'));
    expect(confirmCalls).toBe(1);
    expect(screen.queryByRole('button', { name: /confirm & execute/i })).not.toBeInTheDocument();
  });

  it('handles expired and invalid actions safely', async () => {
    useAuthStore.getState().setAuth('jwt-1', {
      id: 'usr-1',
      email: 'owner@mediaai.test',
      roles: ['ROLE_USER'],
      fullName: 'Owner',
    });

    server.use(
      http.get(`${envConfig.apiBaseUrl}/mcp/actions/act-expired`, () =>
        okEnvelope({
          id: 'act-expired',
          connectionId: 'conn-1',
          organizationId: 'org-1',
          workspaceId: null,
          brandId: null,
          actionType: 'PREPARE_TEST',
          toolName: 'test_tool',
          actionSummary: 'Expired action',
          payloadSha256: 'abc123sha',
          estimatedCredits: 2,
          status: 'EXPIRED',
          expiresAt: '2026-12-16T03:00:00Z',
          confirmedAt: null,
          executedAt: null,
          createdAt: '2026-12-16T02:45:00Z',
        })
      ),
      http.get(`${envConfig.apiBaseUrl}/mcp/actions/act-missing`, () =>
        HttpResponse.json(
          { success: false, code: 404, errorCode: 'NOT_FOUND', message: 'Not found', result: null },
          { status: 404 }
        )
      )
    );

    const { rerender } = renderWithProviders(<McpConfirmActionView actionId="act-expired" />);
    await waitFor(() => expect(screen.getByTestId('mcp-action-status')).toHaveTextContent('EXPIRED'));
    expect(screen.queryByRole('button', { name: /confirm & execute/i })).not.toBeInTheDocument();

    rerender(<McpConfirmActionView actionId="act-missing" />);
    await waitFor(() => expect(screen.getByTestId('mcp-confirm-error')).toBeInTheDocument());
  });
});
