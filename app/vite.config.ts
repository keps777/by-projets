import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';
import { APPLIS } from './src/apps/registre.ts';
import { ICONES_JESUS } from './src/screens/jesus/icones.ts';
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
        // La page d'index avec un autre nom, une autre icône et un autre manifeste.
        const coque = (nom: string, icone: string, manifeste: string) => String(index.source)
          .replace(/<link rel="manifest"[^>]*>/g, '')
          .replace('<title>Luther Life</title>', `<title>${nom}</title>`)
          .replace('name="apple-mobile-web-app-title" content="Luther Life"', `name="apple-mobile-web-app-title" content="${nom}"`)
          .replace('/apple-touch-icon.png', icone)
          .replace('</head>', `<link rel="manifest" href="${manifeste}">\n</head>`);
        for (const a of APPLIS) {
          const source = coque(a.nom, `/applis/${a.id}-180.png`, `/applis/${a.id}.webmanifest`);
          this.emitFile({ type: 'asset', fileName: `applis/${a.id}.html`, source });
          // « Moi & X » : sans manifeste, l'icône garde l'adresse et le nom de la personne (spec §36).
          if (a.id === 'batir') this.emitFile({ type: 'asset', fileName: 'applis/batir-personne.html', source: source.replace(/<link rel="manifest"[^>]*>\n?/g, '') });
        }
        // Les 4 icônes « JESUS » du dock (spec §45) : une page et un manifeste chacune, portée « / » (tout Luther Life).
        for (const i of ICONES_JESUS) {
          const adresse = `/jesus/${i.id}`;
          this.emitFile({ type: 'asset', fileName: `jesus/${i.id}.html`, source: coque(i.nom, `${adresse}-180.png`, `${adresse}.webmanifest`) });
          this.emitFile({
            type: 'asset', fileName: `jesus/${i.id}.webmanifest`,
            source: JSON.stringify({
              id: adresse, name: i.nom, short_name: i.nom, description: 'Luther Life', lang: 'fr-CA',
              start_url: adresse, scope: '/', display: 'standalone', orientation: 'portrait',
              background_color: '#0E0F13', theme_color: '#0E0F13',
              icons: [192, 512].map((t) => ({ src: `${adresse}-${t}.png`, sizes: `${t}x${t}`, type: 'image/png' }))
            }, null, 2)
          });
        }
        // /jesus : le mode d'emploi, avec l'icône et le manifeste de Luther Life.
        this.emitFile({ type: 'asset', fileName: 'jesus/index.html', source: String(index.source) });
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
