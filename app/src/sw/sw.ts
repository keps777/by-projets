/// <reference lib="webworker" />
// Service worker : pré-cache de l'app (hors ligne), réception des notifications push, ouverture directe depuis une notification.
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { APPLIS } from '../apps/registre.ts';
import { ICONES_JESUS } from '../screens/jesus/icones.ts';

declare const self: ServiceWorkerGlobalScope;

precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();
// Textes de la Bible : gardés sur l'appareil à la première lecture de chaque livre (cache d'abord), puis lisibles hors ligne.
registerRoute(({ url }) => url.pathname.startsWith('/bible/') && url.pathname.endsWith('.json'), async ({ request }) => {
  const cache = await caches.open('bible-v2');
  const connu = await cache.match(request);
  if (connu) return connu;
  const rep = await fetch(request);
  if (rep.ok) void cache.put(request, rep.clone());
  return rep;
});
// Les textes de la première édition (Darby incomplet) sont retirés de l'appareil.
self.addEventListener('activate', (e) => e.waitUntil(caches.delete('bible-v1')));
// Winning - General : le contenu chiffré (spec §29), gardé sur l'appareil pour l'ouvrir hors ligne (cache d'abord).
registerRoute(({ url }) => url.pathname === '/chemin/contenu.bin', async ({ request }) => {
  const cache = await caches.open('chemin-v1');
  const connu = await cache.match(request);
  if (connu) return connu;
  const rep = await fetch(request);
  if (rep.ok) void cache.put(request, rep.clone());
  return rep;
});
// « Moi & X » (Bâtir) : une page sans manifeste, pour que chaque personne ait sa propre icône.
registerRoute(new NavigationRoute(createHandlerBoundToURL('/applis/batir-personne.html'), { allowlist: [/^\/batir\/p\//] }));
// Chaque application de la suite a sa page d'entrée (nom, icône, manifeste).
for (const a of APPLIS) registerRoute(new NavigationRoute(createHandlerBoundToURL(`/applis/${a.id}.html`), { allowlist: [new RegExp(`^${a.base}(/|$)`)] }));
// Les 4 icônes « JESUS » (§45) : chaque page d'installation garde son icône et son manifeste.
for (const i of ICONES_JESUS) registerRoute(new NavigationRoute(createHandlerBoundToURL(`/jesus/${i.id}.html`), { allowlist: [new RegExp(`^/jesus/${i.id}/?$`)] }));
// Toute navigation (SPA) retombe sur index.html, y compris hors ligne.
registerRoute(new NavigationRoute(createHandlerBoundToURL('/index.html'), { denylist: [/^\/api\//, /^\/chemin\//, /^\/jesus\/(je|s1|u|s2)\/?$/, ...APPLIS.map((a) => new RegExp(`^${a.base}(/|$)`))] }));

// Une nouvelle version prend la main dès son installation : sinon un téléphone peut rester sur l'ancienne (« Page introuvable » sur /rdqd).
self.addEventListener('install', () => void self.skipWaiting());
self.addEventListener('message', (e) => { if (e.data?.type === 'SKIP_WAITING') void self.skipWaiting(); });
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

interface ChargePush { titre: string; corps?: string; url?: string; tag?: string }

self.addEventListener('push', (e) => {
  let c: ChargePush = { titre: 'Luther Life' };
  try { if (e.data) c = { ...c, ...(e.data.json() as Partial<ChargePush>) }; } catch { if (e.data) c.corps = e.data.text(); }
  e.waitUntil(self.registration.showNotification(c.titre, {
    body: c.corps,
    tag: c.tag,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    data: { url: c.url ?? '/' }
  }));
});

// Sur iPhone, une notification d'app web n'a pas de boutons : un appui ouvre directement le bloc (/action-rapide?occ=…).
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  // Seule une adresse de l'app est ouverte, quelle que soit la charge reçue.
  const cible = new URL((e.notification.data?.url as string | undefined) ?? '/', self.location.origin);
  const url = (cible.origin === self.location.origin ? cible : new URL('/', self.location.origin)).href;
  e.waitUntil((async () => {
    const fenetres = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const f of fenetres) {
      if (new URL(f.url).origin === self.location.origin) {
        await f.focus();
        f.postMessage({ type: 'NAVIGUER', url });
        return;
      }
    }
    await self.clients.openWindow(url);
  })());
});
