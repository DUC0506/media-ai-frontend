import { describe, expect, it } from 'vitest';
import { formatDuration, formatFileSize, isAllowedMediaFile } from '../format-media';

describe('format-media utilities', () => {
  it('formats byte sizes into human-readable units', () => {
    expect(formatFileSize(0)).toBe('0 B');
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(1536)).toBe('1.5 KB');
    expect(formatFileSize(12 * 1024 * 1024)).toBe('12 MB');
  });

  it('formats durations into mm:ss and hh:mm:ss', () => {
    expect(formatDuration(-5)).toBe('0:00');
    expect(formatDuration(65)).toBe('1:05');
    expect(formatDuration(3665)).toBe('1:01:05');
  });

  it('validates media files by size and MIME type', () => {
    expect(isAllowedMediaFile({ type: 'image/png', size: 1024 })).toEqual({ valid: true });
    expect(isAllowedMediaFile({ type: 'video/mp4', size: 0 })).toEqual({
      valid: false,
      reason: 'empty_file',
    });
    expect(
      isAllowedMediaFile({ type: 'image/jpeg', size: 200 * 1024 * 1024 }, { maxSizeBytes: 1024 })
    ).toEqual({
      valid: false,
      reason: 'file_too_large',
    });
    expect(isAllowedMediaFile({ type: 'application/pdf', size: 1024 })).toEqual({
      valid: false,
      reason: 'invalid_type',
    });
  });
});
