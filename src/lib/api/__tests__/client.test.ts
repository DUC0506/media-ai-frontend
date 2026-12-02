import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { envConfig } from '@/config/env.config';
import { ApiError } from '@/lib/api/api-error';
import { apiClient, withIdempotencyKey } from '@/lib/api/client';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import { useAuthStore } from '@/stores/auth.store';
import { API_ERROR_CODES } from '@/types/api.types';

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  server.resetHandlers();
  useAuthStore.getState().clearAuth();
});
afterAll(() => server.close());

describe('apiClient', () => {
  beforeEach(() => {
    useAuthStore.getState().clearAuth();
  });

  it('unwraps ResultMessage<T> on success and attaches X-Request-Id header', async () => {
    let capturedRequestId: string | null = null;
    let capturedAuth: string | null = null;

    useAuthStore.getState().setAccessTokenOnly('token-123');

    server.use(
      http.get(`${envConfig.apiBaseUrl}/demo`, ({ request }) => {
        capturedRequestId = request.headers.get('x-request-id');
        capturedAuth = request.headers.get('authorization');
        return HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: 'trace-abc',
          timestamp: new Date().toISOString(),
          result: { id: 'item-1', label: 'Sample' },
        });
      })
    );

    const response = await apiClient.get<{ id: string; label: string }>('/demo');

    expect(response.data).toEqual({ id: 'item-1', label: 'Sample' });
    expect(capturedRequestId).toBeTruthy();
    expect(capturedAuth).toBe('Bearer token-123');
  });

  it('rejects with ApiError when ResultMessage has success=false on HTTP 200', async () => {
    server.use(
      http.get(`${envConfig.apiBaseUrl}/logical-fail`, () =>
        HttpResponse.json({
          success: false,
          code: 400,
          errorCode: API_ERROR_CODES.VALIDATION_ERROR,
          message: 'Invalid payload',
          traceId: 'trace-val-1',
          timestamp: new Date().toISOString(),
          result: [{ field: 'prompt', message: 'Prompt must not be blank' }],
        })
      )
    );

    await expect(apiClient.get('/logical-fail')).rejects.toMatchObject({
      name: 'ApiError',
      status: 400,
      code: API_ERROR_CODES.VALIDATION_ERROR,
      message: 'Invalid payload',
      traceId: 'trace-val-1',
      fieldErrors: [{ field: 'prompt', message: 'Prompt must not be blank' }],
    });
  });

  it('maps HTTP 429 rate-limit error with Retry-After and traceId', async () => {
    server.use(
      http.post(`${envConfig.apiBaseUrl}/jobs`, () =>
        HttpResponse.json(
          {
            success: false,
            code: 429,
            errorCode: API_ERROR_CODES.RATE_LIMIT_EXCEEDED,
            message: 'Too many requests',
            traceId: 'trace-429',
            timestamp: new Date().toISOString(),
            result: null,
          },
          {
            status: 429,
            headers: {
              'Retry-After': '15',
            },
          }
        )
      )
    );

    let caught: unknown;
    try {
      await apiClient.post('/jobs', {}, withIdempotencyKey('idem-key-1'));
    } catch (err) {
      caught = err;
    }

    expect(caught).toBeInstanceOf(ApiError);
    const apiErr = caught as ApiError;
    expect(apiErr.status).toBe(429);
    expect(apiErr.code).toBe(API_ERROR_CODES.RATE_LIMIT_EXCEEDED);
    expect(apiErr.traceId).toBe('trace-429');
    expect(apiErr.retryAfter).toBe(15);
  });

  it('queues concurrent 401 requests, performs one silent refresh, and retries', async () => {
    let refreshCount = 0;
    let protectedCalls = 0;

    useAuthStore.getState().setAuth('expired-token', {
      id: 'user-1',
      email: 'creator@media-ai.local',
      roles: ['ROLE_USER'],
    });

    server.use(
      http.get(`${envConfig.apiBaseUrl}/protected`, ({ request }) => {
        protectedCalls += 1;
        const auth = request.headers.get('authorization');
        if (auth === 'Bearer fresh-token') {
          return HttpResponse.json({
            success: true,
            code: 200,
            errorCode: null,
            message: 'OK',
            traceId: null,
            timestamp: new Date().toISOString(),
            result: { ok: true },
          });
        }
        return HttpResponse.json(
          {
            success: false,
            code: 401,
            errorCode: API_ERROR_CODES.TOKEN_EXPIRED,
            message: 'Token expired',
            traceId: 'trace-401',
            timestamp: new Date().toISOString(),
            result: null,
          },
          { status: 401 }
        );
      }),
      http.post(`${envConfig.apiBaseUrl}${API_ENDPOINTS.AUTH.REFRESH}`, () => {
        refreshCount += 1;
        return HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'Refreshed',
          traceId: null,
          timestamp: new Date().toISOString(),
          result: { accessToken: 'fresh-token' },
        });
      })
    );

    const [first, second] = await Promise.all([
      apiClient.get<{ ok: boolean }>('/protected'),
      apiClient.get<{ ok: boolean }>('/protected'),
    ]);

    expect(first.data).toEqual({ ok: true });
    expect(second.data).toEqual({ ok: true });
    expect(refreshCount).toBe(1);
    expect(protectedCalls).toBe(4);
    expect(useAuthStore.getState().accessToken).toBe('fresh-token');
  });

  it('builds Idempotency-Key header config helper', () => {
    const explicit = withIdempotencyKey('custom-idem-1');
    expect(explicit.headers).toEqual({ 'Idempotency-Key': 'custom-idem-1' });

    const generated = withIdempotencyKey();
    expect(typeof (generated.headers as Record<string, string>)['Idempotency-Key']).toBe('string');
  });
});
