import axios, { type AxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';
import { envConfig } from '@/config/env.config';
import { useAuthStore } from '@/stores/auth.store';
import { API_ERROR_CODES, type ResultMessage } from '@/types/api.types';
import { ApiError, isValidationErrorDetailArray } from './api-error';
import { API_ENDPOINTS } from './endpoints';

export function generateRequestId(): string {
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function withIdempotencyKey(key?: string): Pick<AxiosRequestConfig, 'headers'> {
  return {
    headers: {
      'Idempotency-Key': key ?? generateRequestId(),
    },
  };
}

export const apiClient = axios.create({
  baseURL: envConfig.apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
  timeout: 30000,
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: string | null) => void;
  reject: (reason?: unknown) => void;
}> = [];

function processQueue(error: unknown, token: string | null = null): void {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
}

function isResultMessageEnvelope(payload: unknown): payload is ResultMessage<unknown> {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    !Array.isArray(payload) &&
    'success' in payload &&
    'result' in payload
  );
}

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const { accessToken } = useAuthStore.getState();

    if (config.headers) {
      if (accessToken && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
      if (!config.headers['X-Request-Id']) {
        config.headers['X-Request-Id'] = generateRequestId();
      }
    }

    return config;
  },
  (error: unknown) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => {
    const payload = response.data;
    if (isResultMessageEnvelope(payload)) {
      if (!payload.success) {
        const fieldErrors = isValidationErrorDetailArray(payload.result) ? payload.result : undefined;
        return Promise.reject(
          new ApiError({
            status: payload.code || response.status,
            message: payload.message || 'Request failed',
            code: payload.errorCode || API_ERROR_CODES.API_ERROR,
            traceId: payload.traceId,
            fieldErrors,
            details: fieldErrors ? undefined : payload.result,
          })
        );
      }
      response.data = payload.result;
    }
    return response;
  },
  async (error: AxiosError<ResultMessage<unknown>>) => {
    const originalRequest = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;

    if (
      error.response?.status === 401 &&
      useAuthStore.getState().accessToken &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/refresh') &&
      !originalRequest.url?.includes('/api/auth/')
    ) {
      if (isRefreshing) {
        return new Promise<string | null>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          if (originalRequest.headers && token) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
          }
          return apiClient(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshResponse = await axios.post<
          ResultMessage<{ accessToken?: string }> | { accessToken?: string }
        >(API_ENDPOINTS.BFF_AUTH.REFRESH, {}, { withCredentials: true });

        const raw = refreshResponse.data;
        const newAccessToken = isResultMessageEnvelope(raw)
          ? (raw.result as { accessToken?: string } | null)?.accessToken
          : raw?.accessToken;

        if (!newAccessToken) {
          throw new Error('Missing accessToken in refresh response');
        }

        const authState = useAuthStore.getState();
        if (authState.user) {
          authState.setAuth(newAccessToken, authState.user);
        } else {
          authState.setAccessTokenOnly(newAccessToken);
        }

        processQueue(null, newAccessToken);

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        }

        return apiClient(originalRequest);
      } catch (refreshError) {
        const formattedError = formatAxiosError(error, refreshError);
        processQueue(formattedError, null);
        useAuthStore.getState().clearAuth();
        return Promise.reject(formattedError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(formatAxiosError(error));
  }
);

function parseRetryAfter(rawHeader: unknown): number | undefined {
  if (typeof rawHeader === 'number' && Number.isFinite(rawHeader)) {
    return rawHeader;
  }
  if (typeof rawHeader === 'string' && rawHeader.trim() !== '') {
    const parsed = Number(rawHeader);
    if (Number.isFinite(parsed) && parsed >= 0) {
      return parsed;
    }
  }
  return undefined;
}

export function formatAxiosError(
  error: AxiosError<ResultMessage<unknown>>,
  fallbackCause?: unknown
): ApiError {
  if (error.response) {
    const status = error.response.status;
    const data = error.response.data;
    const headers = error.response.headers;
    const headerRequestId =
      typeof headers?.['x-request-id'] === 'string' ? headers['x-request-id'] : null;
    const retryAfter = parseRetryAfter(headers?.['retry-after']);

    if (isResultMessageEnvelope(data)) {
      const fieldErrors = isValidationErrorDetailArray(data.result) ? data.result : undefined;
      return new ApiError({
        status: data.code || status,
        message: data.message || 'Server responded with an error',
        code: data.errorCode || `HTTP_${status}`,
        traceId: data.traceId ?? headerRequestId,
        retryAfter,
        fieldErrors,
        details: fieldErrors ? undefined : data.result,
      });
    }

    const fallbackMessage =
      (typeof data === 'object' && data !== null && 'message' in data
        ? String((data as { message?: unknown }).message)
        : null) || 'Server responded with an error';

    return new ApiError({
      status,
      message: fallbackMessage,
      code: `HTTP_${status}`,
      traceId: headerRequestId,
      retryAfter,
      details: data,
    });
  }

  if (error.request) {
    return new ApiError({
      status: 0,
      message: 'Unable to connect to server. Please check your network connection.',
      code: API_ERROR_CODES.NETWORK_ERROR,
    });
  }

  const causeMessage = fallbackCause instanceof Error ? fallbackCause.message : undefined;
  return new ApiError({
    status: 500,
    message: error.message || causeMessage || 'Request setup error',
    code: API_ERROR_CODES.CLIENT_ERROR,
  });
}
