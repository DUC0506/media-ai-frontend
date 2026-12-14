import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { envConfig } from '@/config/env.config';
import { useAuthStore } from '@/stores/auth.store';
import { useTenantStore } from '@/stores/tenant.store';
import { useUiStore } from '@/stores/ui.store';
import { renderWithProviders } from '@/test/test-utils';
import { IntegrationsWorkspace } from '../components/integrations-workspace';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/channels',
}));

const server = setupServer();

function okEnvelope<T>(result: T, code = 200) {
  return HttpResponse.json(
    {
      success: true,
      code,
      errorCode: null,
      message: 'OK',
      traceId: null,
      timestamp: new Date().toISOString(),
      result,
    },
    { status: code }
  );
}

function seedTenantContext() {
  useAuthStore.getState().setAuth('jwt-telegram', {
    id: 'usr-owner-1',
    email: 'owner@lumeskin.vn',
    roles: ['ROLE_USER'],
    fullName: 'Minh Anh',
  });
  useTenantStore.getState().setActiveOrg('org-1');
  useTenantStore.getState().setActiveWorkspace('ws-1');
  useTenantStore.getState().setActiveBrand('brand-1');

  server.use(
    http.get(`${envConfig.apiBaseUrl}/organizations`, () =>
      okEnvelope({
        content: [
          {
            id: 'org-1',
            name: 'LumeSkin Org',
            slug: 'lumeskin',
            segment: 'SME',
            status: 'ACTIVE',
            strictGovernanceFourEyes: false,
            createdBy: 'usr-owner-1',
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          },
        ],
        page: 0,
        size: 20,
        totalElements: 1,
        totalPages: 1,
        first: true,
        last: true,
      })
    ),
    http.get(`${envConfig.apiBaseUrl}/organizations/org-1/workspaces`, () =>
      okEnvelope({
        content: [
          {
            id: 'ws-1',
            organizationId: 'org-1',
            name: 'Default Workspace',
            slug: 'default',
            status: 'ACTIVE',
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          },
        ],
        page: 0,
        size: 20,
        totalElements: 1,
        totalPages: 1,
        first: true,
        last: true,
      })
    ),
    http.get(`${envConfig.apiBaseUrl}/organizations/org-1/workspaces/ws-1/brands`, () =>
      okEnvelope({
        content: [
          {
            id: 'brand-1',
            organizationId: 'org-1',
            workspaceId: 'ws-1',
            name: 'LumeSkin',
            slug: 'lumeskin',
            primaryLanguage: 'vi',
            status: 'ACTIVE',
            createdAt: '2026-12-01T00:00:00Z',
            updatedAt: '2026-12-01T00:00:00Z',
          },
        ],
        page: 0,
        size: 20,
        totalElements: 1,
        totalPages: 1,
        first: true,
        last: true,
      })
    ),
    http.get(`${envConfig.apiBaseUrl}/connectors`, () => okEnvelope([])),
    http.get(`${envConfig.apiBaseUrl}/organizations/org-1/integrations/connections`, () =>
      okEnvelope({
        content: [],
        page: 0,
        size: 20,
        totalElements: 0,
        totalPages: 0,
        first: true,
        last: true,
      })
    )
  );
}

describe('Telegram Bot Approval-by-Chat UI', () => {
  beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
  afterEach(() => {
    server.resetHandlers();
    vi.clearAllMocks();
    useAuthStore.getState().clearAuth();
    useTenantStore.getState().resetTenant();
    useUiStore.getState().setAdvancedMode(false);
  });
  afterAll(() => server.close());

  it('saves Telegram bot config, links Telegram identity, and dispatches approval card', async () => {
    seedTenantContext();
    useUiStore.getState().setAdvancedMode(true);
    const user = userEvent.setup();

    let savedConfigPayload: Record<string, unknown> | null = null;
    let linkedPayload: Record<string, unknown> | null = null;
    let dispatchedPayload: Record<string, unknown> | null = null;
    const identities: Array<Record<string, unknown>> = [];

    server.use(
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/integrations/telegram`, () =>
        HttpResponse.json(
          {
            success: false,
            code: 404,
            errorCode: 'NOT_FOUND',
            message: 'Active Telegram bot configuration not found',
            traceId: null,
            timestamp: new Date().toISOString(),
            result: null,
          },
          { status: 404 }
        )
      ),
      http.put(
        `${envConfig.apiBaseUrl}/organizations/org-1/integrations/telegram`,
        async ({ request }) => {
          savedConfigPayload = (await request.json()) as Record<string, unknown>;
          return okEnvelope({
            id: 'tg-cfg-1',
            organizationId: 'org-1',
            botUsername: 'media_ai_demo_bot',
            active: true,
            updatedAt: '2026-12-13T03:00:00Z',
            webhookAutoConfigured: true,
            connectionMode: 'POLLING',
          });
        }
      ),
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/integrations/telegram/identities`, () =>
        okEnvelope(identities)
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/integrations/telegram/identities/link`,
        async ({ request }) => {
          linkedPayload = (await request.json()) as Record<string, unknown>;
          const created = {
            id: 'tg-link-1',
            organizationId: 'org-1',
            userId: 'usr-owner-1',
            telegramUserId: String(linkedPayload.telegramUserId),
            telegramChatId: String(linkedPayload.telegramChatId ?? linkedPayload.telegramUserId),
            active: true,
            linkedAt: '2026-12-13T03:01:00Z',
            revokedAt: null,
            createdAt: '2026-12-13T03:01:00Z',
            updatedAt: '2026-12-13T03:01:00Z',
          };
          identities.push(created);
          return okEnvelope(created);
        }
      ),
      http.post(
        `${envConfig.apiBaseUrl}/organizations/org-1/integrations/telegram/workspaces/ws-1/brands/brand-1/notifications/dispatch`,
        async ({ request }) => {
          dispatchedPayload = (await request.json()) as Record<string, unknown>;
          return okEnvelope({
            notificationId: 'tg-noti-123',
            asyncJobId: 'job-tg-123',
            approveCallbackToken: 'tg_cb_app',
            rejectCallbackToken: 'tg_cb_rej',
          });
        }
      )
    );

    renderWithProviders(<IntegrationsWorkspace />);

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Telegram Bot Approvals' })).toBeInTheDocument()
    );
    expect(screen.getByRole('button', { name: 'Zalo OA Approvals' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Telegram Bot Approvals' }));

    await user.type(screen.getByPlaceholderText('Bot Token *'), '123456:TEST_TOKEN');
    await user.click(screen.getByRole('button', { name: 'Connect Telegram Bot' }));

    await waitFor(() =>
      expect(
        screen.getByText('Telegram Bot connected (@media_ai_demo_bot).')
      ).toBeInTheDocument()
    );
    expect(savedConfigPayload).toEqual({
      botToken: '123456:TEST_TOKEN',
    });

    await user.type(screen.getByPlaceholderText('Telegram User ID *'), '555000111');
    await user.click(screen.getByRole('button', { name: 'Link Telegram' }));

    await waitFor(() => expect(screen.getByText('555000111')).toBeInTheDocument());
    expect(linkedPayload).toEqual({ telegramUserId: '555000111' });

    await user.type(screen.getByPlaceholderText('Approval Step ID *'), 'step-1');
    await user.type(screen.getByPlaceholderText('Target User ID *'), 'usr-owner-1');
    await user.click(screen.getByRole('button', { name: 'Send Telegram Card' }));

    await waitFor(() => expect(screen.getByText(/tg-noti-123/)).toBeInTheDocument());
    expect(dispatchedPayload).toEqual({
      approvalStepId: 'step-1',
      targetUserId: 'usr-owner-1',
    });
  });

  it('requires only Bot Token in non-tech mode and shows auto webhook badge', async () => {
    seedTenantContext();
    useUiStore.getState().setAdvancedMode(false);
    const user = userEvent.setup();

    const captured = { body: null as Record<string, unknown> | null };

    server.use(
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/integrations/telegram`, () =>
        HttpResponse.json(
          {
            success: false,
            code: 404,
            errorCode: 'NOT_FOUND',
            message: 'Active Telegram bot configuration not found',
            traceId: null,
            timestamp: new Date().toISOString(),
            result: null,
          },
          { status: 404 }
        )
      ),
      http.get(`${envConfig.apiBaseUrl}/organizations/org-1/integrations/telegram/identities`, () =>
        okEnvelope([])
      ),
      http.put(
        `${envConfig.apiBaseUrl}/organizations/org-1/integrations/telegram`,
        async ({ request }) => {
          captured.body = (await request.json()) as Record<string, unknown>;
          return okEnvelope({
            id: 'tg-cfg-auto',
            organizationId: 'org-1',
            botUsername: 'shop_auto_bot',
            active: true,
            updatedAt: '2026-12-13T03:00:00Z',
            webhookAutoConfigured: true,
            connectionMode: 'WEBHOOK',
            autoDispatchEnabled: true,
          });
        }
      ),
      http.patch(
        `${envConfig.apiBaseUrl}/organizations/org-1/integrations/telegram/auto-dispatch`,
        async ({ request }) => {
          const patchBody = (await request.json()) as { enabled: boolean };
          return okEnvelope({
            id: 'tg-cfg-auto',
            organizationId: 'org-1',
            botUsername: 'shop_auto_bot',
            active: true,
            updatedAt: '2026-12-13T03:01:00Z',
            webhookAutoConfigured: true,
            connectionMode: 'WEBHOOK',
            autoDispatchEnabled: patchBody.enabled,
          });
        }
      )
    );

    renderWithProviders(<IntegrationsWorkspace />);

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Telegram Bot Approvals' })).toBeInTheDocument()
    );
    await user.click(screen.getByRole('button', { name: 'Telegram Bot Approvals' }));

    expect(screen.queryByPlaceholderText('Webhook Secret *')).not.toBeInTheDocument();
    expect(screen.queryByPlaceholderText('Bot Username *')).not.toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('Bot Token *'), '999999:AUTO_TOKEN');
    await user.click(screen.getByRole('button', { name: 'Connect Telegram Bot' }));

    await waitFor(() =>
      expect(screen.getByText('Telegram Bot connected (@shop_auto_bot).')).toBeInTheDocument()
    );
    expect(screen.getByText('Auto Webhook')).toBeInTheDocument();
    expect(captured.body).toEqual({
      botToken: '999999:AUTO_TOKEN',
    });

    const autoSwitch = screen.getByRole('switch', { name: 'Auto-send approval cards to Telegram' });
    expect(autoSwitch).toHaveAttribute('aria-checked', 'true');
    await user.click(autoSwitch);
    await waitFor(() => expect(autoSwitch).toHaveAttribute('aria-checked', 'false'));
  });
});
