import { describe, expect, it } from 'vitest';
import {
  buildQuickEditInstructions,
  QUICK_EDITS,
  resolveImagePrompt,
} from '../lib/studio-quick-edits';

describe('studio quick edits', () => {
  it('has unique chip ids', () => {
    const ids = QUICK_EDITS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('appends optional extra text to the chip instruction', () => {
    expect(buildQuickEditInstructions('Make it shorter.')).toBe('Make it shorter.');
    expect(buildQuickEditInstructions('Make it shorter.', '  mention Tet  ')).toBe(
      'Make it shorter.\nmention Tet'
    );
  });

  it('falls back to the automatic image prompt when the user leaves it empty', () => {
    expect(resolveImagePrompt('   ', 'auto')).toBe('auto');
    expect(resolveImagePrompt(' serum on stone ', 'auto')).toBe('serum on stone');
  });
});
