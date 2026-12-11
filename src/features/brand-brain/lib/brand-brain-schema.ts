import type { BrandBrainAttributeView, BrandBrainDomainType } from '../types/brand-brain.types';

export type BrandProfileSectionId = 'overview' | 'visual' | 'rules';

export interface BrandProfileSlot {
  key: string;
  aliases?: string[];
  domainType: BrandBrainDomainType;
  section: BrandProfileSectionId;
  required: boolean;
}

export const BRAND_PROFILE_SLOTS: BrandProfileSlot[] = [
  {
    key: 'brand_identity',
    aliases: ['brand_positioning'],
    domainType: 'IDENTITY',
    section: 'overview',
    required: true,
  },
  {
    key: 'voice_profile',
    aliases: ['tone_of_voice'],
    domainType: 'TONE_OF_VOICE',
    section: 'overview',
    required: true,
  },
  {
    key: 'primary_audience_segments',
    aliases: ['target_audience'],
    domainType: 'AUDIENCE_HYPOTHESES',
    section: 'overview',
    required: true,
  },
  {
    key: 'color_palette_and_assets',
    aliases: ['color_palette'],
    domainType: 'VISUAL_DNA',
    section: 'visual',
    required: true,
  },
  {
    key: 'baseline_guardrails',
    aliases: ['brand_guidelines', 'brand_rules'],
    domainType: 'BRAND_RULES',
    section: 'rules',
    required: true,
  },
  {
    key: 'visual_style_direction',
    aliases: ['visual_style'],
    domainType: 'VISUAL_DNA',
    section: 'visual',
    required: false,
  },
  {
    key: 'recommended_pillars',
    aliases: ['content_pillars'],
    domainType: 'CONTENT_PILLARS',
    section: 'rules',
    required: false,
  },
  {
    key: 'discovered_channels',
    aliases: ['channels', 'channel_presence'],
    domainType: 'CHANNEL_PRESENCE',
    section: 'rules',
    required: false,
  },
];

export const REQUIRED_BRAND_SLOTS = BRAND_PROFILE_SLOTS.filter((s) => s.required);

const GARBAGE_TEXT_PATTERNS = [
  'summarize concise brand brain signals',
  'no chain-of-thought',
  'please enable javascript',
  'products discovered: 0',
  'observed text:',
  'just a moment...',
  'attention required! | cloudflare',
  'enable cookies and reload',
];

const INTERNAL_VALUE_KEYS = new Set([
  'llmsynthesisexcerpt',
  'status',
  'extractionmethod',
  'reason',
]);

export function isGarbageOrStubText(text: unknown): boolean {
  if (typeof text !== 'string') return false;
  const lower = text.trim().toLowerCase();
  if (!lower) return false;
  return GARBAGE_TEXT_PATTERNS.some((pattern) => lower.includes(pattern));
}

export function sanitizeValueJsonForDisplay(
  valueJson: Record<string, unknown> | null | undefined,
  includeInternal = false
): Record<string, unknown> {
  if (!valueJson) return {};
  const cleaned: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(valueJson)) {
    const normalizedKey = k.trim().toLowerCase();
    if (!includeInternal && INTERNAL_VALUE_KEYS.has(normalizedKey)) {
      continue;
    }
    if (v === null || v === undefined || v === '') continue;
    if (typeof v === 'string') {
      if (!includeInternal && isGarbageOrStubText(v)) continue;
      if (!v.trim()) continue;
      cleaned[k] = v;
      continue;
    }
    if (Array.isArray(v)) {
      const validItems = v.filter((item) => {
        if (item === null || item === undefined) return false;
        if (typeof item === 'string') {
          return item.trim().length > 0 && (includeInternal || !isGarbageOrStubText(item));
        }
        return true;
      });
      if (validItems.length > 0) {
        cleaned[k] = validItems;
      }
      continue;
    }
    cleaned[k] = v;
  }
  return cleaned;
}

export function findAttributeForSlot(
  attributes: BrandBrainAttributeView[],
  slot: BrandProfileSlot
): BrandBrainAttributeView | null {
  const keysToMatch = [slot.key, ...(slot.aliases ?? [])];
  for (const candidateKey of keysToMatch) {
    const match = attributes.find(
      (a) =>
        a.domainType === slot.domainType &&
        a.attributeKey === candidateKey &&
        a.lifecycleStatus !== 'REJECTED'
    );
    if (match) return match;
  }
  return null;
}

export function isDomainOnlyIdentity(attr: BrandBrainAttributeView): boolean {
  if (attr.domainType !== 'IDENTITY') return false;
  const val = attr.valueJson ?? {};
  const summary =
    (typeof val.taglineOrSummary === 'string' ? val.taglineOrSummary.trim() : '') ||
    (typeof val.summary === 'string' ? val.summary.trim() : '');
  if (summary.length > 0) return false;
  const brandName = typeof val.brandName === 'string' ? val.brandName.trim() : '';
  const primaryDomain = typeof val.primaryDomain === 'string' ? val.primaryDomain.trim() : '';
  return Boolean(
    brandName &&
      (brandName.includes('.') || brandName.toLowerCase() === primaryDomain.toLowerCase())
  );
}

export function isSlotFilled(
  attr: BrandBrainAttributeView | null | undefined,
  slot?: BrandProfileSlot
): boolean {
  if (!attr) return false;
  if (attr.lifecycleStatus === 'REJECTED') return false;
  if (attr.provenanceStatus === 'UNKNOWN' || attr.valueJson?.status === 'UNKNOWN') return false;
  const cleaned = sanitizeValueJsonForDisplay(attr.valueJson, false);
  const keys = Object.keys(cleaned);
  if (keys.length === 0) return false;
  if ((slot?.key === 'brand_identity' || attr.domainType === 'IDENTITY') && isDomainOnlyIdentity(attr)) {
    return false;
  }
  if (slot?.key === 'voice_profile' || attr.attributeKey === 'voice_profile') {
    const hasTraits = Array.isArray(cleaned.toneTraits) && cleaned.toneTraits.length > 0;
    const formality =
      typeof cleaned.formalityLevel === 'string' &&
      cleaned.formalityLevel.toUpperCase() !== 'UNKNOWN';
    const summary = typeof cleaned.summary === 'string' && cleaned.summary.trim().length > 0;
    return hasTraits || formality || summary;
  }
  if (slot?.key === 'primary_audience_segments' || attr.attributeKey === 'primary_audience_segments') {
    const hasSegments = Array.isArray(cleaned.segments) && cleaned.segments.length > 0;
    const summary = typeof cleaned.summary === 'string' && cleaned.summary.trim().length > 0;
    return hasSegments || summary;
  }
  return true;
}

export function computeRequiredCompletion(attributes: BrandBrainAttributeView[]): {
  completed: number;
  total: number;
  missingSlots: BrandProfileSlot[];
} {
  const missingSlots: BrandProfileSlot[] = [];
  for (const slot of REQUIRED_BRAND_SLOTS) {
    const attr = findAttributeForSlot(attributes, slot);
    if (!isSlotFilled(attr, slot)) {
      missingSlots.push(slot);
    }
  }
  const total = REQUIRED_BRAND_SLOTS.length;
  return {
    completed: total - missingSlots.length,
    total,
    missingSlots,
  };
}

export function matchSlotForAttribute(attr: BrandBrainAttributeView): BrandProfileSlot | null {
  return (
    BRAND_PROFILE_SLOTS.find(
      (slot) =>
        slot.domainType === attr.domainType &&
        (slot.key === attr.attributeKey || (slot.aliases ?? []).includes(attr.attributeKey))
    ) ?? null
  );
}

// ---- Sample Document Builders (100% aligned with backend MultiFormatDocumentExtractorAdapter) ----

export function buildSampleProductCatalogCsv(locale: string): string {
  const rows =
    locale === 'en'
      ? [
          [
            'SKU',
            'Product Name',
            'Category',
            'Price',
            'Currency',
            'Description',
            'Benefits',
            'Product URL',
          ],
          [
            'SERUM-01',
            'Gentle Cica Repair Serum 30ml',
            'Skincare',
            '350000',
            'VND',
            'Fast-absorbing calming serum for sensitive skin without alcohol or parabens.',
            'Reduces redness in 48h;Deep 24h hydration;Non-sticky finish',
            'https://yourbrand.com/products/cica-serum',
          ],
          [
            'TONER-02',
            'Chamomile Soothing Mist 120ml',
            'Skincare',
            '240000',
            'VND',
            'Fine facial mist with organic chamomile extract for dry office air.',
            'Instant soothing;Balances skin pH;Safe for daily use',
            'https://yourbrand.com/products/chamomile-mist',
          ],
          [
            'COMBO-03',
            'Morning Glow Duo',
            'Combo',
            '540000',
            'VND',
            'Complete morning hydration combo saving 50,000 VND compared to single items.',
            'Saves 10%;Gift box ready;Free shipping',
            'https://yourbrand.com/products/morning-duo',
          ],
        ]
      : [
          [
            'Mã SKU',
            'Tên sản phẩm',
            'Danh mục',
            'Giá bán',
            'Tiền tệ',
            'Mô tả',
            'Công dụng',
            'Link sản phẩm',
          ],
          [
            'SERUM-01',
            'Tinh chất Rau Má Dịu Da 30ml',
            'Chăm sóc da',
            '350000',
            'VND',
            'Serum thấm nhanh không nhờn rít, không cồn và không hương liệu cho da nhạy cảm.',
            'Giảm mẩn đỏ sau 48h;Cấp ẩm sâu 24h;Lành tính dùng hằng ngày',
            'https://thuonghieu.vn/san-pham/serum-rau-ma',
          ],
          [
            'TONER-02',
            'Nước Cân Bằng Cúc La Mã 120ml',
            'Chăm sóc da',
            '240000',
            'VND',
            'Cấp ẩm tức thì cho dân văn phòng ngồi điều hòa cả ngày.',
            'Làm dịu da tức thì;Cân bằng độ pH;Không gây châm chích',
            'https://thuonghieu.vn/san-pham/toner-cuc-la-ma',
          ],
          [
            'COMBO-03',
            'Combo Sáng Da Tiết Kiệm',
            'Combo',
            '540000',
            'VND',
            'Bộ đôi làm sạch và phục hồi da tiết kiệm 50.000đ so với mua lẻ.',
            'Tiết kiệm 10%;Tặng hộp quà;Miễn phí giao hàng toàn quốc',
            'https://thuonghieu.vn/san-pham/combo-sang-da',
          ],
        ];

  const csvBody = rows
    .map((row) =>
      row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')
    )
    .join('\r\n');
  return `\uFEFF${csvBody}`;
}

export function buildSampleBrandGuideTxt(locale: string, brandName?: string): string {
  const safeName = brandName?.trim() || (locale === 'en' ? 'Your Brand Name' : 'Tên Thương Hiệu Của Bạn');
  if (locale === 'en') {
    return [
      `BRAND PROFILE GUIDE: ${safeName}`,
      '',
      '1. About Us:',
      `${safeName} specializes in gentle, reliable daily products designed for busy young families and office workers.`,
      '',
      '2. Target Customers:',
      '- Office professionals aged 25-35 in major cities looking for quick, trustworthy solutions.',
      '- Young parents prioritizing safe, transparent ingredients and fast delivery.',
      '',
      '3. Tone of Voice:',
      '- Warm, friendly, practical, and easy to trust.',
      '- Address readers naturally; avoid stiff corporate wording or exaggerated promises.',
      '',
      '4. Brand Colors & Visuals:',
      '- Primary color: #f2612e (Warm Terracotta) + #13302b (Deep Forest Green).',
      '- Visual style: Bright natural daylight, clean minimalist product shots.',
      '',
      '5. Main Content Topics:',
      '- Helpful usage tips, behind-the-scenes stories, honest customer feedback, and weekend combo offers.',
      '',
      '6. Words / Claims to Avoid:',
      '- Never claim 100% instant medical cure or unverified certification.',
    ].join('\n');
  }

  return [
    `HỒ SƠ GIỚI THIỆU THƯƠNG HIỆU: ${safeName}`,
    '',
    '1. Giới thiệu chung:',
    `${safeName} chuyên cung cấp các sản phẩm chất lượng, rõ nguồn gốc và phục vụ tận tâm cho khách hàng Việt.`,
    '',
    '2. Khách hàng mục tiêu:',
    '- Nhân viên văn phòng 25-35 tuổi tại thành phố, ưu tiên sản phẩm an toàn và giao hàng nhanh.',
    '- Khách hàng gia đình trẻ thích sự tư vấn thật tâm, giá minh bạch.',
    '',
    '3. Giọng văn & Cách xưng hô:',
    '- Thân thiện, gần gũi, chân thành như người bạn am hiểu tư vấn.',
    '- Xưng "chúng mình" hoặc tên thương hiệu, gọi khách hàng là "bạn".',
    '',
    '4. Màu sắc & Hình ảnh:',
    '- Màu chủ đạo: #f2612e (Cam ấm) kết hợp #13302b (Xanh rêu đậm).',
    '- Ảnh sáng rõ, chân thực, ưu tiên ánh sáng tự nhiên và chữ tiêu đề ngắn gọn dễ đọc trên điện thoại.',
    '',
    '5. Chủ đề bài viết thường đăng:',
    '- Mẹo sử dụng hiệu quả, chia sẻ câu chuyện sản phẩm, phản hồi thật từ khách cũ, ưu đãi combo cuối tuần.',
    '',
    '6. Điều TUYỆT ĐỐI KHÔNG viết:',
    '- Không dùng các từ cam kết chữa khỏi 100%, không chê bai đối thủ, không sai chính tả tiếng Việt.',
  ].join('\n');
}

export function triggerTextFileDownload(
  filename: string,
  content: string,
  mimeType = 'text/plain;charset=utf-8'
): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
