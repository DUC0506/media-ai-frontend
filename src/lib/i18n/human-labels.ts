export type HumanLocale = 'vi' | 'en';

function pick(locale: string | undefined, vi: string, en: string): string {
  return locale === 'en' ? en : vi;
}

export function humanizeTaskType(type: string, locale?: string): string {
  switch (type) {
    case 'COPYWRITING':
      return pick(locale, 'Viết nội dung', 'Copywriting');
    case 'IMAGE_GEN':
      return pick(locale, 'Thiết kế ảnh', 'Image Design');
    case 'VIDEO_GEN':
      return pick(locale, 'Dựng video', 'Video Creation');
    case 'QC_REVIEW':
      return pick(locale, 'Kiểm tra chất lượng', 'Quality Check');
    case 'PUBLISHING':
      return pick(locale, 'Đăng bài', 'Publishing');
    case 'STRATEGY':
      return pick(locale, 'Lập kế hoạch', 'Planning');
    default:
      return type.replace(/_/g, ' ');
  }
}

export function humanizeTaskStatus(status: string, locale?: string): string {
  switch (status) {
    case 'TODO':
      return pick(locale, 'Cần làm', 'To Do');
    case 'IN_PROGRESS':
      return pick(locale, 'Đang làm', 'In Progress');
    case 'WAITING_APPROVAL':
      return pick(locale, 'Chờ duyệt', 'Waiting Approval');
    case 'BLOCKED':
      return pick(locale, 'Đang vướng', 'Blocked');
    case 'DONE':
      return pick(locale, 'Hoàn thành', 'Done');
    case 'FAILED':
      return pick(locale, 'Cần làm lại', 'Needs Retry');
    case 'CANCELLED':
      return pick(locale, 'Đã hủy', 'Cancelled');
    default:
      return status.replace(/_/g, ' ');
  }
}

export function humanizeAssigneeType(type: string, locale?: string): string {
  switch (type) {
    case 'USER':
      return pick(locale, 'Thành viên', 'Team Member');
    case 'AI_AGENT':
      return pick(locale, 'Trợ lý AI', 'AI Assistant');
    default:
      return type.replace(/_/g, ' ');
  }
}

export function humanizeChannel(channel: string, locale?: string): string {
  switch (channel) {
    case 'FACEBOOK':
      return 'Facebook';
    case 'TIKTOK':
      return 'TikTok';
    case 'INSTAGRAM':
      return 'Instagram';
    case 'ZALO_OA':
      return 'Zalo OA';
    case 'SHOPEE':
      return 'Shopee';
    case 'YOUTUBE':
      return 'YouTube';
    case 'TELEGRAM':
      return 'Telegram';
    case 'SLACK':
      return 'Slack';
    case 'TEAMS':
      return 'Microsoft Teams';
    case 'ALL':
    case '*':
      return pick(locale, 'Tất cả kênh', 'All channels');
    default:
      return channel.replace(/_/g, ' ');
  }
}

export function humanizePublishStatus(status: string, locale?: string): string {
  switch (status) {
    case 'SCHEDULED':
      return pick(locale, 'Đã lên lịch', 'Scheduled');
    case 'QUEUED':
      return pick(locale, 'Đang chờ đăng', 'Queued');
    case 'PUBLISHING':
      return pick(locale, 'Đang đăng', 'Publishing');
    case 'PUBLISHED':
      return pick(locale, 'Đã đăng', 'Published');
    case 'FAILED':
      return pick(locale, 'Đăng lỗi', 'Failed');
    case 'FAILED_RETRYABLE':
      return pick(locale, 'Lỗi (đang thử lại)', 'Failed (Retrying)');
    case 'FAILED_PERMANENT':
      return pick(locale, 'Đăng thất bại', 'Failed');
    case 'RECONCILIATION_REQUIRED':
      return pick(locale, 'Cần xác nhận', 'Needs Confirmation');
    case 'CANCELLED':
      return pick(locale, 'Đã hủy', 'Cancelled');
    case 'PENDING_RECONCILIATION':
      return pick(locale, 'Đang xác nhận', 'Confirming');
    default:
      return status.replace(/_/g, ' ');
  }
}

export function humanizeCreativeFormat(format: string, locale?: string): string {
  switch (format) {
    case 'CAPTION':
      return pick(locale, 'Bài đăng mạng xã hội', 'Social Post');
    case 'AD_COPY':
      return pick(locale, 'Bài quảng cáo', 'Ad Copy');
    case 'PRODUCT_DESCRIPTION':
      return pick(locale, 'Mô tả sản phẩm', 'Product Description');
    case 'HEADLINE':
      return pick(locale, 'Tiêu đề thu hút', 'Headline');
    case 'CTA':
      return pick(locale, 'Lời kêu gọi hành động', 'Call to Action');
    case 'STORYTELLING':
      return pick(locale, 'Bài kể chuyện', 'Storytelling');
    case 'VIDEO_SCRIPT':
      return pick(locale, 'Kịch bản video ngắn', 'Short Video Script');
    case 'PRODUCT_AD_IMAGE':
      return pick(locale, 'Ảnh quảng cáo sản phẩm', 'Product Ad Image');
    case 'LIFESTYLE_IMAGE':
      return pick(locale, 'Ảnh đời sống', 'Lifestyle Image');
    case 'SOCIAL_POST_IMAGE':
      return pick(locale, 'Ảnh bài đăng', 'Social Post Image');
    case 'BANNER_THUMBNAIL':
      return pick(locale, 'Banner / Ảnh bìa', 'Banner / Thumbnail');
    case 'SOCIAL_POST':
      return pick(locale, 'Bài mạng xã hội', 'Social Post');
    default:
      return format.replace(/_/g, ' ');
  }
}

export function humanizeCreativeStatus(status: string, locale?: string): string {
  switch (status) {
    case 'DRAFT':
    case 'READY':
      return pick(locale, 'Bản nháp', 'Draft');
    case 'GENERATING':
      return pick(locale, 'AI đang tạo...', 'Creating...');
    case 'PENDING_APPROVAL':
    case 'IN_REVIEW':
      return pick(locale, 'Đang chờ duyệt', 'In Review');
    case 'CHANGES_REQUESTED':
      return pick(locale, 'Cần chỉnh sửa', 'Needs Changes');
    case 'APPROVED':
      return pick(locale, 'Đã chốt', 'Approved');
    case 'READY_TO_PUBLISH':
      return pick(locale, 'Sẵn sàng đăng', 'Ready to Publish');
    case 'REJECTED':
      return pick(locale, 'Đã bỏ qua', 'Skipped');
    case 'FAILED':
      return pick(locale, 'Tạo lỗi — Thử lại', 'Failed');
    case 'RECONCILIATION_REQUIRED':
      return pick(locale, 'Đang đối soát', 'Needs Review');
    case 'ARCHIVED':
      return pick(locale, 'Đã lưu trữ', 'Archived');
    default:
      return status.replace(/_/g, ' ');
  }
}

export function humanizeJobType(type: string, locale?: string): string {
  switch (type) {
    case 'BRAND_ONBOARDING_ANALYZE':
    case 'BRAND_BRAIN_ANALYZE':
      return pick(locale, 'Phân tích hồ sơ thương hiệu', 'Brand profile analysis');
    case 'BRAND_BRAIN_RESCAN':
      return pick(locale, 'Cập nhật lại thông tin thương hiệu', 'Brand profile refresh');
    case 'FIRST_CREATIVE_GENERATE':
      return pick(locale, 'Tạo bài mẫu đầu tiên', 'First creative draft');
    case 'CAMPAIGN_STRATEGY_GENERATE':
      return pick(locale, 'Đề xuất ý tưởng chiến dịch', 'Campaign strategy ideas');
    case 'STUDIO_CONTENT_GENERATE':
      return pick(locale, 'Viết bài bằng AI', 'AI copywriting');
    case 'STUDIO_IMAGE_GENERATE':
    case 'STUDIO_IMAGE_EDIT':
      return pick(locale, 'Tạo & chỉnh sửa ảnh AI', 'AI image generation');
    case 'VIDEO_RENDER':
      return pick(locale, 'Dựng video ngắn', 'Short video rendering');
    case 'VIDEO_VOICEOVER':
      return pick(locale, 'Tạo giọng đọc video', 'Video voiceover');
    case 'CAMPAIGN_EXPORT_ZIP':
      return pick(locale, 'Đóng gói tải xuống (ZIP)', 'Campaign ZIP export');
    case 'CREATIVE_QC_RUN':
      return pick(locale, 'Kiểm tra chất lượng bài', 'Content quality check');
    case 'VOC_ANALYSIS':
      return pick(locale, 'Phân tích phản hồi khách hàng', 'Customer feedback analysis');
    case 'MARKET_REPORT_GENERATE':
      return pick(locale, 'Tổng hợp báo cáo thị trường', 'Market report');
    default:
      return type.replace(/_/g, ' ');
  }
}

export function humanizeJobStatus(status: string, locale?: string): string {
  switch (status) {
    case 'QUEUED':
      return pick(locale, 'Đang chờ', 'Queued');
    case 'RUNNING':
      return pick(locale, 'Đang xử lý', 'Processing');
    case 'RETRY_SCHEDULED':
      return pick(locale, 'Đang thử lại', 'Retrying');
    case 'SUCCEEDED':
      return pick(locale, 'Hoàn tất', 'Done');
    case 'FAILED':
    case 'DEAD_LETTERED':
      return pick(locale, 'Gặp lỗi', 'Failed');
    case 'TIMED_OUT':
      return pick(locale, 'Quá thời gian', 'Timed Out');
    case 'CANCELLED':
      return pick(locale, 'Đã hủy', 'Cancelled');
    default:
      return status.replace(/_/g, ' ');
  }
}

export function humanizeOnboardingStatus(status: string, locale?: string): string {
  switch (status) {
    case 'SUCCEEDED':
    case 'COMPLETED':
      return pick(locale, 'Đã đọc xong', 'Read complete');
    case 'FAILED':
      return pick(locale, 'Chưa đọc được', 'Could not read');
    case 'SKIPPED':
      return pick(locale, 'Đã bỏ qua', 'Skipped');
    case 'PENDING':
    case 'RUNNING':
    case 'QUEUED':
      return pick(locale, 'Đang đọc...', 'Reading...');
    case 'ANALYZING':
      return pick(locale, 'AI đang phân tích...', 'AI analyzing...');
    case 'DRAFT_READY':
    case 'PARTIAL_READY':
      return pick(locale, 'Sẵn sàng kiểm tra', 'Ready to review');
    case 'CONFIRMED':
      return pick(locale, 'Đã hoàn tất', 'Completed');
    case 'COLLECTING':
    case 'CREATED':
      return pick(locale, 'Đang nhận tài liệu', 'Collecting sources');
    default:
      return status.replace(/_/g, ' ');
  }
}

export function humanizeSourceType(type: string, locale?: string): string {
  switch (type) {
    case 'WEBSITE_URL':
      return 'Website';
    case 'DOCUMENT_UPLOAD':
      return pick(locale, 'Tài liệu tải lên', 'Uploaded file');
    case 'SOCIAL_PAGE':
      return pick(locale, 'Trang mạng xã hội', 'Social page');
    default:
      return type.replace(/_/g, ' ');
  }
}

export function humanizeBrandVersionStatus(status: string, locale?: string): string {
  switch (status) {
    case 'DRAFT':
      return pick(locale, 'Bản nháp', 'Draft');
    case 'APPROVED':
      return pick(locale, 'Đang sử dụng', 'Active');
    case 'ARCHIVED':
      return pick(locale, 'Bản cũ', 'Archived');
    default:
      return status.replace(/_/g, ' ');
  }
}

const ATTRIBUTE_LABELS_VI: Record<string, string> = {
  brand_identity: 'Giới thiệu thương hiệu',
  brand_positioning: 'Định vị thương hiệu',
  brand_name: 'Tên thương hiệu',
  brand_story: 'Câu chuyện thương hiệu',
  tagline: 'Khẩu hiệu (Tagline)',
  mission: 'Sứ mệnh',
  vision: 'Tầm nhìn',
  core_values: 'Giá trị cốt lõi',
  voice_profile: 'Giọng văn & Cách xưng hô',
  tone_of_voice: 'Giọng văn & phong cách',
  writing_style: 'Cách viết bài',
  visual_style_direction: 'Phong cách thiết kế ảnh',
  visual_style: 'Phong cách hình ảnh',
  color_palette_and_assets: 'Màu sắc & Nhận diện hình ảnh',
  color_palette: 'Bảng màu thương hiệu',
  typography: 'Kiểu chữ nhận diện',
  primary_audience_segments: 'Khách hàng mục tiêu',
  target_audience: 'Khách hàng mục tiêu',
  customer_pain_points: 'Nỗi đau của khách hàng',
  catalog_overview: 'Tổng quan danh mục sản phẩm',
  usp: 'Điểm khác biệt nổi bật (USP)',
  value_proposition: 'Giá trị mang lại',
  recommended_pillars: 'Chủ đề bài viết chính',
  content_pillars: 'Chủ đề nội dung chính',
  discovered_channels: 'Kênh bán hàng & Truyền thông',
  channels: 'Kênh truyền thông',
  channel_presence: 'Kênh đang hoạt động',
  prohibited_claims: 'Thông tin cấm nói sai',
  baseline_guardrails: 'Lưu ý & Điều cấm kỵ khi viết bài',
  brand_guidelines: 'Quy tắc thương hiệu',
  brand_rules: 'Quy tắc thương hiệu',
  pricing_policy: 'Chính sách giá & ưu đãi',
  warranty_policy: 'Chính sách bảo hành / đổi trả',
};

const ATTRIBUTE_LABELS_EN: Record<string, string> = {
  brand_identity: 'Brand Identity',
  brand_positioning: 'Brand Positioning',
  brand_name: 'Brand Name',
  brand_story: 'Brand Story',
  tagline: 'Tagline',
  mission: 'Mission',
  vision: 'Vision',
  core_values: 'Core Values',
  voice_profile: 'Tone of Voice & Style',
  tone_of_voice: 'Tone of Voice',
  writing_style: 'Writing Style',
  visual_style_direction: 'Visual Design Style',
  visual_style: 'Visual Style',
  color_palette_and_assets: 'Brand Colors & Logo',
  color_palette: 'Color Palette',
  typography: 'Typography',
  primary_audience_segments: 'Target Audience',
  target_audience: 'Target Audience',
  customer_pain_points: 'Customer Pain Points',
  catalog_overview: 'Product Catalog Overview',
  usp: 'Unique Selling Points',
  value_proposition: 'Value Proposition',
  recommended_pillars: 'Main Content Topics',
  content_pillars: 'Content Pillars',
  discovered_channels: 'Active Channels',
  channels: 'Channels',
  channel_presence: 'Active Channels',
  prohibited_claims: 'Prohibited Claims',
  baseline_guardrails: 'Writing Rules & Guardrails',
  brand_guidelines: 'Brand Guidelines',
  brand_rules: 'Brand Rules',
  pricing_policy: 'Pricing & Promotions',
  warranty_policy: 'Warranty & Return Policy',
};

const JSON_FIELD_LABELS_VI: Record<string, string> = {
  brandname: 'Tên thương hiệu',
  taglineorsummary: 'Giới thiệu ngắn',
  primarydomain: 'Website / Kênh chính',
  industry: 'Ngành hàng',
  summary: 'Nội dung chính',
  segments: 'Nhóm khách hàng mục tiêu',
  primarylanguage: 'Ngôn ngữ chính',
  llmsynthesisexcerpt: 'Ghi chú tóm tắt',
  formalitylevel: 'Phong cách xưng hô',
  tonetraits: 'Đặc điểm giọng văn',
  samplectas: 'Câu kêu gọi hay dùng',
  pillars: 'Chủ đề bài viết',
  recommendedctas: 'Câu kêu gọi gợi ý',
  sources: 'Kênh hoạt động',
  sociallinks: 'Đường dẫn mạng xã hội',
  guardrails: 'Nguyên tắc khi viết bài',
  avoidexaggeratedmedicalorguaranteedclaims: 'Tránh cam kết quá lố / sai sự thật',
  primarycolorhex: 'Màu chủ đạo',
  hexcolors: 'Bảng màu thương hiệu',
  logourl: 'Đường dẫn logo',
  imageurls: 'Ảnh nhận diện',
  stylehint: 'Phong cách hình ảnh',
  productcount: 'Số sản phẩm',
  topproducts: 'Sản phẩm tiêu biểu',
  label: 'Tiêu đề',
  value: 'Giá trị',
  description: 'Mô tả',
};

const JSON_FIELD_LABELS_EN: Record<string, string> = {
  brandname: 'Brand Name',
  taglineorsummary: 'Short Summary',
  primarydomain: 'Website / Domain',
  industry: 'Industry',
  summary: 'Overview',
  segments: 'Target Segments',
  primarylanguage: 'Primary Language',
  llmsynthesisexcerpt: 'AI Summary Excerpt',
  formalitylevel: 'Tone / Formality',
  tonetraits: 'Tone Traits',
  samplectas: 'Sample CTAs',
  pillars: 'Content Topics',
  recommendedctas: 'Recommended CTAs',
  sources: 'Active Channels',
  sociallinks: 'Social Links',
  guardrails: 'Writing Guardrails',
  avoidexaggeratedmedicalorguaranteedclaims: 'Avoid exaggerated claims',
  primarycolorhex: 'Primary Color',
  hexcolors: 'Color Palette',
  logourl: 'Logo URL',
  imageurls: 'Brand Images',
  stylehint: 'Visual Style',
  productcount: 'Product Count',
  topproducts: 'Featured Products',
  label: 'Title',
  value: 'Value',
  description: 'Description',
};

export function humanizeJsonFieldKey(key: string, locale?: string): string {
  const normalized = key.replace(/[_\s-]+/g, '').trim().toLowerCase();
  const dict = locale === 'en' ? JSON_FIELD_LABELS_EN : JSON_FIELD_LABELS_VI;
  if (dict[normalized]) return dict[normalized];
  const spaced = key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[._-]+/g, ' ')
    .trim();
  if (!spaced) return key;
  return spaced.charAt(0).toUpperCase() + spaced.slice(1).toLowerCase();
}

export function humanizeBrandValue(raw: string, locale?: string): string {
  const normalized = raw.trim();
  switch (normalized.toUpperCase()) {
    case 'VI':
      return pick(locale, 'Tiếng Việt', 'Vietnamese');
    case 'EN':
      return pick(locale, 'Tiếng Anh', 'English');
    case 'MODERN_DIGITAL':
      return pick(locale, 'Hiện đại, rõ ràng trên mạng xã hội', 'Modern Digital');
    case 'WARM_MINIMAL':
      return pick(locale, 'Tối giản, ấm áp và gần gũi', 'Warm Minimal');
    case 'LUXURY_EDITORIAL':
      return pick(locale, 'Sang trọng, tinh tế kiểu tạp chí', 'Luxury Editorial');
    case 'VIBRANT_SOCIAL':
      return pick(locale, 'Nổi bật, rực rỡ thu hút lướt nhanh', 'Vibrant Social');
    case 'FRIENDLY_CONVERSATIONAL':
      return pick(locale, 'Thân thiện, trò chuyện gần gũi', 'Friendly & Conversational');
    case 'PROFESSIONAL_TRUSTWORTHY':
      return pick(locale, 'Chuyên nghiệp, đáng tin cậy', 'Professional & Trustworthy');
    case 'FORMAL':
      return pick(locale, 'Trang trọng, lịch sự', 'Formal');
    case 'CASUAL':
      return pick(locale, 'Tự nhiên, đời thường', 'Casual');
    case 'WEBSITE_URL':
      return 'Website';
    case 'FACEBOOK_PAGE':
      return 'Facebook';
    case 'TIKTOK':
      return 'TikTok';
    case 'INSTAGRAM':
      return 'Instagram';
    case 'SHOPEE_STORE':
      return 'Shopee';
    default:
      return raw;
  }
}

export function humanizeAttributeKey(key: string, locale?: string): string {
  const normalized = key.trim().toLowerCase();
  const dict = locale === 'en' ? ATTRIBUTE_LABELS_EN : ATTRIBUTE_LABELS_VI;
  if (dict[normalized]) return dict[normalized];
  const cleaned = key.replace(/[._-]+/g, ' ').trim();
  if (!cleaned) return key;
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export function humanizeWorkflowTrigger(trigger: string, locale?: string): string {
  switch (trigger) {
    case 'MANUAL':
      return pick(locale, 'Chạy khi bấm nút', 'Run manually');
    case 'SCHEDULED':
      return pick(locale, 'Tự động theo lịch', 'Scheduled');
    case 'COMMERCE_EVENT':
      return pick(locale, 'Khi có sự kiện bán hàng', 'On sales event');
    case 'SEASONAL':
      return pick(locale, 'Trước các dịp lễ lớn', 'Before seasonal holidays');
    default:
      return trigger.replace(/_/g, ' ');
  }
}

export function humanizeWorkflowRunStatus(status: string, locale?: string): string {
  switch (status) {
    case 'RUNNING':
      return pick(locale, 'Đang chạy', 'Running');
    case 'PAUSED':
      return pick(locale, 'Đang tạm dừng', 'Paused');
    case 'COMPLETED':
    case 'SUCCEEDED':
      return pick(locale, 'Hoàn thành', 'Completed');
    case 'CANCELLED':
      return pick(locale, 'Đã hủy', 'Cancelled');
    case 'FAILED':
      return pick(locale, 'Gặp lỗi', 'Failed');
    default:
      return status.replace(/_/g, ' ');
  }
}

export function humanizeGovernanceCategory(category: string, locale?: string): string {
  switch (category) {
    case 'CONTENT_GOVERNANCE':
      return pick(locale, 'Quy tắc nội dung', 'Content Rules');
    case 'BRAND_IDENTITY':
      return pick(locale, 'Nhận diện thương hiệu', 'Brand Identity');
    case 'VISUAL_GOVERNANCE':
      return pick(locale, 'Quy chuẩn hình ảnh', 'Visual Standards');
    case 'PRODUCT_GOVERNANCE':
      return pick(locale, 'Thông tin sản phẩm', 'Product Accuracy');
    case 'LEGAL_COMPLIANCE':
      return pick(locale, 'Tuân thủ pháp luật', 'Legal Compliance');
    default:
      return category.replace(/_/g, ' ');
  }
}

export function humanizeGovernanceScope(scope: string, locale?: string): string {
  switch (scope) {
    case 'BRAND':
      return pick(locale, 'Toàn thương hiệu', 'Entire Brand');
    case 'CHANNEL':
      return pick(locale, 'Theo từng kênh', 'Per Channel');
    case 'PRODUCT':
      return pick(locale, 'Theo sản phẩm', 'Per Product');
    case 'ORGANIZATION':
      return pick(locale, 'Toàn công ty', 'Organization-wide');
    default:
      return scope.replace(/_/g, ' ');
  }
}

export function humanizeGovernanceSeverity(severity: string, locale?: string): string {
  switch (severity) {
    case 'BLOCK':
      return pick(locale, 'Chặn không cho đăng', 'Block publishing');
    case 'WARN':
      return pick(locale, 'Cảnh báo để kiểm tra', 'Warn to review');
    case 'INFO':
      return pick(locale, 'Ghi chú nhắc nhở', 'Note only');
    default:
      return severity.replace(/_/g, ' ');
  }
}

export function humanizeGovernanceStatus(status: string, locale?: string): string {
  switch (status) {
    case 'ACTIVE':
      return pick(locale, 'Đang áp dụng', 'Active');
    case 'DRAFT':
      return pick(locale, 'Bản nháp', 'Draft');
    case 'PENDING_APPROVAL':
      return pick(locale, 'Chờ duyệt', 'Pending Approval');
    case 'SUSPENDED':
      return pick(locale, 'Đang tạm ngưng', 'Suspended');
    default:
      return status.replace(/_/g, ' ');
  }
}

export function humanizeIntendedUsage(usage: string, locale?: string): string {
  switch (usage) {
    case 'ORGANIC_SOCIAL':
      return pick(locale, 'Đăng bài tự nhiên (Facebook, TikTok...)', 'Organic Social Post');
    case 'PAID_ADS':
      return pick(locale, 'Chạy quảng cáo trả phí', 'Paid Ads');
    case 'WEBSITE':
      return pick(locale, 'Đăng trên Website', 'Website');
    case 'ECOMMERCE':
      return pick(locale, 'Sàn thương mại điện tử (Shopee...)', 'E-commerce Store');
    default:
      return usage.replace(/_/g, ' ');
  }
}

export function humanizeApprovalStatus(status: string, locale?: string): string {
  switch (status) {
    case 'PENDING':
      return pick(locale, 'Đang chờ duyệt', 'Pending');
    case 'IN_PROGRESS':
      return pick(locale, 'Đang duyệt', 'In Progress');
    case 'APPROVED':
      return pick(locale, 'Đã duyệt', 'Approved');
    case 'REJECTED':
      return pick(locale, 'Cần sửa lại', 'Rejected');
    case 'CANCELLED':
      return pick(locale, 'Đã hủy', 'Cancelled');
    default:
      return status.replace(/_/g, ' ');
  }
}

export function humanizeEvalUseCase(useCase: string, locale?: string): string {
  switch (useCase) {
    case 'VIETNAMESE':
      return pick(locale, 'Kiểm tra tiếng Việt', 'Vietnamese Quality');
    case 'TEXT':
      return pick(locale, 'Nội dung chữ', 'Text Content');
    case 'IMAGE':
      return pick(locale, 'Hình ảnh', 'Image');
    case 'VIDEO':
      return pick(locale, 'Video ngắn', 'Short Video');
    default:
      return useCase.replace(/_/g, ' ');
  }
}

export function humanizeAiCapability(cap: string, locale?: string): string {
  switch (cap) {
    case 'LLM':
      return pick(locale, 'Viết & phân tích nội dung', 'Text & Reasoning');
    case 'IMAGE_GEN':
      return pick(locale, 'Tạo hình ảnh', 'Image Generation');
    case 'VIDEO_GEN':
      return pick(locale, 'Tạo video', 'Video Generation');
    case 'TTS':
      return pick(locale, 'Giọng đọc AI', 'Voiceover');
    case 'VISION':
      return pick(locale, 'Kiểm tra hình ảnh', 'Visual Check');
    default:
      return cap.replace(/_/g, ' ');
  }
}

export function slugifyCode(input: string, prefix = 'item'): string {
  const ascii = input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
  const suffix = Math.random().toString(36).slice(2, 6);
  return ascii ? `${ascii}-${suffix}` : `${prefix}-${suffix}`;
}

export function humanizeCampaignStatus(status: string, locale?: string): string {
  switch (status) {
    case 'DRAFT':
      return pick(locale, 'Bản nháp', 'Draft');
    case 'ACTIVE':
      return pick(locale, 'Đang chạy', 'Active');
    case 'IN_REVIEW':
      return pick(locale, 'Đang chờ duyệt', 'In Review');
    case 'APPROVED':
      return pick(locale, 'Đã duyệt', 'Approved');
    case 'ARCHIVED':
      return pick(locale, 'Đã lưu trữ', 'Archived');
    default:
      return status.replace(/_/g, ' ');
  }
}

export function humanizeQcMode(mode: string, locale?: string): string {
  switch (mode) {
    case 'DETERMINISTIC_ONLY':
      return pick(locale, 'Kiểm tra nhanh (Miễn phí)', 'Fast Rule Check (Free)');
    case 'HYBRID':
      return pick(locale, 'Kiểm tra chuyên sâu (AI + Quy tắc)', 'Deep Check (AI + Rules)');
    default:
      return mode.replace(/_/g, ' ');
  }
}

export function humanizeQcCheckType(type: string, locale?: string): string {
  switch (type) {
    case 'VIETNAMESE_COPY':
      return pick(locale, 'Chính tả tiếng Việt', 'Vietnamese Copy');
    case 'CHANNEL_SPEC':
      return pick(locale, 'Quy chuẩn kênh đăng', 'Channel Specs');
    case 'BRAND_GOVERNANCE':
      return pick(locale, 'Quy tắc thương hiệu', 'Brand Rules');
    case 'PRODUCT_FACT':
      return pick(locale, 'Thông tin sản phẩm', 'Product Accuracy');
    case 'SAFE_ZONE':
      return pick(locale, 'Vùng an toàn khung hình', 'Safe Zone');
    case 'ACCESSIBILITY':
      return pick(locale, 'Khả năng dễ đọc', 'Accessibility');
    case 'VISUAL_QUALITY':
      return pick(locale, 'Chất lượng hình ảnh', 'Visual Quality');
    default:
      return type.replace(/_/g, ' ');
  }
}

export function humanizeQcStatus(status: string, locale?: string): string {
  switch (status) {
    case 'PASSED':
    case 'PASS':
      return pick(locale, 'Đạt', 'Passed');
    case 'PASSED_WITH_WARNINGS':
      return pick(locale, 'Đạt (có cảnh báo)', 'Passed with warnings');
    case 'WARN':
    case 'WARNING':
      return pick(locale, 'Cảnh báo', 'Warning');
    case 'FAILED':
    case 'FAIL':
      return pick(locale, 'Chưa đạt', 'Failed');
    case 'RUNNING':
      return pick(locale, 'Đang kiểm tra', 'Running');
    case 'QUEUED':
    case 'PENDING':
      return pick(locale, 'Đang chờ', 'Queued');
    default:
      return status.replace(/_/g, ' ');
  }
}

export function humanizeFeedbackEventType(type: string, locale?: string): string {
  switch (type) {
    case 'APPROVE':
      return pick(locale, 'Hài lòng / Duyệt', 'Approve');
    case 'REJECT':
      return pick(locale, 'Không đạt / Từ chối', 'Reject');
    case 'REVISION_REQUEST':
      return pick(locale, 'Yêu cầu chỉnh sửa', 'Request Revision');
    case 'COMMENT':
      return pick(locale, 'Góp ý chung', 'Comment');
    case 'EDIT':
      return pick(locale, 'Đã tự chỉnh sửa', 'Manual Edit');
    default:
      return type.replace(/_/g, ' ');
  }
}

export function humanizeAssetType(type: string, locale?: string): string {
  switch (type) {
    case 'IMAGE':
      return pick(locale, 'Hình ảnh', 'Image');
    case 'VIDEO':
      return pick(locale, 'Video', 'Video');
    case 'DOCUMENT':
      return pick(locale, 'Tài liệu', 'Document');
    case 'AUDIO':
      return pick(locale, 'Âm thanh', 'Audio');
    default:
      return type.replace(/_/g, ' ');
  }
}

export function humanizeAssetStatus(status: string, locale?: string): string {
  switch (status) {
    case 'ACTIVE':
      return pick(locale, 'Đang sử dụng', 'Active');
    case 'PENDING_UPLOAD':
      return pick(locale, 'Đang chờ tải lên', 'Pending Upload');
    case 'ARCHIVED':
      return pick(locale, 'Đã lưu trữ', 'Archived');
    default:
      return status.replace(/_/g, ' ');
  }
}

export function humanizeAssetLinkTarget(target: string, locale?: string): string {
  switch (target) {
    case 'CAMPAIGN':
      return pick(locale, 'Chiến dịch', 'Campaign');
    case 'TASK':
      return pick(locale, 'Công việc', 'Task');
    default:
      return target.replace(/_/g, ' ');
  }
}

export function humanizeGovernanceTargetType(target: string, locale?: string): string {
  switch (target) {
    case 'CREATIVE_REVISION':
      return pick(locale, 'Phiên bản bài viết', 'Post Revision');
    case 'ASSET_VERSION':
      return pick(locale, 'Phiên bản tệp media', 'Asset Version');
    default:
      return target.replace(/_/g, ' ');
  }
}

export function humanizeMemoryCategory(cat: string, locale?: string): string {
  switch (cat) {
    case 'CONFIRMED_PREFERENCE':
      return pick(locale, 'Sở thích đã xác nhận', 'Confirmed Preference');
    case 'AVOID_LIST':
      return pick(locale, 'Danh sách cần tránh', 'Avoid List');
    case 'TONE_AND_STYLE':
      return pick(locale, 'Giọng văn & phong cách', 'Tone & Style');
    case 'AUDIENCE_INSIGHT':
      return pick(locale, 'Hiểu biết khách hàng', 'Audience Insight');
    case 'CHANNEL_PATTERN':
      return pick(locale, 'Đặc trưng từng kênh', 'Channel Pattern');
    case 'FORMAT_PATTERN':
      return pick(locale, 'Định dạng hiệu quả', 'Format Pattern');
    case 'CREATIVE_LEARNING':
      return pick(locale, 'Bài học sáng tạo', 'Creative Learning');
    default:
      return cat.replace(/_/g, ' ');
  }
}

export function humanizeMemoryWorkflow(wf: string, locale?: string): string {
  switch (wf) {
    case 'CONTENT_STUDIO':
      return pick(locale, 'Viết nội dung (Studio)', 'Content Studio');
    case 'CREATIVE_STRATEGY':
      return pick(locale, 'Chiến lược nội dung', 'Creative Strategy');
    case 'IMAGE_STUDIO':
      return pick(locale, 'Thiết kế hình ảnh', 'Image Studio');
    case 'VIDEO_STORYBOARD':
      return pick(locale, 'Kịch bản video', 'Video Storyboard');
    default:
      return wf.replace(/_/g, ' ');
  }
}

export function humanizePerformancePlatform(platform: string, locale?: string): string {
  switch (platform) {
    case 'META_ADS':
      return pick(locale, 'Quảng cáo Facebook / Meta', 'Meta Ads');
    case 'TIKTOK_ADS':
      return pick(locale, 'Quảng cáo TikTok', 'TikTok Ads');
    case 'YOUTUBE_ANALYTICS':
      return pick(locale, 'Thống kê YouTube', 'YouTube Analytics');
    case 'GOOGLE_ANALYTICS':
      return 'Google Analytics';
    case 'COMMERCE_ORDERS':
      return pick(locale, 'Đơn hàng bán lẻ', 'Commerce Orders');
    case 'MANUAL_ENTRY':
      return pick(locale, 'Nhập thủ công', 'Manual Entry');
    default:
      return platform.replace(/_/g, ' ');
  }
}

export function humanizeExperimentType(type: string, locale?: string): string {
  switch (type) {
    case 'HOOK_VARIATION':
      return pick(locale, 'Thử nghiệm câu mở đầu (Hook)', 'Hook Variation');
    case 'CREATIVE_VARIATION':
      return pick(locale, 'Thử nghiệm nội dung/hình ảnh', 'Creative Variation');
    case 'CTA_VARIATION':
      return pick(locale, 'Thử nghiệm lời kêu gọi (CTA)', 'CTA Variation');
    case 'FORMAT_EXPERIMENT':
      return pick(locale, 'Thử nghiệm định dạng', 'Format Experiment');
    case 'AUDIENCE_EXPERIMENT':
      return pick(locale, 'Thử nghiệm nhóm khách hàng', 'Audience Experiment');
    default:
      return type.replace(/_/g, ' ');
  }
}

export function humanizeReportType(type: string, locale?: string): string {
  switch (type) {
    case 'DAILY_STANDUP':
      return pick(locale, 'Báo cáo nhanh hằng ngày', 'Daily Standup');
    case 'WEEKLY_OPS':
      return pick(locale, 'Báo cáo vận hành tuần', 'Weekly Ops');
    case 'WEEKLY_SUMMARY':
      return pick(locale, 'Tổng kết tuần', 'Weekly Summary');
    case 'CAMPAIGN_SUMMARY':
      return pick(locale, 'Tổng kết chiến dịch', 'Campaign Summary');
    case 'EXECUTIVE_DIGEST':
      return pick(locale, 'Tóm tắt cho quản lý', 'Executive Digest');
    case 'EXPERIMENT_READOUT':
      return pick(locale, 'Kết quả thử nghiệm', 'Experiment Readout');
    case 'RECONCILIATION_AUDIT':
      return pick(locale, 'Đối soát số liệu', 'Reconciliation Audit');
    default:
      return type.replace(/_/g, ' ');
  }
}

export function humanizeVocSourceType(type: string, locale?: string): string {
  switch (type) {
    case 'PRODUCT_REVIEW':
      return pick(locale, 'Đánh giá sản phẩm', 'Product Review');
    case 'SOCIAL_COMMENT':
      return pick(locale, 'Bình luận mạng xã hội', 'Social Comment');
    case 'CUSTOMER_FEEDBACK':
      return pick(locale, 'Phản hồi khách hàng', 'Customer Feedback');
    case 'SUPPORT_TICKET':
      return pick(locale, 'Yêu cầu hỗ trợ', 'Support Ticket');
    case 'SURVEY':
      return pick(locale, 'Khảo sát khách hàng', 'Customer Survey');
    default:
      return type.replace(/_/g, ' ');
  }
}

export function humanizeVideoCapability(cap: string, locale?: string): string {
  switch (cap) {
    case 'SCRIPT_TO_VIDEO':
      return pick(locale, 'Tạo video từ kịch bản', 'Script to Video');
    case 'IMAGE_TO_VIDEO':
      return pick(locale, 'Tạo video từ hình ảnh', 'Image to Video');
    default:
      return cap.replace(/_/g, ' ');
  }
}

export function humanizeVideoTransition(tr: string, locale?: string): string {
  switch (tr) {
    case 'CUT':
      return pick(locale, 'Chuyển cảnh nhanh', 'Cut');
    case 'FADE':
      return pick(locale, 'Mờ dần (Fade)', 'Fade');
    case 'DISSOLVE':
      return pick(locale, 'Hòa cảnh (Dissolve)', 'Dissolve');
    default:
      return tr.replace(/_/g, ' ');
  }
}

export function humanizeTenantRole(role: string, locale?: string): string {
  switch (role) {
    case 'OWNER':
      return pick(locale, 'Chủ shop', 'Owner');
    case 'ADMIN':
      return pick(locale, 'Quản trị viên', 'Admin');
    case 'MARKETING_MANAGER':
      return pick(locale, 'Quản lý Marketing', 'Marketing Manager');
    case 'CONTENT_CREATOR':
      return pick(locale, 'Nhân viên nội dung', 'Content Creator');
    case 'DESIGNER':
      return pick(locale, 'Thiết kế', 'Designer');
    case 'VIEWER':
      return pick(locale, 'Chỉ xem', 'Viewer');
    default:
      return role.replace(/_/g, ' ');
  }
}

export function humanizeMembershipStatus(status: string, locale?: string): string {
  switch (status) {
    case 'ACTIVE':
      return pick(locale, 'Đang hoạt động', 'Active');
    case 'PENDING':
      return pick(locale, 'Đang chờ xác nhận', 'Pending');
    case 'INVITED':
      return pick(locale, 'Đã gửi lời mời', 'Invited');
    case 'REVOKED':
      return pick(locale, 'Đã thu hồi', 'Revoked');
    case 'EXPIRED':
      return pick(locale, 'Đã hết hạn', 'Expired');
    case 'SUSPENDED':
      return pick(locale, 'Tạm khóa', 'Suspended');
    default:
      return status.replace(/_/g, ' ');
  }
}
