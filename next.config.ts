import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const storageEndpoint = (
  process.env.STORAGE_ENDPOINT ||
  process.env.NEXT_PUBLIC_STORAGE_PUBLIC_URL ||
  'http://localhost:9000'
).replace(/\/+$/, '');

function buildStorageRemotePatterns(): NonNullable<NextConfig['images']>['remotePatterns'] {
  const patterns: NonNullable<NextConfig['images']>['remotePatterns'] = [
    {
      protocol: 'http',
      hostname: 'localhost',
      port: '9000',
      pathname: '/**',
    },
  ];

  try {
    const parsed = new URL(storageEndpoint);
    const protocol = parsed.protocol === 'https:' ? 'https' : 'http';
    if (parsed.hostname && parsed.hostname !== 'localhost') {
      patterns.push({
        protocol,
        hostname: parsed.hostname,
        ...(parsed.port ? { port: parsed.port } : {}),
        pathname: '/**',
      });
    }
  } catch {
    // Keep default localhost:9000 remote pattern when STORAGE_ENDPOINT is invalid
  }

  return patterns;
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ['*.trycloudflare.com', '*.ngrok-free.app', '*.lhr.life'],
  images: {
    remotePatterns: buildStorageRemotePatterns(),
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
  async rewrites() {
    // Only expose the public bucket via rewrite; private user uploads & AI outputs
    // must always be accessed through time-limited backend presigned URLs.
    const publicBase = storageEndpoint.replace(/\/media-ai-public$/, '');
    return [
      {
        source: '/media-ai-public/:path*',
        destination: `${publicBase}/media-ai-public/:path*`,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
