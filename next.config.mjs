import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isStaticExport = process.env.NEXT_OUTPUT_EXPORT === '1';

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(isStaticExport ? { output: 'export' } : {}),
  trailingSlash: true,
  images: {
    unoptimized: true
  },
  outputFileTracingExcludes: {
    '*': ['./public/tex/**', './public/pdfjs/**']
  },
  turbopack: {
    resolveAlias: {
      'blake3-wasm/browser.js': './src/utils/blake3-shim.ts'
    }
  },
  webpack: (config) => {
    config.resolve = config.resolve || {};
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      'blake3-wasm/browser.js': path.resolve(__dirname, 'src/utils/blake3-shim.ts')
    };
    config.resolve.fallback = {
      ...(config.resolve.fallback || {}),
      canvas: false,
      fs: false
    };
    return config;
  }
};

export default nextConfig;
