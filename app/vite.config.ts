import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import { APPLIS } from './src/apps/registre.ts';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath } from 'node:url';

const core = fileURLToPath(new URL('../supabase/functions/_shared/core', import.meta.url));

// Une page d'entrée par application de la suite : même code, mais son nom, son icône et son manifeste (spec §20).
function coquesApplis(): Plugin {
  return {
    name: 'coques-applis',
    apply: 'build',
    enforce: 'post',
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const index = bundle['index.html'];
        if (!index || index.type !== 'asset') return;
        for (const a of APPLIS) {
          const source = String(index.source)
            .replace(/<link rel="manifest"[^>]*>/g, '')
            .replace('<title>Luther Life</title>', `<title>${a.nom}</title>`)
            .replace('name="apple-mobile-web-app-title" content="Luther Life"', `name="apple-mobile-web-app-title" content="${a.nom}"`)
            .replace('/apple-touch-icon.png', `/applis/${a.id}-180.png`)
            .replace('</head>', `<link rel="manifest" href="/applis/${a.id}.webmanifest">\n</head>`);
          this.emitFile({ type: 'asset', fileName: `applis/${a.id}.html`, source });
          // « Moi & X » : sans manifeste, l'icône garde l'adresse et le nom de la personne (spec §36).
          if (a.id === 'batir') this.emitFile({ type: 'asset', fileName: 'applis/batir-personne.html', source: source.replace(/<link rel="manifest"[^>]*>\n?/g, '') });
        }
      }
    }
  };
}

export default defineConfig({
  plugins: [
    svelte(),
    coquesApplis(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src/sw',
      filename: 'sw.ts',
      registerType: 'prompt',
      injectRegister: false,
      manifest: {
        name: 'Luther Life',
        short_name: 'Luther Life',
        description: 'Diviser ma vie en plusieurs projets.',
        lang: 'fr-CA',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0E0F13',
        theme_color: '#0E0F13',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      injectManifest: { globPatterns: ['**/*.{js,css,html,svg,png,woff2,webmanifest}'] }
    })
  ],
  resolve: { alias: { '@core': core } },
  server: { fs: { allow: ['..'] } },
  test: {
    include: [
      'src/**/*.test.ts',
      '../supabase/functions/_shared/core/**/*.test.ts',
      '../supabase/tests/**/*.test.ts',
      '../supabase/functions/**/*.test.ts',
      '../supabase/scripts/**/*.test.ts'
    ],
    environment: 'node'
  }
});
