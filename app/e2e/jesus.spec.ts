import { expect, test, type Page } from '@playwright/test';

// Les 4 icônes « JESUS » du dock (spec §45) : ce que chaque page donne à l'iPhone, puis où elle mène.
const ICONES = [
  { id: 'je', nom: 'Aujourd’hui', cible: '/aujourdhui' },
  { id: 's1', nom: 'Projets', cible: '/projets' },
  { id: 'u', nom: 'Rapports', cible: '/rapports' },
  { id: 's2', nom: 'Mes apps', cible: '/apps' }
];

/** Ouverte depuis son icône : l'iPhone le dit par `navigator.standalone`. */
const depuisIcone = (page: Page) => page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }));

/** Largeur et hauteur d'un PNG (en-tête IHDR). */
const taille = (png: Buffer) => [png.readUInt32BE(16), png.readUInt32BE(20)];

async function tete(page: Page, nom: string, id: string): Promise<void> {
  await expect(page).toHaveTitle(nom);
  await expect(page.locator('meta[name="apple-mobile-web-app-title"]')).toHaveAttribute('content', nom);
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute('href', `/jesus/${id}-180.png`);
  await expect(page.locator('link[rel="manifest"]')).toHaveCount(1);
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', `/jesus/${id}.webmanifest`);
}

test('chaque page porte son icône, son nom et son manifeste', async ({ page, request }) => {
  for (const i of ICONES) {
    await page.goto(`/jesus/${i.id}`);
    await tete(page, i.nom, i.id);
    // Dans Safari, la page garde son adresse et dit comment poser l'icône.
    await expect(page.getByRole('heading', { name: i.nom })).toBeVisible();
    await expect(page.getByText('« Sur l’écran d’accueil »')).toBeVisible();
    expect(new URL(page.url()).pathname).toBe(`/jesus/${i.id}`);

    const manifeste = await (await request.get(`/jesus/${i.id}.webmanifest`)).json();
    expect(manifeste).toMatchObject({ id: `/jesus/${i.id}`, start_url: `/jesus/${i.id}`, scope: '/', display: 'standalone', name: i.nom, short_name: i.nom });
    expect(manifeste.icons.map((x: { src: string }) => x.src)).toEqual([`/jesus/${i.id}-192.png`, `/jesus/${i.id}-512.png`]);
    for (const t of [180, 192, 512]) {
      const r = await request.get(`/jesus/${i.id}-${t}.png`);
      expect(r.headers()['content-type']).toBe('image/png');
      expect(taille(await r.body())).toEqual([t, t]);
    }
  }
});

test('/jesus : les 4 liens dans l’ordre, et Luther Life garde sa propre installation', async ({ page }) => {
  await page.goto('/jesus');
  await expect(page.getByRole('navigation', { name: 'Les 4 icônes' }).getByRole('link')).toHaveText(ICONES.map((i) => i.nom));
  await page.getByRole('link', { name: 'Projets' }).click();
  await tete(page, 'Projets', 's1');
  await page.goto('/');
  await expect(page).toHaveTitle('Luther Life');
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute('href', '/apple-touch-icon.png');
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/manifest.webmanifest');
});

test('ouverte depuis son icône, chaque page mène à son écran, avec toute la navigation', async ({ page }) => {
  await depuisIcone(page);
  for (const i of ICONES) {
    await page.goto(`/jesus/${i.id}`);
    await expect.poll(() => new URL(page.url()).pathname).toBe(i.cible);
    // « Mes apps » (/apps) a sa propre tranche : on ne vérifie ici que l'adresse.
    if (i.cible === '/') await expect(page.getByRole('navigation', { name: 'Navigation principale' })).toBeVisible();
    else if (i.cible !== '/apps') await expect(page.getByRole('heading', { level: 1, name: i.nom })).toBeVisible();
  }
  await page.goto('/jesus/s1');
  const barre = page.getByRole('navigation', { name: 'Navigation principale' });
  await barre.getByRole('link', { name: 'Rapports' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Rapports' })).toBeVisible();
  await barre.getByRole('link', { name: 'Le Fil' }).click();
  await expect.poll(() => new URL(page.url()).pathname).toBe('/');
});

test('le service worker en place sert encore la bonne page', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise((ok) => navigator.serviceWorker.addEventListener('controllerchange', ok, { once: true }));
  });
  for (const i of ICONES) {
    const reponse = await page.goto(`/jesus/${i.id}`);
    expect(reponse!.fromServiceWorker()).toBe(true);
    await tete(page, i.nom, i.id);
  }
});
