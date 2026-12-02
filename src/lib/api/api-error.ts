import type { ApiErrorCode, ValidationErrorDetail } from '@/types/api.types';

export interface ApiErrorOptions {
  status: number;
  message: string;
  code?: ApiErrorCode;
  traceId?: string | null;
  retryAfter?: number;
  fieldErrors?: ValidationErrorDetail[];
  details?: unknown;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: ApiErrorCode;
  public readonly traceId?: string | null;
  public readonly retryAfter?: number;
  public readonly fieldErrors?: ValidationErrorDetail[];
  public readonly details?: unknown;

  constructor(options: ApiErrorOptions) {
    super(options.message);
    this.name = 'ApiError';
    this.status = options.status;
    this.code = options.code ?? `HTTP_${options.status}`;
    this.traceId = options.traceId;
    this.retryAfter = options.retryAfter;
    this.fieldErrors = options.fieldErrors;
    this.details = options.details;
  }
}

export function isValidationErrorDetailArray(value: unknown): value is ValidationErrorDetail[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as ValidationErrorDetail).field === 'string' &&
        typeof (item as ValidationErrorDetail).message === 'string'
    )
  );
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}
