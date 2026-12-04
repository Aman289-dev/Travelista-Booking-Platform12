import path from 'node:path';
import type { NextConfig } from 'next';

// The platform passes every address as an environment variable when it starts
// the app, so nothing in this file is ever rewritten. Keep this wiring as it is.
const previewHost = process.env.ICOD_PREVIEW_HOST;

const nextConfig: NextConfig = {
  // The project folder is the npm workspace's root, where `next` is installed.
  // Next would not take it by itself when it is also HOME (as in a terminal
  // here), and then could not find the package.
  turbopack: { root: path.join(__dirname, '..') },
  // A test run starts a copy of the app beside the running one, which Next
  // allows only with a build folder of its own (.icod/tests.toml sets it).
  distDir: process.env.NEXT_DIST_DIR || '.next',
  // The preview is served from another host than the dev server's own; Next
  // refuses its hot-reload and dev assets to any origin not listed.
  allowedDevOrigins: previewHost ? [previewHost] : [],
  poweredByHeader: false,
  experimental: {
    // The dev server answers /_next/mcp (errors with their source, routes, file
    // paths) for anyone who reaches it, and the preview is public.
    mcpServer: false,
  },
  images: {
    // Add a host here before showing its images with next/image.
    remotePatterns: [],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          // The preview is shown inside the platform's editor, an iframe on another
          // origin, so it must allow being framed there. A deployed app (no
          // ICOD_PREVIEW_HOST) keeps its clickjacking protection.
          ...(previewHost ? [] : [{ key: 'X-Frame-Options', value: 'SAMEORIGIN' }]),
        ],
      },
    ];
  },
};

export default nextConfig;
