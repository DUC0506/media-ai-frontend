/**
 * Standardized API response envelope matching backend `ResultMessage<T>`.
 */
export interface ResultMessage<T = unknown> {
  success: boolean;
  code: number;
  errorCode: string | null;
  message: string;
  traceId: string | null;
  timestamp: string;
  result: T | null;
}

/**
 * Field-level validation error entry matching backend `ValidationErrorDetail`.
 */
export interface ValidationErrorDetail {
  field: string;
  message: string;
}

/**
 * Machine-readable error codes synchronized with backend `ErrorCode.java`
 * plus standard frontend transport error codes.
 */
export const API_ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',
  RESOURCE_CONFLICT: 'RESOURCE_CONFLICT',
  CONCURRENT_MODIFICATION: 'CONCURRENT_MODIFICATION',
  UNAUTHORIZED: 'UNAUTHORIZED',
  ACCESS_DENIED: 'ACCESS_DENIED',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  TOKEN_EXPIRED_OR_INVALID: 'TOKEN_EXPIRED_OR_INVALID',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  CIRCUIT_BREAKER_OPEN: 'CIRCUIT_BREAKER_OPEN',
  PAYLOAD_TOO_LARGE: 'PAYLOAD_TOO_LARGE',
  UNSAFE_URL: 'UNSAFE_URL',
  STORAGE_ERROR: 'STORAGE_ERROR',
  INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  NETWORK_ERROR: 'NETWORK_ERROR',
  CLIENT_ERROR: 'CLIENT_ERROR',
  API_ERROR: 'API_ERROR',
} as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[keyof typeof API_ERROR_CODES] | (string & {});
