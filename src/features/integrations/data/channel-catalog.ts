import type { ConnectionView, ConnectorDefinition } from '../types/integration.types';

export type ChannelCategoryGroup = 'all' | 'social' | 'commerce' | 'data';

export type ChannelIconKey =
  | 'megaphone'
  | 'globe'
  | 'shopping'
  | 'message'
  | 'webhook'
  | 'chart'
  | 'file'
  | 'plug';

export type ChannelAccentTone = 'mint' | 'apricot' | 'sage' | 'ink';

export const SOCIAL_PUBLISHING_CONNECTOR_CODES = [
  'META_FACEBOOK_PAGE',
  'META_INSTAGRAM_BUSINESS',
  'TIKTOK_CONTENT',
  'YOUTUBE_DATA',
] as const;

export function isSocialPublishingConnector(code: string): boolean {
  return (SOCIAL_PUBLISHING_CONNECTOR_CODES as readonly string[]).includes(code);
}

export function inferPublishChannelFromConnector(code: string): string | null {
  switch (code) {
    case 'META_FACEBOOK_PAGE':
    case 'FACEBOOK_PAGE':
    case 'META_ADS':
      return 'FACEBOOK';
    case 'META_INSTAGRAM_BUSINESS':
      return 'INSTAGRAM';
    case 'TIKTOK_CONTENT':
    case 'TIKTOK_SHOP':
    case 'TIKTOK_ADS':
      return 'TIKTOK';
    case 'YOUTUBE_DATA':
      return 'YOUTUBE';
    default:
      return null;
  }
}

export interface ChannelMeta {
  group: Exclude<ChannelCategoryGroup, 'all'>;
  iconKey: ChannelIconKey;
  accentTone: ChannelAccentTone;
  descriptionKey:
    | 'facebookPagePublish'
    | 'instagramPublish'
    | 'tiktokPublish'
    | 'youtubePublish'
    | 'metaAds'
    | 'tiktokAds'
    | 'facebookPage'
    | 'tiktokShop'
    | 'websiteUrl'
    | 'fileImport'
    | 'customWebhook'
    | 'vocReviews'
    | 'vocSocial'
    | 'vocCrm'
    | 'marketTrends'
    | 'performanceAnalytics'
    | 'generic';
  secretFieldKey: 'apiKey' | 'webhookSecret' | 'accessToken';
  externalIdHintKey?: 'pageId' | 'adAccountId' | 'shopId' | 'default';
}

const CONNECTOR_META_MAP: Record<string, ChannelMeta> = {
  META_FACEBOOK_PAGE: {
    group: 'social',
    iconKey: 'message',
    accentTone: 'mint',
    descriptionKey: 'facebookPagePublish',
    secretFieldKey: 'accessToken',
    externalIdHintKey: 'pageId',
  },
  META_INSTAGRAM_BUSINESS: {
    group: 'social',
    iconKey: 'megaphone',
    accentTone: 'apricot',
    descriptionKey: 'instagramPublish',
    secretFieldKey: 'accessToken',
    externalIdHintKey: 'pageId',
  },
  TIKTOK_CONTENT: {
    group: 'social',
    iconKey: 'megaphone',
    accentTone: 'ink',
    descriptionKey: 'tiktokPublish',
    secretFieldKey: 'accessToken',
  },
  YOUTUBE_DATA: {
    group: 'social',
    iconKey: 'megaphone',
    accentTone: 'apricot',
    descriptionKey: 'youtubePublish',
    secretFieldKey: 'accessToken',
  },
  META_ADS: {
    group: 'social',
    iconKey: 'megaphone',
    accentTone: 'apricot',
    descriptionKey: 'metaAds',
    secretFieldKey: 'accessToken',
    externalIdHintKey: 'adAccountId',
  },
  TIKTOK_ADS: {
    group: 'social',
    iconKey: 'megaphone',
    accentTone: 'ink',
    descriptionKey: 'tiktokAds',
    secretFieldKey: 'accessToken',
    externalIdHintKey: 'adAccountId',
  },
  FACEBOOK_PAGE: {
    group: 'social',
    iconKey: 'message',
    accentTone: 'mint',
    descriptionKey: 'facebookPage',
    secretFieldKey: 'accessToken',
    externalIdHintKey: 'pageId',
  },
  TIKTOK_SHOP: {
    group: 'commerce',
    iconKey: 'shopping',
    accentTone: 'apricot',
    descriptionKey: 'tiktokShop',
    secretFieldKey: 'apiKey',
    externalIdHintKey: 'shopId',
  },
  WEBSITE_URL: {
    group: 'commerce',
    iconKey: 'globe',
    accentTone: 'mint',
    descriptionKey: 'websiteUrl',
    secretFieldKey: 'apiKey',
  },
  FILE_IMPORT: {
    group: 'data',
    iconKey: 'file',
    accentTone: 'sage',
    descriptionKey: 'fileImport',
    secretFieldKey: 'apiKey',
  },
  CUSTOM_WEBHOOK: {
    group: 'data',
    iconKey: 'webhook',
    accentTone: 'apricot',
    descriptionKey: 'customWebhook',
    secretFieldKey: 'webhookSecret',
  },
  VOC_FILE_IMPORT: {
    group: 'data',
    iconKey: 'file',
    accentTone: 'sage',
    descriptionKey: 'fileImport',
    secretFieldKey: 'apiKey',
  },
  VOC_PRODUCT_REVIEWS: {
    group: 'commerce',
    iconKey: 'shopping',
    accentTone: 'mint',
    descriptionKey: 'vocReviews',
    secretFieldKey: 'apiKey',
  },
  VOC_WEBSITE_REVIEWS: {
    group: 'commerce',
    iconKey: 'globe',
    accentTone: 'mint',
    descriptionKey: 'vocReviews',
    secretFieldKey: 'apiKey',
  },
  VOC_SOCIAL_COMMENTS: {
    group: 'social',
    iconKey: 'message',
    accentTone: 'apricot',
    descriptionKey: 'vocSocial',
    secretFieldKey: 'accessToken',
    externalIdHintKey: 'pageId',
  },
  VOC_SURVEY_WEBHOOK: {
    group: 'data',
    iconKey: 'webhook',
    accentTone: 'apricot',
    descriptionKey: 'customWebhook',
    secretFieldKey: 'webhookSecret',
  },
  VOC_CRM_RECORDS: {
    group: 'commerce',
    iconKey: 'plug',
    accentTone: 'sage',
    descriptionKey: 'vocCrm',
    secretFieldKey: 'accessToken',
  },
  VOC_SUPPORT_TICKETS: {
    group: 'commerce',
    iconKey: 'message',
    accentTone: 'sage',
    descriptionKey: 'vocCrm',
    secretFieldKey: 'apiKey',
  },
  MARKET_TIKTOK_CREATIVE_CENTER: {
    group: 'data',
    iconKey: 'chart',
    accentTone: 'apricot',
    descriptionKey: 'marketTrends',
    secretFieldKey: 'apiKey',
  },
  MARKET_GOOGLE_TRENDS: {
    group: 'data',
    iconKey: 'chart',
    accentTone: 'mint',
    descriptionKey: 'marketTrends',
    secretFieldKey: 'apiKey',
  },
  PERF_META_ADS: {
    group: 'social',
    iconKey: 'megaphone',
    accentTone: 'apricot',
    descriptionKey: 'metaAds',
    secretFieldKey: 'accessToken',
    externalIdHintKey: 'adAccountId',
  },
  PERF_TIKTOK_ADS: {
    group: 'social',
    iconKey: 'megaphone',
    accentTone: 'ink',
    descriptionKey: 'tiktokAds',
    secretFieldKey: 'accessToken',
    externalIdHintKey: 'adAccountId',
  },
  PERF_GOOGLE_ANALYTICS: {
    group: 'data',
    iconKey: 'chart',
    accentTone: 'mint',
    descriptionKey: 'performanceAnalytics',
    secretFieldKey: 'accessToken',
  },
  PERF_WEB_CONVERSION: {
    group: 'data',
    iconKey: 'webhook',
    accentTone: 'apricot',
    descriptionKey: 'customWebhook',
    secretFieldKey: 'webhookSecret',
  },
  PERF_COMMERCE_ORDERS: {
    group: 'commerce',
    iconKey: 'shopping',
    accentTone: 'mint',
    descriptionKey: 'vocReviews',
    secretFieldKey: 'webhookSecret',
  },
  PERF_FILE_IMPORT: {
    group: 'data',
    iconKey: 'file',
    accentTone: 'sage',
    descriptionKey: 'fileImport',
    secretFieldKey: 'apiKey',
  },
};

export function mapCategoryToGroup(category: string | undefined): Exclude<ChannelCategoryGroup, 'all'> {
  const upper = (category ?? '').toUpperCase();
  if (upper === 'SOCIAL' || upper === 'ADS' || upper === 'PUBLISHING') {
    return 'social';
  }
  if (upper === 'WEBSITE' || upper === 'COMMERCE' || upper === 'CRM' || upper === 'SUPPORT') {
    return 'commerce';
  }
  return 'data';
}

export function getChannelMeta(connector: Pick<ConnectorDefinition, 'code' | 'category' | 'authType'>): ChannelMeta {
  const preset = CONNECTOR_META_MAP[connector.code];
  if (preset) return preset;

  const upperAuth = connector.authType.toUpperCase();
  return {
    group: mapCategoryToGroup(connector.category),
    iconKey: upperAuth === 'WEBHOOK_SECRET' ? 'webhook' : 'plug',
    accentTone: 'sage',
    descriptionKey: 'generic',
    secretFieldKey:
      upperAuth === 'WEBHOOK_SECRET'
        ? 'webhookSecret'
        : upperAuth === 'OAUTH2'
          ? 'accessToken'
          : 'apiKey',
    externalIdHintKey: 'default',
  };
}

export type FriendlyConnectionStatus = 'active' | 'needs_auth' | 'error' | 'revoked';

export function getConnectionStatusMeta(
  conn: ConnectionView,
  authType?: string
): {
  statusKey: FriendlyConnectionStatus;
  badgeVariant: 'mint' | 'apricot' | 'danger' | 'outline';
} {
  const upper = conn.status.toUpperCase();
  if (upper === 'REVOKED' || Boolean(conn.revokedAt)) {
    return { statusKey: 'revoked', badgeVariant: 'outline' };
  }
  if (upper === 'ERROR' || upper === 'FAILED' || Boolean(conn.lastError)) {
    return { statusKey: 'error', badgeVariant: 'danger' };
  }
  const requiresAuth = authType ? authType.toUpperCase() !== 'NONE' : false;
  if (upper === 'PENDING_AUTH' || (requiresAuth && !conn.hasCredentials)) {
    return { statusKey: 'needs_auth', badgeVariant: 'apricot' };
  }
  return { statusKey: 'active', badgeVariant: 'mint' };
}

export function getAuthModeKey(authType: string): 'oauth' | 'apiKey' | 'webhook' | 'none' {
  const upper = authType.toUpperCase();
  if (upper === 'OAUTH2') return 'oauth';
  if (upper === 'API_KEY') return 'apiKey';
  if (upper === 'WEBHOOK_SECRET') return 'webhook';
  return 'none';
}

export const FALLBACK_CONNECTORS: ConnectorDefinition[] = [
  {
    id: 'fallback-fb-page',
    code: 'META_FACEBOOK_PAGE',
    displayName: 'Facebook Page',
    category: 'SOCIAL',
    authType: 'OAUTH2',
    capabilities: ['PUBLISH_TEXT', 'PUBLISH_IMAGE', 'PUBLISH_VIDEO'],
    fallbackMode: null,
    active: true,
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 'fallback-youtube',
    code: 'YOUTUBE_DATA',
    displayName: 'YouTube',
    category: 'SOCIAL',
    authType: 'OAUTH2',
    capabilities: ['PUBLISH_VIDEO', 'PUBLISH_SHORTS'],
    fallbackMode: null,
    active: true,
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 'fallback-ig-biz',
    code: 'META_INSTAGRAM_BUSINESS',
    displayName: 'Instagram Business',
    category: 'SOCIAL',
    authType: 'OAUTH2',
    capabilities: ['PUBLISH_IMAGE', 'PUBLISH_REELS'],
    fallbackMode: null,
    active: true,
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 'fallback-tiktok-content',
    code: 'TIKTOK_CONTENT',
    displayName: 'TikTok',
    category: 'SOCIAL',
    authType: 'OAUTH2',
    capabilities: ['PUBLISH_VIDEO', 'PUBLISH_PHOTO'],
    fallbackMode: null,
    active: true,
    createdAt: '',
    updatedAt: '',
  },
  {
    id: 'fallback-website-url',
    code: 'WEBSITE_URL',
    displayName: 'Website & Landing Page',
    category: 'WEBSITE',
    authType: 'NONE',
    capabilities: ['INGEST_URL'],
    fallbackMode: 'MANUAL_UPLOAD',
    active: true,
    createdAt: '',
    updatedAt: '',
  },
];
