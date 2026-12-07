import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@dina/content', '@dina/ml-tools'],
};

export default nextConfig;
