import type { NextConfig } from 'next';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async redirects() {
    return [
      { source: '/lab', destination: '/projects', permanent: true },
      { source: '/lab/:slug', destination: '/projects/:slug', permanent: true },
      { source: '/life', destination: '/hobbies', permanent: true },
      { source: '/life/:section', destination: '/hobbies', permanent: true },
      { source: '/life/:section/:slug', destination: '/hobbies', permanent: true },
      { source: '/life-in-data', destination: '/journey', permanent: true },
    ];
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
