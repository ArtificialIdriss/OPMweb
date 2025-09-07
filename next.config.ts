import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
        pathname: '/v0/b/**', // Firebase download URLs
      },
    ],
    // or simpler: domains: ['firebasestorage.googleapis.com'],
  },
};

export default nextConfig;
