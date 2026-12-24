import { expect, test, type Page } from '@playwright/test';

// Captures facultatives : PORTAILS_CAPTURES=<dossier> (nuit et jour, 440 × 956).
const DOSSIER = process.env.PORTAILS_CAPTURES;
async function capture(page: Page, nom: string, themes = ['jour', 'nuit']) {
  if (!DOSSIER) return;
  await page.waitForTimeout(3000); // le message éphémère disparaît
  for (const theme of themes) {
    await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
    await page.waitForTimeout(250);
    await page.screenshot({ path: `${DOSSIER}/${nom}-${theme}.png` });
  }
}
/** Une autre application de la suite : on laisse la dernière écriture se poser avant de recharger. */
async function ouvrirAppli(page: Page, chemin: string, titre: string) {
  await page.waitForTimeout(500);
  await page.goto(chemin);
  await expect(page.getByRole('heading', { level: 1, name: titre })).toBeVisible();
}

test.use({ viewport: { width: 440, height: 956 }, permissions: ['clipboard-read', 'clipboard-write'] });

test('Portails : demander, parler, publier, travailler, créer, ajouter une appli', async ({ page, context }) => {
  test.setTimeout(240_000);
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(String(e)));
  // Les sites extérieurs sont remplacés par une page vide.
  await context.route((u) => u.hostname !== 'localhost', (r) => r.fulfill({ contentType: 'text/html', body: '<p>ailleurs</p>' }));
  const bouton = (name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' });
  const volet = page.getByRole('dialog');
  const ouvre = async (appui: () => Promise<void>) => {
    const [autre] = await Promise.all([context.waitForEvent('page'), appui()]);
    const adresse = autre.url();
    expect(await autre.evaluate(() => window.opener === null)).toBe(true);
    await autre.close();
    return adresse;
  };

  // Demander
  await ouvrirAppli(page, '/demander', 'Que veux-tu savoir ?');
  await expect(page.getByRole('navigation', { name: 'Sections' })).toHaveCount(0);
  await capture(page, '1-demander-vide');
  await expect(bouton('Ouvrir Claude')).toBeVisible();
  await bouton(/^Nouveau modèle/).click();
  await volet.getByLabel('Nom', { exact: true }).fill('Étude');
  await volet.getByLabel('En deux mots (facultatif)').fill('Plan en parties');
  await volet.getByLabel('Texte du modèle').fill('Fais un plan.');
  await volet.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByLabel('Écris ta demande une fois').fill('Explique-moi Romains 8.');
  await page.locator('.rangee button.corps', { hasText: 'Étude' }).click();
  await capture(page, '1-demander');
  expect(await ouvre(() => bouton('Copier et ouvrir Claude').click())).toBe('https://claude.ai/new');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('Fais un plan.\n\nExplique-moi Romains 8.');
  await bouton('ChatGPT').click();
  await expect(bouton('Copier et ouvrir ChatGPT')).toBeVisible();

  // Ajouter une appli, la corriger, la supprimer
  await page.getByRole('link', { name: 'Ajouter', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Ajouter une appli' })).toBeVisible();
  await page.getByLabel('Colle son lien').fill('javascript:alert(1)');
  await expect(page.getByRole('alert')).toContainText('pas permise');
  await expect(bouton('Ajouter à Demander')).toBeDisabled();
  await page.getByLabel('Colle son lien').fill('perplexity.ai');
  await expect(page.getByLabel('Son nom')).toHaveValue('Perplexity');
  await capture(page, '6-ajouter');
  await bouton('Ajouter à Demander').click();
  await expect(bouton('Perplexity')).toBeVisible();
  const envoyer = page.getByRole('region', { name: 'Envoyer à' });
  await envoyer.getByRole('button', { name: 'Modifier' }).click();
  await bouton('Corriger Perplexity').click();
  await page.getByLabel('Son nom').fill('Recherche');
  await bouton('Enregistrer').click();
  await expect(bouton('Recherche')).toBeVisible();
  await envoyer.getByRole('button', { name: 'Modifier' }).click();
  await bouton('Corriger Recherche').click();
  await bouton('Supprimer').click();
  await bouton('Oui, supprimer cette appli').click();
  await expect(page.getByRole('heading', { level: 1, name: 'Que veux-tu savoir ?' })).toBeVisible();
  await expect(bouton('Recherche')).toHaveCount(0);

  // Parler
  await ouvrirAppli(page, '/parler', 'À qui penses-tu ?');
  await capture(page, '2-parler-vide');
  const asseoir = async (prenom: string, plus: { cercle?: string; tel?: string; dernier?: string; note?: string } = {}) => {
    await volet.getByLabel('Prénom').fill(prenom);
    if (plus.cercle) await volet.getByRole('button', { name: plus.cercle, exact: true }).click();
    if (plus.tel) await volet.getByLabel('Téléphone (facultatif)').fill(plus.tel);
    if (plus.dernier) await volet.getByLabel('Dernier contact (facultatif)').fill(plus.dernier);
    if (plus.note) await volet.getByLabel('La dernière fois (facultatif)').fill(plus.note);
    await volet.getByRole('button', { name: 'Enregistrer' }).click();
  };
  await bouton('Ajouter quelqu’un').click();
  await asseoir('Alix', { tel: '+1 514 555 0100', dernier: '2026-01-05', note: 'son examen' });
  await expect(page.getByRole('link', { name: 'Écrire', exact: true })).toHaveAttribute('href', 'https://wa.me/15145550100');
  await expect(page.getByRole('link', { name: 'Appeler' })).toHaveAttribute('href', 'tel:+15145550100');
  await expect(page.getByRole('link', { name: 'Vocal' })).toHaveAttribute('rel', 'noopener noreferrer');
  for (const [prenom, cercle] of [['Béni', 'Proche'], ['Coline', 'À ne pas perdre']]) {
    await bouton('Ajouter quelqu’un').click();
    await asseoir(prenom, { cercle, dernier: '2026-12-01' });
  }
  await bouton('Choisir Alix').click();
  await capture(page, '2-parler');
  expect(await ouvre(() => bouton('Écrire à Alix').click())).toBe('https://wa.me/15145550100');
  await bouton('On s’est parlé aujourd’hui').click();
  await expect(page.locator('.fiche .cote')).toHaveText('Aujourd’hui');
  await bouton('Annuler').click();
  await expect(page.locator('.fiche .cote')).not.toHaveText('Aujourd’hui');

  // Publier
  await ouvrirAppli(page, '/publier', 'Tu viens pour quoi ?');
  await capture(page, '3-publier-vide');
  await bouton('Noter une idée').click();
  await volet.getByLabel('Ton idée').fill('Trois façons d’étudier avec une IA sans tricher');
  await volet.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByRole('button', { name: 'Publié lundi' }).click();
  await expect(page.getByText('1 publication', { exact: true })).toBeVisible();
  await capture(page, '3-publier');
  expect(await ouvre(() => bouton('Copier l’idée et ouvrir TikTok').click())).toBe('https://www.tiktok.com/');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('sans tricher');
  await bouton('C’est publié').click();
  await expect(bouton('Publiées (1)')).toBeVisible();
  await bouton(/^Regarder/).click();
  await page.getByLabel('Tu viens voir quoi ?').fill('les montages courts');
  await page.getByLabel('Tu viens voir quoi ?').blur();
  await expect(bouton('Copier le sujet et ouvrir TikTok')).toBeVisible();
  await bouton(/^Répondre/).click();
  await expect(bouton('Ouvrir TikTok pour répondre')).toBeVisible();

  // Travailler
  await ouvrirAppli(page, '/travailler', 'Reprends où tu étais');
  await capture(page, '4-travailler-vide');
  await bouton('Poser un travail').click();
  await volet.getByLabel('Nom', { exact: true }).fill('Rapport de stage');
  await volet.getByLabel('Son lien (facultatif)').fill('docs.google.com/document/d/abc');
  await volet.getByLabel('Où j’en étais (facultatif)').fill('finir la partie 3');
  await volet.getByRole('button', { name: 'Enregistrer' }).click();
  await bouton('Nouveau travail').click();
  await volet.getByLabel('Nom', { exact: true }).fill('Budget');
  await volet.getByRole('button', { name: 'Enregistrer' }).click();
  await page.locator('.rangee button.corps', { hasText: 'Rapport de stage' }).click();
  await bouton('Ajouter une réunion').click();
  await volet.getByLabel('Nom', { exact: true }).fill('Point d’équipe');
  await volet.getByLabel('Heure').fill('18:00');
  await volet.getByLabel('Lien de la réunion (facultatif)').fill('https://zoom.us/j/123');
  await volet.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByRole('link', { name: 'Rejoindre' })).toHaveAttribute('href', 'https://zoom.us/j/123');
  await capture(page, '4-travailler');
  expect(await ouvre(() => bouton('Reprendre Rapport de stage').click())).toBe('https://docs.google.com/document/d/abc');

  // Créer
  await ouvrirAppli(page, '/creer', 'Sur ton établi');
  await capture(page, '5-creer-vide');
  await bouton('Nouvelle création').click();
  await volet.getByLabel('Nom', { exact: true }).fill('Affiche de la conférence');
  await volet.getByRole('button', { name: 'Enregistrer' }).click();
  await bouton('Étape 3 sur 4').click();
  await expect(bouton('Étape 3 sur 4')).toHaveAttribute('aria-pressed', 'true');
  await capture(page, '5-creer');
  expect(await ouvre(() => bouton('Reprendre Affiche de la conférence').click())).toBe('https://www.canva.com/');

  // Tout est gardé
  await ouvrirAppli(page, '/travailler', 'Reprends où tu étais');
  await expect(page.locator('.grand', { hasText: 'Rapport de stage' })).toBeVisible();
  expect(erreurs).toEqual([]);
});
