import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { envConfig } from '@/config/env.config';
import { useAuthStore } from '@/stores/auth.store';
import { renderWithProviders } from '@/test/test-utils';
import { McpConnectionsView } from '../components/mcp-connections-view';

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

describe('McpConnectionsView', () => {
  beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
  afterEach(() => {
    server.resetHandlers();
    useAuthStore.getState().clearAuth();
  });
  afterAll(() => server.close());

  it('renders unauthorized state when unauthenticated', () => {
    renderWithProviders(<McpConnectionsView />);
    expect(screen.getByTestId('mcp-connections-unauthorized')).toBeInTheDocument();
  });

  it('renders loading and empty state', async () => {
    useAuthStore.getState().setAuth('jwt-1', {
      id: 'usr-1',
      email: 'owner@mediaai.test',
      roles: ['ROLE_USER'],
      fullName: 'Owner',
    });

    server.use(http.get(`${envConfig.apiBaseUrl}/mcp/connections`, () => okEnvelope([])));
    renderWithProviders(<McpConnectionsView />);
    expect(screen.getByTestId('mcp-connections-loading')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByTestId('mcp-connections-empty')).toBeInTheDocument());
  });

  it('renders active connection list and revokes with confirmation', async () => {
    useAuthStore.getState().setAuth('jwt-1', {
      id: 'usr-1',
      email: 'owner@mediaai.test',
      roles: ['ROLE_USER'],
      fullName: 'Owner',
    });

    let revoked = false;
    server.use(
      http.get(`${envConfig.apiBaseUrl}/mcp/connections`, () =>
        okEnvelope([
          {
            id: 'conn-1',
            organizationId: 'org-1',
            clientId: 'mcp-dcr-1',
            clientName: 'Claude Desktop',
            allowedWorkspaceIds: [],
            allowedBrandIds: [],
            grantedScopes: ['mcp:read', 'mcp:draft'],
            status: revoked ? 'REVOKED' : 'ACTIVE',
            lastUsedAt: '2026-12-16T03:00:00Z',
            revokedAt: revoked ? '2026-12-16T03:05:00Z' : null,
            createdAt: '2026-12-16T02:00:00Z',
          },
        ])
      ),
      http.post(`${envConfig.apiBaseUrl}/mcp/connections/conn-1/revoke`, () => {
        revoked = true;
        return okEnvelope({
          id: 'conn-1',
          organizationId: 'org-1',
          clientId: 'mcp-dcr-1',
          clientName: 'Claude Desktop',
          allowedWorkspaceIds: [],
          allowedBrandIds: [],
          grantedScopes: ['mcp:read', 'mcp:draft'],
          status: 'REVOKED',
          lastUsedAt: '2026-12-16T03:00:00Z',
          revokedAt: '2026-12-16T03:05:00Z',
          createdAt: '2026-12-16T02:00:00Z',
        });
      })
    );

    renderWithProviders(<McpConnectionsView />);
    await waitFor(() => expect(screen.getByText('Claude Desktop')).toBeInTheDocument());
    expect(screen.getByText('mcp:read')).toBeInTheDocument();

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /revoke/i }));
    await user.click(screen.getByRole('button', { name: /confirm revoke/i }));
    await waitFor(() => expect(screen.getByText('REVOKED')).toBeInTheDocument());
  });

  it('renders error state when backend fails', async () => {
    useAuthStore.getState().setAuth('jwt-1', {
      id: 'usr-1',
      email: 'owner@mediaai.test',
      roles: ['ROLE_USER'],
      fullName: 'Owner',
    });
    server.use(
      http.get(`${envConfig.apiBaseUrl}/mcp/connections`, () =>
        HttpResponse.json(
          { success: false, code: 500, errorCode: 'INTERNAL_ERROR', message: 'Server error', result: null },
          { status: 500 }
        )
      )
    );
    renderWithProviders(<McpConnectionsView />);
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Server error'));
  });
});
