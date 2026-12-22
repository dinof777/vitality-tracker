import { aiPageLinks } from './lib/ai-links.mjs';

/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return { beforeFiles: [{ source: '/:path*.md', destination: '/md/:path*' }], afterFiles: [], fallback: [] };
  },
  async headers() {
    return aiPageLinks();
  },
};

export default nextConfig;
