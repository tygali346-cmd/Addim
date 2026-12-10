import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import productionFirebase from './firebase-applet-config.json';
import {stagingFirebase} from './scripts/staging-config.mjs';

const DEFAULT_ORIGIN = 'https://addim.vercel.app';

function canonicalOrigin(value: string): string {
  const origin = new URL(value);
  if (origin.protocol !== 'https:' || origin.username || origin.password ||
      origin.pathname !== '/' || origin.search || origin.hash) {
    throw new Error('VITE_PUBLIC_ORIGIN must be an HTTPS origin, with no path or credentials.');
  }
  return origin.origin;
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', 'VITE_');
  const origin = canonicalOrigin(process.env.VITE_PUBLIC_ORIGIN || env.VITE_PUBLIC_ORIGIN || DEFAULT_ORIGIN);
  const staging = mode === 'staging'
    ? stagingFirebase(process.env.ADDIM_STAGING_FIREBASE_JSON, process.env.ADDIM_STAGING_PROJECT_ID, productionFirebase.projectId)
    : null;
  if (staging && process.env.VERCEL_ENV === 'production') {
    throw new Error('Refusing to deploy an Addım staging build as Vercel production.');
  }
  const isProductionSite = !staging && ( (process.env.VERCEL_ENV === 'production' &&
    `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` === origin) ||
    (process.env.NETLIFY === 'true' && process.env.CONTEXT === 'production' &&
      process.env.URL?.replace(/\/$/, '') === origin));

  return {
    build: {
      ...(staging ? {outDir: 'dist-staging'} : {}),
      rollupOptions: {
        input: {
          az: path.resolve(__dirname, 'index.html'),
          en: path.resolve(__dirname, 'en/index.html'),
        },
      },
    },
    plugins: [
      staging && {
        name: 'addim-staging-firebase',
        enforce: 'pre',
        resolveId(source, importer) {
          if (source === '../../firebase-applet-config.json' && importer?.endsWith('/src/lib/firebase.ts')) {
            return '\0addim:staging-firebase';
          }
        },
        load(id) {
          if (id === '\0addim:staging-firebase') return 'export default ' + JSON.stringify(staging);
        },
      },
      react(),
      tailwindcss(),
      {
        name: 'addim-public-metadata',
        transformIndexHtml(html) {
          const page = html.replaceAll('__ADDIM_SITE_ORIGIN__', origin);
          if (isProductionSite) return page;
          // Crawlers need to read the page to discover this instruction.
          return page.replace('</head>', '  <meta name="robots" content="noindex, nofollow" />\n  </head>');
        },
        generateBundle() {
          this.emitFile({
            type: 'asset',
            fileName: 'robots.txt',
            source: 'User-agent: *\nAllow: /\n' + (isProductionSite ? `Sitemap: ${origin}/sitemap.xml\n` : ''),
          });
          const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n' +
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
            `  <url><loc>${origin}/</loc></url>\n  <url><loc>${origin}/en/</loc></url>\n</urlset>\n`;
          this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap });
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // Preserve the AI Studio HMR toggle.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
