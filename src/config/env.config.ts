import { z } from 'zod';

const urlSchema = z.string().url();

function safeUrl(raw: string | undefined, fallback: string): string {
  const candidate = raw?.trim();
  if (!candidate) return fallback;
  const parsed = urlSchema.safeParse(candidate);
  return parsed.success ? candidate.replace(/\/+$/, '') : fallback;
}

/**
 * Centralized application environment configuration.
 * Exposes only public NEXT_PUBLIC_* variables with validated fallbacks.
 */
export const envConfig = {
  apiOrigin: safeUrl(process.env.NEXT_PUBLIC_API_ORIGIN, 'http://localhost:8080'),
  apiBaseUrl: safeUrl(process.env.NEXT_PUBLIC_API_BASE_URL, 'http://localhost:8080/api/v1'),
  appName: process.env.NEXT_PUBLIC_APP_NAME?.trim() || 'Media AI Studio',
  appUrl: safeUrl(process.env.NEXT_PUBLIC_APP_URL, 'http://localhost:3000'),
  storagePublicUrl: safeUrl(
    process.env.NEXT_PUBLIC_STORAGE_PUBLIC_URL,
    'http://localhost:9000/media-ai-public'
  ),
  isProduction: process.env.NODE_ENV === 'production',
  isDevelopment: process.env.NODE_ENV === 'development',
} as const;
