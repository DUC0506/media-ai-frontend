import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import { useAuthStore } from '@/stores/auth.store';
import { useTenantStore } from '@/stores/tenant.store';
import { renderWithProviders } from '@/test/test-utils';
import { LoginForm } from '../components/login-form';
import { RegisterForm } from '../components/register-form';

const mockReplace = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace, push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  server.resetHandlers();
  useAuthStore.getState().clearAuth();
  useTenantStore.getState().resetTenant();
  mockReplace.mockReset();
});
afterAll(() => server.close());

describe('Auth Forms', () => {
  it('validates and submits LoginForm via BFF and seeds auth + tenant stores', async () => {
    const user = userEvent.setup();
    server.use(
      http.post(`*${API_ENDPOINTS.BFF_AUTH.LOGIN}`, () =>
        HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: {
            userId: 'usr-1',
            email: 'owner@lumeskin.vn',
            fullName: 'Minh Anh',
            platformRole: 'USER',
            defaultOrganizationId: 'org-1',
            defaultWorkspaceId: 'ws-1',
            accessToken: 'jwt-123',
            expiresInSeconds: 900,
          },
        })
      )
    );

    renderWithProviders(<LoginForm />, { locale: 'en' });

    await user.type(screen.getByLabelText('Work email'), 'owner@lumeskin.vn');
    await user.type(screen.getByLabelText('Password'), 'Password123!');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => {
      expect(useAuthStore.getState().isAuthenticated).toBe(true);
    });
    expect(useAuthStore.getState().accessToken).toBe('jwt-123');
    expect(useTenantStore.getState().activeOrgId).toBe('org-1');
    expect(mockReplace).toHaveBeenCalledWith('/studio');
  });

  it('submits RegisterForm with selected segment and navigates to /studio', async () => {
    const user = userEvent.setup();
    let capturedBody: Record<string, unknown> | null = null;

    server.use(
      http.post(`*${API_ENDPOINTS.BFF_AUTH.REGISTER}`, async ({ request }) => {
        capturedBody = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json(
          {
            success: true,
            code: 201,
            errorCode: null,
            message: 'Registered',
            traceId: null,
            timestamp: new Date().toISOString(),
            result: {
              userId: 'usr-2',
              email: 'lead@brand.vn',
              fullName: 'Thu Ha',
              platformRole: 'USER',
              defaultOrganizationId: 'org-2',
              defaultWorkspaceId: 'ws-2',
              accessToken: 'jwt-reg',
              expiresInSeconds: 900,
            },
          },
          { status: 201 }
        );
      })
    );

    renderWithProviders(<RegisterForm />, { locale: 'en' });

    await user.click(screen.getByRole('button', { name: /Mid-Market/i }));
    await user.type(screen.getByLabelText('Full name'), 'Thu Ha');
    await user.type(screen.getByLabelText('Work email'), 'lead@brand.vn');
    await user.type(screen.getByLabelText('Password'), 'StrongPass99');
    await user.click(screen.getByRole('button', { name: /Create account/i }));

    await waitFor(() => {
      expect(useAuthStore.getState().isAuthenticated).toBe(true);
    });
    expect(capturedBody).toMatchObject({
      segment: 'MID_MARKET',
      email: 'lead@brand.vn',
      fullName: 'Thu Ha',
    });
    expect(mockReplace).toHaveBeenCalledWith('/studio');
  });
});
