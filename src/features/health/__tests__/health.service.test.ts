import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { envConfig } from '@/config/env.config';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import { healthService } from '../services/health.service';

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('healthService', () => {
  it('calls GET /api/health on apiOrigin and unwraps HealthStatus', async () => {
    server.use(
      http.get(`${envConfig.apiOrigin}${API_ENDPOINTS.HEALTH}`, () =>
        HttpResponse.json({
          success: true,
          code: 200,
          errorCode: null,
          message: 'OK',
          traceId: 'trace-health-1',
          timestamp: '2026-12-01T10:00:00Z',
          result: {
            status: 'UP',
            timestamp: '2026-12-01T10:00:00Z',
            service: 'media-ai-backend',
          },
        })
      )
    );

    const status = await healthService.check();
    expect(status).toEqual({
      status: 'UP',
      timestamp: '2026-12-01T10:00:00Z',
      service: 'media-ai-backend',
    });
  });
});
