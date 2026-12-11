'use client';

import * as React from 'react';
import { Check, Loader2, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ApiError } from '@/lib/api/api-error';
import { notify } from '@/stores/notification.store';
import { useBrandBrainReviewMutations } from '../hooks/use-brand-brain';
import type {
  BrandBrainVersionDetailView,
  BrandScope,
  ManualAttributeInput,
  ManualProductInput,
} from '../types/brand-brain.types';

const PRESET_COLOR_SWATCHES = ['#f2612e', '#13302b', '#2563eb', '#d97706', '#be185d', '#059669'];

const TONE_KEYS = ['friendly', 'professional', 'genz', 'luxury', 'directSales'] as const;
const AUDIENCE_CHIP_KEYS = ['officeWomen', 'parents', 'genZ', 'smeOwners'] as const;

const TONE_FORMALITY_MAP: Record<string, string> = {
  friendly: 'FRIENDLY_CONVERSATIONAL',
  professional: 'PROFESSIONAL_TRUSTWORTHY',
  genz: 'CASUAL',
  luxury: 'FORMAL',
  directSales: 'FRIENDLY_CONVERSATIONAL',
};

interface ProductDraftRow {
  name: string;
  priceText: string;
  description: string;
}

export function ManualBrandSetupForm({
  scope,
  brandName,
  brandIndustry,
  onCompleted,
}: {
  scope: BrandScope;
  brandName: string;
  brandIndustry?: string | null;
  onCompleted?: (detail: BrandBrainVersionDetailView) => void;
}) {
  const t = useTranslations('brandBrain.manualSetup');
  const { manualSetup } = useBrandBrainReviewMutations(scope, null);

  const [brandSummary, setBrandSummary] = React.useState('');
  const [targetAudience, setTargetAudience] = React.useState('');
  const [selectedTones, setSelectedTones] = React.useState<string[]>(['friendly']);
  const [customTone, setCustomTone] = React.useState('');
  const [primaryColor, setPrimaryColor] = React.useState('#f2612e');
  const [doNotSay, setDoNotSay] = React.useState('');
  const [avoidExaggerated, setAvoidExaggerated] = React.useState(true);
  const [products, setProducts] = React.useState<ProductDraftRow[]>([]);

  const toggleTone = (key: string) => {
    setSelectedTones((prev) => {
      if (prev.includes(key)) {
        return prev.length > 1 ? prev.filter((item) => item !== key) : prev;
      }
      return [...prev, key];
    });
  };

  const handleAppendAudienceChip = (chipText: string) => {
    setTargetAudience((prev) => {
      const existing = prev
        .split(/[\n;]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (existing.some((item) => item.toLowerCase() === chipText.toLowerCase())) {
        return prev;
      }
      return existing.length > 0 ? `${existing.join('; ')}; ${chipText}` : chipText;
    });
  };

  const addProductRow = () => {
    setProducts((prev) => [...prev, { name: '', priceText: '', description: '' }]);
  };

  const updateProductRow = (index: number, field: keyof ProductDraftRow, value: string) => {
    setProducts((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row))
    );
  };

  const removeProductRow = (index: number) => {
    setProducts((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandSummary.trim() || !targetAudience.trim()) return;

    const cleanColor = primaryColor.trim() || '#f2612e';
    const toneLabels = [
      ...selectedTones.map((key) => t(`tones.${key}`)),
      ...(customTone.trim() ? [customTone.trim()] : []),
    ];
    const primaryToneKey = selectedTones[0] ?? 'friendly';
    const formalityLevel = TONE_FORMALITY_MAP[primaryToneKey] ?? 'FRIENDLY_CONVERSATIONAL';

    const audienceSegments = targetAudience
      .split(/[\n;]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const guardrailLines = doNotSay
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const attributes: ManualAttributeInput[] = [
      {
        domainType: 'IDENTITY',
        attributeKey: 'brand_identity',
        valueJson: {
          brandName: brandName || 'Brand',
          ...(brandIndustry ? { industry: brandIndustry } : {}),
          taglineOrSummary: brandSummary.trim(),
          summary: brandSummary.trim(),
        },
      },
      {
        domainType: 'AUDIENCE_HYPOTHESES',
        attributeKey: 'primary_audience_segments',
        valueJson: {
          segments: audienceSegments,
          primaryLanguage: 'vi',
          summary: audienceSegments.join('; '),
        },
      },
      {
        domainType: 'TONE_OF_VOICE',
        attributeKey: 'voice_profile',
        valueJson: {
          primaryLanguage: 'vi',
          formalityLevel,
          toneTraits: toneLabels,
          sampleCtas: [],
        },
      },
      {
        domainType: 'VISUAL_DNA',
        attributeKey: 'color_palette_and_assets',
        valueJson: {
          primaryColorHex: cleanColor,
          hexColors: [cleanColor],
        },
      },
      {
        domainType: 'BRAND_RULES',
        attributeKey: 'baseline_guardrails',
        valueJson: {
          guardrails: guardrailLines.length > 0 ? guardrailLines : [t('defaultSafeRule')],
          avoidExaggeratedMedicalOrGuaranteedClaims: avoidExaggerated,
        },
      },
    ];

    const productPayloads: ManualProductInput[] = products
      .filter((p) => p.name.trim().length > 0)
      .map((p) => ({
        name: p.name.trim(),
        priceText: p.priceText.trim() || undefined,
        currency: 'VND',
        description: p.description.trim() || undefined,
      }));

    try {
      const detail = await manualSetup.mutateAsync({
        attributes,
        products: productPayloads,
        autoApprove: true,
      });
      notify.success(t('savedTitle'), t('savedMsg'));
      onCompleted?.(detail);
    } catch (err) {
      notify.error(t('errorTitle'), err instanceof ApiError ? err.message : t('genericError'));
    }
  };

  return (
    <Card className="border-[var(--brand-accent)]/25">
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <Sparkles className="h-4 w-4 text-[var(--brand-accent)]" />
          <CardTitle className="text-lg">{t('title')}</CardTitle>
        </div>
        <CardDescription>{t('subtitle')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
          {/* 1. About Brand (Required) */}
          <div className="space-y-1.5">
            <label
              htmlFor="manual-brand-summary"
              className="block text-sm font-semibold text-[var(--text-primary)]"
            >
              {t('summaryLabel')}
            </label>
            <textarea
              id="manual-brand-summary"
              rows={3}
              required
              value={brandSummary}
              onChange={(e) => setBrandSummary(e.target.value)}
              placeholder={t('summaryPlaceholder', { brand: brandName || 'Shop' })}
              className="w-full rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
            />
          </div>

          {/* 2. Target Audience (Required + Quick Pick Chips) */}
          <div className="space-y-2">
            <label
              htmlFor="manual-brand-audience"
              className="block text-sm font-semibold text-[var(--text-primary)]"
            >
              {t('audienceLabel')}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {AUDIENCE_CHIP_KEYS.map((key) => {
                const chipText = t(`audienceChips.${key}`);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleAppendAudienceChip(chipText)}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                  >
                    <Plus className="h-3 w-3 text-[var(--brand-accent)]" />
                    {chipText}
                  </button>
                );
              })}
            </div>
            <Input
              id="manual-brand-audience"
              required
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              placeholder={t('audiencePlaceholder')}
            />
          </div>

          {/* 3. Tone of Voice Chips (Required) */}
          <div className="space-y-2">
            <span className="block text-sm font-semibold text-[var(--text-primary)]">
              {t('toneLabel')}
            </span>
            <div className="flex flex-wrap gap-2">
              {TONE_KEYS.map((key) => {
                const active = selectedTones.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleTone(key)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--brand-primary)] text-[var(--brand-primary-foreground)]'
                        : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-body)] hover:bg-[var(--bg-elevated)]'
                    }`}
                  >
                    {active && <Check className="h-3 w-3" />}
                    {t(`tones.${key}`)}
                  </button>
                );
              })}
            </div>
            <Input
              value={customTone}
              onChange={(e) => setCustomTone(e.target.value)}
              placeholder={t('customTonePlaceholder')}
              aria-label={t('customTonePlaceholder')}
            />
          </div>

          {/* 4. Color (Required) + Brand Guardrails (Safe Default Active) */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <span className="block text-sm font-semibold text-[var(--text-primary)]">
                {t('colorLabel')}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {PRESET_COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setPrimaryColor(hex)}
                    aria-label={hex}
                    className={`h-8 w-8 rounded-full border-2 transition-transform cursor-pointer ${
                      primaryColor.toLowerCase() === hex.toLowerCase()
                        ? 'scale-110 border-[var(--text-primary)] ring-2 ring-[var(--brand-accent)]/40'
                        : 'border-white/70'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
                <Input
                  type="text"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="h-9 w-28 font-mono text-xs"
                  aria-label={t('colorLabel')}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="manual-brand-rules"
                className="block text-sm font-semibold text-[var(--text-primary)]"
              >
                {t('rulesLabel')}
              </label>
              <Input
                id="manual-brand-rules"
                value={doNotSay}
                onChange={(e) => setDoNotSay(e.target.value)}
                placeholder={t('rulesPlaceholder')}
              />
              <label className="flex items-center gap-2 text-xs text-[var(--text-body)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={avoidExaggerated}
                  onChange={(e) => setAvoidExaggerated(e.target.checked)}
                  className="h-4 w-4 rounded border-[var(--border-subtle)]"
                />
                <span>{t('safeClaimsLabel')}</span>
              </label>
            </div>
          </div>

          {/* 5. Optional Key Products */}
          <div className="space-y-2.5 rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {t('productsTitle')}
                </p>
                <p className="text-xs text-[var(--text-muted)]">{t('productsDesc')}</p>
              </div>
              <Button type="button" variant="soft" size="sm" onClick={addProductRow}>
                <Plus className="mr-1.5 h-3.5 w-3.5" />
                {t('addProductRowBtn')}
              </Button>
            </div>

            {products.map((prod, idx) => (
              <div
                key={idx}
                className="grid gap-2 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 sm:grid-cols-12"
              >
                <div className="sm:col-span-4">
                  <Input
                    value={prod.name}
                    onChange={(e) => updateProductRow(idx, 'name', e.target.value)}
                    placeholder={t('productNamePlaceholder')}
                    aria-label={t('productNamePlaceholder')}
                  />
                </div>
                <div className="sm:col-span-3">
                  <Input
                    value={prod.priceText}
                    onChange={(e) => updateProductRow(idx, 'priceText', e.target.value)}
                    placeholder={t('productPricePlaceholder')}
                    aria-label={t('productPricePlaceholder')}
                  />
                </div>
                <div className="sm:col-span-4">
                  <Input
                    value={prod.description}
                    onChange={(e) => updateProductRow(idx, 'description', e.target.value)}
                    placeholder={t('productDescPlaceholder')}
                    aria-label={t('productDescPlaceholder')}
                  />
                </div>
                <div className="flex items-center justify-end sm:col-span-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeProductRow(idx)}
                    aria-label={t('removeProductBtn')}
                  >
                    <Trash2 className="h-4 w-4 text-rose-500" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs text-[var(--text-muted)]">{t('noAnalyzeNote')}</p>
            <Button
              type="submit"
              variant="primary"
              disabled={manualSetup.isPending || !brandSummary.trim() || !targetAudience.trim()}
            >
              {manualSetup.isPending && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
              {t('submitBtn')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
