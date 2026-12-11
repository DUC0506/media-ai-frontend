'use client';

import * as React from 'react';
import { Check, Lightbulb, Plus } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { humanizeBrandValue } from '@/lib/i18n/human-labels';
import { notify } from '@/stores/notification.store';
import {
  isGarbageOrStubText,
  sanitizeValueJsonForDisplay,
  type BrandProfileSlot,
} from '../lib/brand-brain-schema';
import type { BrandBrainDomainType } from '../types/brand-brain.types';

const PRESET_COLOR_SWATCHES = ['#f2612e', '#13302b', '#2563eb', '#d97706', '#be185d', '#059669'];

const FORMALITY_CODES = [
  'FRIENDLY_CONVERSATIONAL',
  'PROFESSIONAL_TRUSTWORTHY',
  'CASUAL',
  'FORMAL',
] as const;

const VISUAL_STYLE_CODES = [
  'MODERN_DIGITAL',
  'WARM_MINIMAL',
  'LUXURY_EDITORIAL',
  'VIBRANT_SOCIAL',
] as const;

const CHANNEL_SOURCE_CODES = [
  'FACEBOOK_PAGE',
  'TIKTOK',
  'INSTAGRAM',
  'ZALO_OA',
  'SHOPEE_STORE',
  'WEBSITE_URL',
] as const;

const AUDIENCE_CHIP_KEYS = ['officeWomen', 'parents', 'genZ', 'smeOwners'] as const;
const PILLAR_CHIP_KEYS = ['productTips', 'customerStories', 'promotions', 'behindScenes'] as const;
const GUARDRAIL_CHIP_KEYS = ['noMedicalCure', 'noCompetitorAttack', 'clearPricing'] as const;

function asStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter((s) => s.length > 0 && !isGarbageOrStubText(s));
}

function splitLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function appendUniqueLine(currentText: string, lineToAdd: string): string {
  const existing = splitLines(currentText);
  if (existing.some((item) => item.toLowerCase() === lineToAdd.toLowerCase())) {
    return currentText;
  }
  return existing.length > 0 ? `${existing.join('\n')}\n${lineToAdd}` : lineToAdd;
}

function extractFallbackPlainText(val: Record<string, unknown> | null): string {
  const cleaned = sanitizeValueJsonForDisplay(val, false);
  const entries = Object.entries(cleaned);
  if (entries.length === 0) return '';
  if (typeof cleaned.summary === 'string') return cleaned.summary;
  if (typeof cleaned.value === 'string') return cleaned.value;
  if (typeof cleaned.description === 'string') return cleaned.description;
  if (entries.length === 1 && Array.isArray(entries[0][1])) {
    return (entries[0][1] as unknown[]).map((x) => String(x)).join('\n');
  }
  return entries
    .map(([k, v]) =>
      Array.isArray(v)
        ? `${k}: ${v.join(', ')}`
        : `${k}: ${typeof v === 'object' ? JSON.stringify(v) : String(v)}`
    )
    .join('\n');
}

function buildFallbackValueJson(
  original: Record<string, unknown> | null,
  editedText: string
): Record<string, unknown> {
  const trimmed = editedText.trim();
  if (!original || original.status === 'UNKNOWN' || typeof original.summary === 'string') {
    const base = { ...(original ?? {}) };
    delete base.status;
    return { ...base, summary: trimmed };
  }
  if (typeof original.value === 'string') {
    return { ...original, value: trimmed };
  }
  if (typeof original.description === 'string') {
    return { ...original, description: trimmed };
  }
  const keys = Object.keys(original);
  if (keys.length === 1 && Array.isArray(original[keys[0]])) {
    return { [keys[0]]: splitLines(trimmed) };
  }
  return { ...original, summary: trimmed };
}

type CanonicalEditorKind =
  | 'identity'
  | 'voice'
  | 'audience'
  | 'visualColors'
  | 'visualStyle'
  | 'pillars'
  | 'channels'
  | 'guardrails'
  | 'fallback';

function resolveEditorKind(
  attributeKey: string,
  domainType: BrandBrainDomainType | string
): CanonicalEditorKind {
  if (attributeKey === 'brand_identity' || attributeKey === 'brand_positioning') return 'identity';
  if (attributeKey === 'voice_profile' || attributeKey === 'tone_of_voice' || domainType === 'TONE_OF_VOICE') {
    return 'voice';
  }
  if (
    attributeKey === 'primary_audience_segments' ||
    attributeKey === 'target_audience' ||
    domainType === 'AUDIENCE_HYPOTHESES'
  ) {
    return 'audience';
  }
  if (attributeKey === 'color_palette_and_assets' || attributeKey === 'color_palette') {
    return 'visualColors';
  }
  if (attributeKey === 'visual_style_direction' || attributeKey === 'visual_style') {
    return 'visualStyle';
  }
  if (attributeKey === 'recommended_pillars' || attributeKey === 'content_pillars') {
    return 'pillars';
  }
  if (
    attributeKey === 'discovered_channels' ||
    attributeKey === 'channels' ||
    attributeKey === 'channel_presence'
  ) {
    return 'channels';
  }
  if (
    attributeKey === 'baseline_guardrails' ||
    attributeKey === 'brand_guidelines' ||
    attributeKey === 'brand_rules'
  ) {
    return 'guardrails';
  }
  return 'fallback';
}

export interface StructuredAttributeEditorProps {
  attributeKey: string;
  domainType: BrandBrainDomainType | string;
  brandName?: string;
  initialValueJson: Record<string, unknown> | null;
  slot?: BrandProfileSlot | null;
  advancedMode?: boolean;
  saving?: boolean;
  onCancel: () => void;
  onSave: (valueJson: Record<string, unknown>, reason?: string) => void | Promise<void>;
}

export function StructuredAttributeEditor({
  attributeKey,
  domainType,
  brandName = '',
  initialValueJson,
  slot,
  advancedMode = false,
  saving = false,
  onCancel,
  onSave,
}: StructuredAttributeEditorProps) {
  const t = useTranslations('brandBrain.editor');
  const tSlots = useTranslations('brandBrain.slots');
  const tCommon = useTranslations('common');
  const locale = useLocale();

  const kind = resolveEditorKind(attributeKey, domainType);
  const val = sanitizeValueJsonForDisplay(initialValueJson, false);

  const [jsonMode, setJsonMode] = React.useState(false);
  const [jsonText, setJsonText] = React.useState(() =>
    JSON.stringify(initialValueJson ?? {}, null, 2)
  );
  const [reason, setReason] = React.useState('');

  // 1. Identity fields
  const [idBrandName, setIdBrandName] = React.useState(() => {
    const raw = typeof val.brandName === 'string' ? val.brandName.trim() : '';
    if (brandName && (!raw || raw.includes('.'))) return brandName;
    return raw || brandName;
  });
  const [idSummary, setIdSummary] = React.useState(() =>
    (typeof val.taglineOrSummary === 'string' ? val.taglineOrSummary : '') ||
    (typeof val.summary === 'string' ? val.summary : '')
  );
  const [idDomain, setIdDomain] = React.useState(() =>
    typeof val.primaryDomain === 'string' ? val.primaryDomain : ''
  );

  // 2. Voice fields
  const [formalityLevel, setFormalityLevel] = React.useState(() => {
    const raw = typeof val.formalityLevel === 'string' ? val.formalityLevel : '';
    return raw && raw.toUpperCase() !== 'UNKNOWN' ? raw : 'FRIENDLY_CONVERSATIONAL';
  });
  const [toneTraitsText, setToneTraitsText] = React.useState(() => {
    const traits = asStringArray(val.toneTraits);
    if (traits.length > 0) return traits.join('\n');
    return typeof val.summary === 'string' ? val.summary : '';
  });
  const [sampleCtasText, setSampleCtasText] = React.useState(() =>
    asStringArray(val.sampleCtas).join('\n')
  );
  const [voiceLang, setVoiceLang] = React.useState(() =>
    typeof val.primaryLanguage === 'string' ? val.primaryLanguage : 'vi'
  );

  // 3. Audience fields
  const [segmentsText, setSegmentsText] = React.useState(() => {
    const segs = asStringArray(val.segments);
    if (segs.length > 0) return segs.join('\n');
    return typeof val.summary === 'string' ? val.summary : '';
  });
  const [audienceLang, setAudienceLang] = React.useState(() =>
    typeof val.primaryLanguage === 'string' ? val.primaryLanguage : 'vi'
  );

  // 4. Visual Colors fields
  const [primaryColorHex, setPrimaryColorHex] = React.useState(() => {
    if (typeof val.primaryColorHex === 'string' && val.primaryColorHex.startsWith('#')) {
      return val.primaryColorHex;
    }
    const hexes = asStringArray(val.hexColors);
    return hexes[0] ?? '#f2612e';
  });
  const [extraColorsText, setExtraColorsText] = React.useState(() => {
    const hexes = asStringArray(val.hexColors);
    const primary = typeof val.primaryColorHex === 'string' ? val.primaryColorHex : hexes[0];
    return hexes.filter((c) => c.toLowerCase() !== primary?.toLowerCase()).join(', ');
  });
  const [logoUrl, setLogoUrl] = React.useState(() =>
    typeof val.logoUrl === 'string' ? val.logoUrl : ''
  );

  // 5. Visual Style fields
  const [styleHint, setStyleHint] = React.useState(() =>
    (typeof val.styleHint === 'string' ? val.styleHint : '') ||
    (typeof val.summary === 'string' ? val.summary : 'MODERN_DIGITAL')
  );

  // 6. Content Pillars fields
  const [pillarsText, setPillarsText] = React.useState(() => {
    const pillars = asStringArray(val.pillars);
    if (pillars.length > 0) return pillars.join('\n');
    return typeof val.summary === 'string' ? val.summary : '';
  });
  const [recommendedCtasText, setRecommendedCtasText] = React.useState(() =>
    asStringArray(val.recommendedCtas).join('\n')
  );

  // 7. Discovered Channels fields
  const [channelSources, setChannelSources] = React.useState<string[]>(() =>
    asStringArray(val.sources)
  );
  const [socialLinksText, setSocialLinksText] = React.useState(() => {
    const links = asStringArray(val.socialLinks);
    if (links.length > 0) return links.join('\n');
    return typeof val.summary === 'string' ? val.summary : '';
  });

  // 8. Guardrails / Brand Rules fields
  const [guardrailsText, setGuardrailsText] = React.useState(() => {
    const rules = asStringArray(val.guardrails);
    if (rules.length > 0) return rules.join('\n');
    return typeof val.summary === 'string' ? val.summary : '';
  });
  const [avoidExaggerated, setAvoidExaggerated] = React.useState<boolean>(() =>
    typeof val.avoidExaggeratedMedicalOrGuaranteedClaims === 'boolean'
      ? val.avoidExaggeratedMedicalOrGuaranteedClaims
      : true
  );

  // 9. Fallback plain text
  const [fallbackText, setFallbackText] = React.useState(() =>
    extractFallbackPlainText(initialValueJson)
  );

  const toggleChannelSource = (code: string) => {
    setChannelSources((prev) =>
      prev.includes(code) ? prev.filter((item) => item !== code) : [...prev, code]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (jsonMode) {
      try {
        const parsed = JSON.parse(jsonText) as Record<string, unknown>;
        await onSave(parsed, reason.trim() || undefined);
      } catch {
        notify.error(t('errorTitle'), t('invalidJson'));
      }
      return;
    }

    let payload: Record<string, unknown>;

    switch (kind) {
      case 'identity': {
        const cleanSummary = idSummary.trim();
        const cleanBrand = idBrandName.trim();
        payload = {
          ...(cleanBrand ? { brandName: cleanBrand } : {}),
          taglineOrSummary: cleanSummary,
          summary: cleanSummary,
          ...(idDomain.trim() ? { primaryDomain: idDomain.trim() } : {}),
        };
        break;
      }
      case 'voice': {
        const traits = splitLines(toneTraitsText);
        const ctas = splitLines(sampleCtasText);
        payload = {
          primaryLanguage: voiceLang,
          formalityLevel: formalityLevel.trim() || 'FRIENDLY_CONVERSATIONAL',
          toneTraits: traits,
          sampleCtas: ctas,
        };
        break;
      }
      case 'audience': {
        const segments = splitLines(segmentsText);
        payload = {
          segments,
          primaryLanguage: audienceLang,
          ...(segments.length > 0 ? { summary: segments.join('; ') } : {}),
        };
        break;
      }
      case 'visualColors': {
        const primary = primaryColorHex.trim() || '#f2612e';
        const extras = extraColorsText
          .split(',')
          .map((c) => c.trim())
          .filter((c) => c.startsWith('#') && c.toLowerCase() !== primary.toLowerCase());
        payload = {
          primaryColorHex: primary,
          hexColors: [primary, ...extras],
          ...(logoUrl.trim() ? { logoUrl: logoUrl.trim() } : {}),
        };
        break;
      }
      case 'visualStyle': {
        payload = {
          styleHint: styleHint.trim() || 'MODERN_DIGITAL',
        };
        break;
      }
      case 'pillars': {
        const pillars = splitLines(pillarsText);
        const ctas = splitLines(recommendedCtasText);
        payload = {
          pillars,
          ...(ctas.length > 0 ? { recommendedCtas: ctas } : {}),
        };
        break;
      }
      case 'channels': {
        const links = splitLines(socialLinksText);
        payload = {
          sources: channelSources,
          ...(links.length > 0 ? { socialLinks: links } : {}),
        };
        break;
      }
      case 'guardrails': {
        const guardrails = splitLines(guardrailsText);
        payload = {
          guardrails,
          avoidExaggeratedMedicalOrGuaranteedClaims: avoidExaggerated,
        };
        break;
      }
      default: {
        payload = buildFallbackValueJson(initialValueJson, fallbackText);
        break;
      }
    }

    await onSave(payload, reason.trim() || undefined);
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-4">
      {slot && (
        <div className="rounded-[12px] border border-[var(--brand-accent)]/25 bg-[var(--brand-accent-soft)]/35 p-3 text-xs space-y-1">
          <p className="flex items-center gap-1.5 font-semibold text-[var(--brand-accent-ink)]">
            <Lightbulb className="h-3.5 w-3.5 shrink-0" />
            {tSlots(`${slot.key}.guide`)}
          </p>
          <p className="text-[var(--text-body)]">{tSlots(`${slot.key}.example`)}</p>
        </div>
      )}

      {jsonMode ? (
        <textarea
          rows={7}
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
          className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 font-mono text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
        />
      ) : (
        <>
          {kind === 'identity' && (
            <div className="space-y-3">
              <div className="space-y-1">
                <label
                  htmlFor="slot-brand-name"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  {tSlots('brand_identity.brandNameLabel')}
                </label>
                <Input
                  id="slot-brand-name"
                  required
                  value={idBrandName}
                  onChange={(e) => setIdBrandName(e.target.value)}
                  placeholder={tSlots('brand_identity.brandNamePlaceholder')}
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="slot-brand-summary"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  {tSlots('brand_identity.summaryLabel')}
                </label>
                <textarea
                  id="slot-brand-summary"
                  rows={3}
                  required
                  value={idSummary}
                  onChange={(e) => setIdSummary(e.target.value)}
                  placeholder={tSlots('brand_identity.summaryPlaceholder')}
                  className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="slot-brand-domain"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  {tSlots('brand_identity.domainLabel')}
                </label>
                <Input
                  id="slot-brand-domain"
                  value={idDomain}
                  onChange={(e) => setIdDomain(e.target.value)}
                  placeholder="https://thuonghieu.vn"
                />
              </div>
            </div>
          )}

          {kind === 'voice' && (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[var(--text-primary)]">
                  {tSlots('voice_profile.formalityLabel')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {FORMALITY_CODES.map((code) => {
                    const active = formalityLevel === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setFormalityLevel(code)}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                            : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-body)]'
                        }`}
                      >
                        {active && <Check className="h-3 w-3" />}
                        {humanizeBrandValue(code, locale)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="slot-voice-traits"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  {tSlots('voice_profile.traitsLabel')}
                </label>
                <textarea
                  id="slot-voice-traits"
                  rows={3}
                  value={toneTraitsText}
                  onChange={(e) => setToneTraitsText(e.target.value)}
                  placeholder={tSlots('voice_profile.traitsPlaceholder')}
                  className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label
                    htmlFor="slot-voice-ctas"
                    className="block text-xs font-semibold text-[var(--text-primary)]"
                  >
                    {tSlots('voice_profile.ctasLabel')}
                  </label>
                  <textarea
                    id="slot-voice-ctas"
                    rows={2}
                    value={sampleCtasText}
                    onChange={(e) => setSampleCtasText(e.target.value)}
                    placeholder={tSlots('voice_profile.ctasPlaceholder')}
                    className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                  />
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="slot-voice-lang"
                    className="block text-xs font-semibold text-[var(--text-primary)]"
                  >
                    {tSlots('voice_profile.langLabel')}
                  </label>
                  <select
                    id="slot-voice-lang"
                    value={voiceLang}
                    onChange={(e) => setVoiceLang(e.target.value)}
                    className="h-10 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    <option value="vi">{humanizeBrandValue('vi', locale)}</option>
                    <option value="en">{humanizeBrandValue('en', locale)}</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {kind === 'audience' && (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[var(--text-primary)]">
                  {tSlots('primary_audience_segments.quickAddLabel')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {AUDIENCE_CHIP_KEYS.map((key) => {
                    const text = tSlots(`primary_audience_segments.chips.${key}`);
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSegmentsText((prev) => appendUniqueLine(prev, text))}
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                      >
                        <Plus className="h-3 w-3 text-[var(--brand-accent)]" />
                        {text}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="slot-audience-segments"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  {tSlots('primary_audience_segments.segmentsLabel')}
                </label>
                <textarea
                  id="slot-audience-segments"
                  rows={4}
                  required
                  value={segmentsText}
                  onChange={(e) => setSegmentsText(e.target.value)}
                  placeholder={tSlots('primary_audience_segments.segmentsPlaceholder')}
                  className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="slot-audience-lang"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  {tSlots('primary_audience_segments.langLabel')}
                </label>
                <select
                  id="slot-audience-lang"
                  value={audienceLang}
                  onChange={(e) => setAudienceLang(e.target.value)}
                  className="h-10 w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <option value="vi">{humanizeBrandValue('vi', locale)}</option>
                  <option value="en">{humanizeBrandValue('en', locale)}</option>
                </select>
              </div>
            </div>
          )}

          {kind === 'visualColors' && (
            <div className="space-y-3">
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[var(--text-primary)]">
                  {tSlots('color_palette_and_assets.primaryColorLabel')}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {PRESET_COLOR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setPrimaryColorHex(hex)}
                      aria-label={hex}
                      className={`h-8 w-8 rounded-full border-2 transition-transform cursor-pointer ${
                        primaryColorHex.toLowerCase() === hex.toLowerCase()
                          ? 'scale-110 border-[var(--text-primary)] ring-2 ring-[var(--brand-accent)]/40'
                          : 'border-white/70'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  <Input
                    value={primaryColorHex}
                    onChange={(e) => setPrimaryColorHex(e.target.value)}
                    aria-label={tSlots('color_palette_and_assets.primaryColorLabel')}
                    className="h-9 w-28 font-mono text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="slot-extra-colors"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  {tSlots('color_palette_and_assets.extraColorsLabel')}
                </label>
                <Input
                  id="slot-extra-colors"
                  value={extraColorsText}
                  onChange={(e) => setExtraColorsText(e.target.value)}
                  placeholder="#FAF6EE, #13302B"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="slot-logo-url"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  {tSlots('color_palette_and_assets.logoLabel')}
                </label>
                <Input
                  id="slot-logo-url"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="https://thuonghieu.vn/logo.png"
                />
              </div>
            </div>
          )}

          {kind === 'visualStyle' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {VISUAL_STYLE_CODES.map((code) => {
                  const active = styleHint === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setStyleHint(code)}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                          : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-body)]'
                      }`}
                    >
                      {active && <Check className="h-3 w-3" />}
                      {humanizeBrandValue(code, locale)}
                    </button>
                  );
                })}
              </div>
              <Input
                required
                value={styleHint}
                onChange={(e) => setStyleHint(e.target.value)}
                aria-label={tSlots('visual_style_direction.styleLabel')}
                placeholder={tSlots('visual_style_direction.stylePlaceholder')}
              />
            </div>
          )}

          {kind === 'pillars' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {PILLAR_CHIP_KEYS.map((key) => {
                  const text = tSlots(`recommended_pillars.chips.${key}`);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setPillarsText((prev) => appendUniqueLine(prev, text))}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                    >
                      <Plus className="h-3 w-3 text-[var(--brand-accent)]" />
                      {text}
                    </button>
                  );
                })}
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="slot-pillars"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  {tSlots('recommended_pillars.pillarsLabel')}
                </label>
                <textarea
                  id="slot-pillars"
                  rows={4}
                  required
                  value={pillarsText}
                  onChange={(e) => setPillarsText(e.target.value)}
                  placeholder={tSlots('recommended_pillars.pillarsPlaceholder')}
                  className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                />
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="slot-pillars-ctas"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  {tSlots('recommended_pillars.ctasLabel')}
                </label>
                <Input
                  id="slot-pillars-ctas"
                  value={recommendedCtasText}
                  onChange={(e) => setRecommendedCtasText(e.target.value)}
                  placeholder={tSlots('recommended_pillars.ctasPlaceholder')}
                />
              </div>
            </div>
          )}

          {kind === 'channels' && (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[var(--text-primary)]">
                  {tSlots('discovered_channels.sourcesLabel')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {CHANNEL_SOURCE_CODES.map((code) => {
                    const active = channelSources.includes(code);
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => toggleChannelSource(code)}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                            : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-body)]'
                        }`}
                      >
                        {active && <Check className="h-3 w-3" />}
                        {humanizeBrandValue(code, locale)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="slot-channel-links"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  {tSlots('discovered_channels.linksLabel')}
                </label>
                <textarea
                  id="slot-channel-links"
                  rows={3}
                  value={socialLinksText}
                  onChange={(e) => setSocialLinksText(e.target.value)}
                  placeholder="https://facebook.com/thuonghieu"
                  className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                />
              </div>
            </div>
          )}

          {kind === 'guardrails' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {GUARDRAIL_CHIP_KEYS.map((key) => {
                  const text = tSlots(`baseline_guardrails.chips.${key}`);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setGuardrailsText((prev) => appendUniqueLine(prev, text))}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                    >
                      <Plus className="h-3 w-3 text-[var(--brand-accent)]" />
                      {text}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="slot-guardrails"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  {tSlots('baseline_guardrails.rulesLabel')}
                </label>
                <textarea
                  id="slot-guardrails"
                  rows={4}
                  value={guardrailsText}
                  onChange={(e) => setGuardrailsText(e.target.value)}
                  placeholder={tSlots('baseline_guardrails.rulesPlaceholder')}
                  className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-[var(--text-primary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={avoidExaggerated}
                  onChange={(e) => setAvoidExaggerated(e.target.checked)}
                  className="h-4 w-4 rounded border-[var(--border-subtle)]"
                />
                <span>{tSlots('baseline_guardrails.avoidExaggeratedLabel')}</span>
              </label>
            </div>
          )}

          {kind === 'fallback' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[var(--text-primary)]">
                {t('editValueLabel')}
              </label>
              <textarea
                rows={5}
                value={fallbackText}
                onChange={(e) => setFallbackText(e.target.value)}
                aria-label={t('editValueLabel')}
                className="w-full rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
              />
            </div>
          )}
        </>
      )}

      {advancedMode && (
        <button
          type="button"
          onClick={() => setJsonMode((prev) => !prev)}
          className="text-[11px] font-semibold text-[var(--text-muted)] underline hover:text-[var(--text-primary)] cursor-pointer"
        >
          {t('advancedJsonToggle')}
        </button>
      )}

      {advancedMode && (
        <Input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder={t('reasonPlaceholder')}
        />
      )}

      <DialogFooter>
        <Button type="button" variant="soft" size="sm" onClick={onCancel}>
          {tCommon('cancel')}
        </Button>
        <Button type="submit" variant="primary" size="sm" disabled={saving}>
          {t('saveBtn')}
        </Button>
      </DialogFooter>
    </form>
  );
}
