export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, exponent);
  const decimals = exponent === 0 ? 0 : value >= 100 ? 0 : value >= 10 ? 1 : 2;
  return `${Number(value.toFixed(decimals))} ${units[exponent]}`;
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const wholeSeconds = Math.floor(seconds);
  const hours = Math.floor(wholeSeconds / 3600);
  const minutes = Math.floor((wholeSeconds % 3600) / 60);
  const secs = wholeSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${minutes}:${String(secs).padStart(2, '0')}`;
}

export interface MediaFileValidationOptions {
  allowedMimePrefixes?: readonly string[];
  allowedMimeTypes?: readonly string[];
  maxSizeBytes?: number;
}

export interface MediaFileValidationResult {
  valid: boolean;
  reason?: 'invalid_type' | 'file_too_large' | 'empty_file';
}

export function isAllowedMediaFile(
  file: Pick<File, 'type' | 'size'>,
  options: MediaFileValidationOptions = {}
): MediaFileValidationResult {
  const {
    allowedMimePrefixes = ['image/', 'video/', 'audio/'],
    allowedMimeTypes = [],
    maxSizeBytes = 100 * 1024 * 1024,
  } = options;

  if (file.size <= 0) {
    return { valid: false, reason: 'empty_file' };
  }

  if (file.size > maxSizeBytes) {
    return { valid: false, reason: 'file_too_large' };
  }

  const mime = file.type.toLowerCase();
  const matchesExact = allowedMimeTypes.some((allowed) => allowed.toLowerCase() === mime);
  const matchesPrefix = allowedMimePrefixes.some((prefix) => mime.startsWith(prefix.toLowerCase()));

  if (!matchesExact && !matchesPrefix) {
    return { valid: false, reason: 'invalid_type' };
  }

  return { valid: true };
}
