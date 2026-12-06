import { NextResponse } from 'next/server';
import type { ResultMessage } from '@/types/api.types';

export const REFRESH_COOKIE_NAME = 'media_ai_rt';
const REFRESH_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export interface BackendAuthResult {
  userId: string;
  email: string;
  fullName: string;
  platformRole: string;
  defaultOrganizationId: string | null;
  defaultWorkspaceId: string | null;
  accessToken: string;
  refreshToken?: string;
  expiresInSeconds: number;
}

export type SanitizedAuthResult = Omit<BackendAuthResult, 'refreshToken'>;

export function getBackendApiBaseUrl(): string {
  const raw =
    process.env.API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    'http://localhost:8080/api/v1';
  return raw.trim().replace(/\/+$/, '');
}

export function setRefreshCookie(response: NextResponse, refreshToken: string): void {
  response.cookies.set(REFRESH_COOKIE_NAME, refreshToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/api/auth',
    maxAge: REFRESH_COOKIE_MAX_AGE_SECONDS,
  });
}

export function clearRefreshCookie(response: NextResponse): void {
  response.cookies.set(REFRESH_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/api/auth',
    maxAge: 0,
  });
}

export function createJsonErrorEnvelope(
  status: number,
  errorCode: string,
  message: string
): NextResponse {
  const body: ResultMessage<null> = {
    success: false,
    code: status,
    errorCode,
    message,
    traceId: null,
    timestamp: new Date().toISOString(),
    result: null,
  };
  return NextResponse.json(body, { status });
}

export async function proxyAuthResponse(
  backendRes: Response,
  options?: { clearCookieOnUnauthorized?: boolean }
): Promise<NextResponse> {
  const rawText = await backendRes.text();
  let parsed: ResultMessage<BackendAuthResult> | null = null;

  try {
    parsed = rawText ? (JSON.parse(rawText) as ResultMessage<BackendAuthResult>) : null;
  } catch {
    return createJsonErrorEnvelope(
      backendRes.status >= 400 ? backendRes.status : 502,
      'BAD_GATEWAY',
      'Invalid response from authentication server'
    );
  }

  if (!parsed) {
    return createJsonErrorEnvelope(
      backendRes.status >= 400 ? backendRes.status : 502,
      'BAD_GATEWAY',
      'Empty response from authentication server'
    );
  }

  if (backendRes.ok && parsed.success && parsed.result) {
    const { refreshToken, ...sanitizedResult } = parsed.result;
    const sanitizedEnvelope: ResultMessage<SanitizedAuthResult> = {
      ...parsed,
      result: sanitizedResult,
    };

    const nextResponse = NextResponse.json(sanitizedEnvelope, { status: backendRes.status });
    if (refreshToken) {
      setRefreshCookie(nextResponse, refreshToken);
    }
    return nextResponse;
  }

  const errorResponse = NextResponse.json(parsed, { status: backendRes.status });
  if (
    options?.clearCookieOnUnauthorized &&
    (backendRes.status === 401 || backendRes.status === 403)
  ) {
    clearRefreshCookie(errorResponse);
  }
  return errorResponse;
}
