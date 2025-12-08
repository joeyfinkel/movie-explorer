import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typedRoutes: true,
  output: 'export',
  images: {
    remotePatterns: [new URL('https://image.tmdb.org/**')]
  }
};

export default nextConfig;
