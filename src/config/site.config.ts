export interface NavItem {
  key: 'home' | 'studio' | 'library' | 'jobs';
  href: string;
  badgeKey?: string;
}

export const siteConfig = {
  name: 'Media AI Studio',
  shortName: 'Media AI',
  description: 'AI-powered image, video, and audio generation & editing studio',
  navItems: [
    { key: 'home', href: '/' },
    { key: 'studio', href: '/studio' },
    { key: 'library', href: '/library' },
    { key: 'jobs', href: '/jobs' },
  ] satisfies NavItem[],
} as const;
