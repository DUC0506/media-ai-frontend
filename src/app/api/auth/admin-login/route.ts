import { NextRequest } from 'next/server';
import {
  createJsonErrorEnvelope,
  getBackendApiBaseUrl,
  proxyAuthResponse,
} from '@/lib/auth/bff-auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const backendRes = await fetch(`${getBackendApiBaseUrl()}/admin/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(request.headers.get('x-request-id')
          ? { 'X-Request-Id': request.headers.get('x-request-id') as string }
          : {}),
      },
      body,
      cache: 'no-store',
    });
    return proxyAuthResponse(backendRes);
  } catch {
    return createJsonErrorEnvelope(
      502,
      'NETWORK_ERROR',
      'Unable to reach admin authentication service.'
    );
  }
}
