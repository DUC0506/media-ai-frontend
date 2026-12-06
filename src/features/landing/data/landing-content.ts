export type StoryId = 'd2c' | 'manager' | 'brandLead' | 'contentLead' | 'agency';
export type JobId = '01' | '02' | '03' | '04' | '05';
export type StudioTabId = 'today' | 'campaigns' | 'team';
export type PlanCode = 'SME_STARTER' | 'MIDMARKET_GROWTH' | 'ENTERPRISE_CUSTOM';

export interface StoryItem {
  id: StoryId;
  initials: string;
  accentBg: string;
  accentText: string;
}

export const STORY_ITEMS: StoryItem[] = [
  { id: 'd2c', initials: 'MA', accentBg: 'bg-[var(--surface-mint)]', accentText: 'text-[#13302b]' },
  { id: 'manager', initials: 'HN', accentBg: 'bg-[var(--surface-apricot)]', accentText: 'text-[#13302b]' },
  { id: 'brandLead', initials: 'TH', accentBg: 'bg-[var(--surface-sage)]', accentText: 'text-[#13302b]' },
  { id: 'contentLead', initials: 'QB', accentBg: 'bg-[#ffe2d3]', accentText: 'text-[#b8401a]' },
  { id: 'agency', initials: 'LP', accentBg: 'bg-[#13302b]', accentText: 'text-[#fbfaf7]' },
];

export const FIVE_JOBS: { id: JobId }[] = [
  { id: '01' },
  { id: '02' },
  { id: '03' },
  { id: '04' },
  { id: '05' },
];

export const STUDIO_TABS: StudioTabId[] = ['today', 'campaigns', 'team'];

export const DOT_MATRIX_COLUMNS: { hour: string; dots: number; isPeak?: boolean }[] = [
  { hour: '08', dots: 2 },
  { hour: '09', dots: 5 },
  { hour: '10', dots: 6, isPeak: true },
  { hour: '11', dots: 4 },
  { hour: '12', dots: 2 },
  { hour: '13', dots: 3 },
  { hour: '14', dots: 5 },
  { hour: '15', dots: 4 },
  { hour: '16', dots: 2 },
  { hour: '17', dots: 3 },
];

export interface PricingPlan {
  code: PlanCode;
  monthlyVnd: number | null;
  yearlyMonthlyVnd: number | null;
  yearlyTotalVnd: number | null;
  featured: boolean;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    code: 'SME_STARTER',
    monthlyVnd: 490_000,
    yearlyMonthlyVnd: 408_000,
    yearlyTotalVnd: 4_900_000,
    featured: false,
  },
  {
    code: 'MIDMARKET_GROWTH',
    monthlyVnd: 4_990_000,
    yearlyMonthlyVnd: 4_158_000,
    yearlyTotalVnd: 49_900_000,
    featured: true,
  },
  {
    code: 'ENTERPRISE_CUSTOM',
    monthlyVnd: null,
    yearlyMonthlyVnd: null,
    yearlyTotalVnd: null,
    featured: false,
  },
];

export const COMPARISON_ROW_KEYS = [
  'seats',
  'scope',
  'storage',
  'credits',
  'studio',
  'video',
  'approval',
  'overage',
] as const;

export type HeatmapIntensity = 'low' | 'mid' | 'peak';

export const HEATMAP_MATRIX: HeatmapIntensity[][] = [
  ['low', 'mid', 'mid', 'low', 'low', 'mid', 'low', 'low'],
  ['mid', 'mid', 'low', 'low', 'mid', 'low', 'low', 'low'],
  ['low', 'peak', 'peak', 'mid', 'low', 'mid', 'low', 'low'],
  ['peak', 'peak', 'peak', 'mid', 'peak', 'peak', 'peak', 'mid'],
  ['low', 'low', 'mid', 'low', 'low', 'low', 'low', 'low'],
];

export const CONNECTOR_IDS = ['web', 'zalo', 'docs', 'social', 'webhook', 'voc'] as const;

export const FAQ_IDS = ['01', '02', '03', '04', '05', '06'] as const;

export function formatVnd(amount: number, locale: string): string {
  return `${new Intl.NumberFormat(locale === 'vi' ? 'vi-VN' : 'en-US').format(amount)}đ`;
}
