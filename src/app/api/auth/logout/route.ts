import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  REFRESH_COOKIE_NAME,
  clearRefreshCookie,
  getBackendApiBaseUrl,
} from '@/lib/auth/bff-auth';
import type { ResultMessage } from '@/types/api.types';

export async function POST() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value;

  if (refreshToken) {
    try {
      await fetch(`${getBackendApiBaseUrl()}/auth/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
        cache: 'no-store',
      });
    } catch {
      // Best-effort backend logout; always clear the HttpOnly refresh cookie
    }
  }

  const body: ResultMessage<null> = {
    success: true,
    code: 200,
    errorCode: null,
    message: 'Logged out',
    traceId: null,
    timestamp: new Date().toISOString(),
    result: null,
  };
  const response = NextResponse.json(body, { status: 200 });
  clearRefreshCookie(response);
  return response;
}
