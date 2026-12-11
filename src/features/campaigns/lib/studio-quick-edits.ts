export const QUICK_EDITS = [
  { id: 'shorter', labelKey: 'qeShorter', promptKey: 'qeShorterPrompt' },
  { id: 'funnier', labelKey: 'qeFunnier', promptKey: 'qeFunnierPrompt' },
  { id: 'luxury', labelKey: 'qeLuxury', promptKey: 'qeLuxuryPrompt' },
  { id: 'price', labelKey: 'qeAddPrice', promptKey: 'qeAddPricePrompt' },
  { id: 'cta', labelKey: 'qeAddCta', promptKey: 'qeAddCtaPrompt' },
  { id: 'emoji', labelKey: 'qeAddEmoji', promptKey: 'qeAddEmojiPrompt' },
] as const;

export type QuickEditId = (typeof QUICK_EDITS)[number]['id'];

/** Combine a chip's built-in instruction with the user's optional free text. */
export function buildQuickEditInstructions(chipPrompt: string, extra?: string): string {
  const trimmed = extra?.trim();
  return trimmed ? `${chipPrompt}\n${trimmed}` : chipPrompt;
}

/** Build an image prompt when the user leaves the description empty. */
export function resolveImagePrompt(userPrompt: string, autoPrompt: string): string {
  const trimmed = userPrompt.trim();
  return trimmed || autoPrompt;
}
