import { cookies } from 'next/headers';
import {
  REFRESH_COOKIE_NAME,
  createJsonErrorEnvelope,
  getBackendApiBaseUrl,
  proxyAuthResponse,
} from '@/lib/auth/bff-auth';

export async function POST() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value;

  if (!refreshToken) {
    return createJsonErrorEnvelope(401, 'UNAUTHORIZED', 'No active refresh session.');
  }

  try {
    const backendRes = await fetch(`${getBackendApiBaseUrl()}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
      cache: 'no-store',
    });

    return proxyAuthResponse(backendRes, { clearCookieOnUnauthorized: true });
  } catch {
    return createJsonErrorEnvelope(
      502,
      'NETWORK_ERROR',
      'Unable to reach authentication service.'
    );
  }
}
