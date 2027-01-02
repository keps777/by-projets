import { expect, test, type Page } from '@playwright/test';

// Captures facultatives : MESAPPS_CAPTURES=<dossier> (nuit, 440 × 956).
const DOSSIER = process.env.MESAPPS_CAPTURES;
async function capture(page: Page, nom: string) {
  if (!DOSSIER) return;
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${DOSSIER}/${nom}.png` });
}

test.use({ viewport: { width: 440, height: 956 } });

test('Mes apps : ouvrir, ajouter, renommer, masquer, déplacer, supprimer, raccourcis', async ({ page, context }) => {
  test.setTimeout(150_000);
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(String(e)));
  // Les sites extérieurs sont remplacés par une page vide.
  await context.route((u) => u.hostname !== 'localhost', (r) => r.fulfill({ contentType: 'text/html', body: '<p>ailleurs</p>' }));
  const bouton = (name: string) => page.getByRole('button', { name, exact: true });
  const tuile = (name: string | RegExp) => page.getByRole('link', { name, exact: typeof name === 'string' });
  const theme = (name: string) => page.getByRole('region', { name, exact: true });
  const volet = page.getByRole('dialog');
  const titre = page.getByRole('heading', { level: 1, name: 'Mes apps' });

  // Depuis la navigation de Luther Life
  await page.goto('/');
  await page.getByRole('link', { name: 'Mes apps', exact: true }).click();
  await expect(titre).toBeVisible();
  expect(new URL(page.url()).pathname).toBe('/apps');
  await capture(page, '1-mes-apps');

  // Les adresses des tuiles
  await expect(tuile('Claude')).toHaveAttribute('href', 'claude://');
  await expect(tuile('Gemini')).toHaveAttribute('href', 'https://gemini.google.com/app');
  await expect(tuile(/Calendrier$/)).toHaveAttribute('href', 'calshow://');
  await expect(page.getByRole('link', { name: / raccourci$/ })).toHaveCount(6);
  await expect(tuile(/WhatsApp$/)).toHaveAttribute('href', 'whatsapp://app');
  await expect(tuile(/Appareil photo raccourci$/)).toHaveAttribute('href', 'shortcuts://run-shortcut?name=Ouvrir%20Appareil%20photo');
  await expect(tuile(/WhatsApp$/)).not.toHaveAttribute('target');
  const [autre] = await Promise.all([context.waitForEvent('page'), tuile('Gemini').click()]);
  expect(await autre.evaluate(() => window.opener === null)).toBe(true);
  await autre.close();

  // Une application qui ne s'ouvre pas (aucune ici) : le site, ou un raccourci à la place.
  // Chromium se fige sur une adresse d'application qu'il ne connaît pas : ici, on ne la suit pas.
  await page.evaluate(() => addEventListener('click', (e) => {
    if ((e.target as Element).closest('a[href="claude://"]')) e.preventDefault();
  }, true));
  await tuile('Claude').click();
  await expect(volet.getByRole('heading', { name: 'Claude ne s’est pas ouverte ?' })).toBeVisible();
  await expect(volet.getByRole('link', { name: 'Ouvrir le site' })).toHaveAttribute('href', 'https://claude.ai/new');
  await expect(volet.getByRole('button', { name: 'Passer par un raccourci' })).toBeVisible();
  await capture(page, '7-secours');
  await volet.getByRole('button', { name: 'Fermer' }).last().click();
  await expect(volet).toHaveCount(0);

  // Les icônes : la nôtre pour la suite ; sans réseau vers Apple, la tuile garde ses initiales.
  await expect(tuile('Claude').locator('img')).toHaveAttribute('src', /^https:\/\/is1-ssl\.mzstatic\.com\//);
  await expect(tuile('Claude').locator('img')).toBeHidden();
  await expect(theme('Ma suite').getByRole('link', { name: /Dévorer$/ }).locator('img')).toHaveAttribute('src', '/applis/lire-180.png');

  // La barre de recherche
  const champ = page.getByRole('searchbox', { name: 'Chercher une application' });
  await champ.fill('telephone');
  await expect(tuile(/Téléphone raccourci$/)).toBeVisible();
  await expect(page.getByRole('region')).toHaveCount(1);
  await expect(page.getByRole('navigation', { name: 'Aller à un thème' })).toHaveCount(0);
  await capture(page, '6-recherche');
  await champ.fill('zzz');
  await expect(page.getByText('Aucune application à ce nom.')).toBeVisible();
  await champ.fill('');

  // Les raccourcis expliqués
  await bouton('Créer les raccourcis').click();
  await expect(volet.getByRole('link', { name: 'Nouveau raccourci' })).toHaveAttribute('href', 'shortcuts://create-shortcut');
  await expect(volet.getByText('Ouvrir Appareil photo', { exact: true })).toBeVisible();
  await capture(page, '3-raccourcis');
  await volet.getByRole('button', { name: 'Fermer' }).first().click();

  // Ajouter
  await bouton('Modifier').click();
  await theme('IA').getByRole('button', { name: 'Ajouter', exact: true }).click();
  await volet.getByLabel('Son nom').fill('Mistral');
  await volet.getByLabel('Son adresse').fill('javascript:alert(1)');
  await expect(volet.getByRole('alert')).toContainText('pas permise');
  await expect(volet.getByRole('button', { name: 'Enregistrer' })).toBeDisabled();
  await volet.getByLabel('Son adresse').fill('chat.mistral.ai');
  await volet.getByRole('button', { name: 'Enregistrer' }).click();

  // Renommer, avancer, puis changer de thème
  await bouton('Corriger Mistral').click();
  await volet.getByLabel('Son nom').fill('Le Chat');
  await volet.getByRole('button', { name: 'Enregistrer' }).click();
  await bouton('Corriger Le Chat').click();
  await expect(volet.getByText('Place 7 sur 7 dans son thème')).toBeVisible();
  await volet.getByRole('button', { name: '← Avancer' }).click();
  await expect(volet.getByText('Place 6 sur 7 dans son thème')).toBeVisible();
  await capture(page, '4-corriger');
  await volet.getByRole('button', { name: 'Travail', exact: true }).click();
  await volet.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(theme('Travail').getByRole('button', { name: 'Corriger Le Chat' })).toBeVisible();

  // Un raccourci à soi
  await theme('Argent').getByRole('button', { name: 'Ajouter', exact: true }).click();
  await volet.getByLabel('Son nom').fill('Impôts');
  await volet.getByRole('button', { name: 'Par un raccourci iOS' }).click();
  await expect(volet.getByLabel('Nom exact du raccourci')).toHaveValue('Ouvrir Impôts');
  await volet.getByRole('button', { name: 'Enregistrer' }).click();

  // Masquer, supprimer en deux touches
  await bouton('Corriger TikTok').click();
  await volet.getByRole('button', { name: 'Masquer', exact: true }).click();
  await bouton('Corriger Grok').click();
  await volet.getByRole('button', { name: 'Supprimer', exact: true }).click();
  await volet.getByRole('button', { name: 'Oui, supprimer cette appli' }).click();
  await expect(bouton('Corriger Grok')).toHaveCount(0);

  // Thèmes : créer, monter, renommer, masquer, supprimer
  await bouton('Nouveau thème').click();
  await volet.getByLabel('Nom du thème').fill('Études');
  await volet.getByRole('button', { name: 'Enregistrer' }).click();
  await bouton('Modifier le thème Études').click();
  await volet.getByRole('button', { name: '↑ Monter' }).click();
  await volet.getByLabel('Nom du thème').fill('Cours');
  await volet.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(theme('Cours')).toBeVisible();
  await bouton('Modifier le thème Pratique').click();
  await volet.getByRole('button', { name: 'Masquer le thème' }).click();
  await bouton('Modifier le thème Créer').click();
  await volet.getByRole('button', { name: 'Supprimer', exact: true }).click();
  await volet.getByRole('button', { name: /^Oui, supprimer le thème et ses/ }).click();
  await expect(theme('Créer')).toHaveCount(0);
  await capture(page, '2-modifier');
  await bouton('Terminé').click();
  await expect(tuile(/TikTok$/)).toHaveCount(0);
  await expect(theme('Pratique')).toHaveCount(0);
  await expect(theme('Cours')).toHaveCount(0); // vide : rien à toucher

  // Tout est gardé, et « Remettre » rend ce qui a été supprimé
  await page.waitForTimeout(500);
  await page.reload();
  await expect(titre).toBeVisible();
  await expect(theme('Travail').getByRole('link', { name: /Le Chat$/ })).toHaveAttribute('href', 'https://chat.mistral.ai/');
  await expect(theme('Argent').getByRole('link', { name: /Impôts raccourci$/ })).toHaveAttribute('href', 'shortcuts://run-shortcut?name=Ouvrir%20Imp%C3%B4ts');
  await expect(tuile(/Grok$/)).toHaveCount(0);
  await bouton('Modifier').click();
  await page.getByRole('button', { name: /^Remettre ce qui a été supprimé/ }).click();
  await bouton('Terminé').click();
  await expect(tuile(/Grok$/)).toBeVisible();
  await expect(theme('Créer')).toBeVisible();

  // La suite : une touche ouvre l'application, sans recharger
  await page.getByRole('navigation', { name: 'Aller à un thème' }).getByRole('button', { name: 'Ma suite' }).click();
  await capture(page, '5-ma-suite');
  await theme('Ma suite').getByRole('link', { name: /Dévorer$/ }).click();
  await expect.poll(() => new URL(page.url()).pathname).toBe('/lire');
  await page.goBack();
  await expect(titre).toBeVisible();

  // Chaque application de la suite s'ouvre sur sa page.
  const suite = await theme('Ma suite').getByRole('link').evaluateAll((a) => a.map((x) => x.getAttribute('href')!));
  expect(suite.length).toBeGreaterThan(25);
  for (const chemin of suite) {
    await page.goto(chemin);
    await expect(page.locator('h1, h2, main').first(), chemin).toBeVisible();
    await expect(page.getByText('Page introuvable'), chemin).toHaveCount(0);
    expect(new URL(page.url()).pathname, chemin).toBe(chemin);
  }
  expect(erreurs).toEqual([]);
});
