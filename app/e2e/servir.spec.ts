import { expect, test, type Page } from '@playwright/test';

// Captures facultatives : SERVIR_CAPTURES=<dossier> (nuit et jour, 440 × 956).
const DOSSIER = process.env.SERVIR_CAPTURES;
async function capture(page: Page, nom: string) {
  if (!DOSSIER) return;
  await page.waitForTimeout(350);
  for (const theme of ['jour', 'nuit']) {
    await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
    await page.waitForTimeout(350);
    await page.screenshot({ path: `${DOSSIER}/${nom}-${theme}.png` });
  }
}

test.use({ viewport: { width: 440, height: 956 } });

test('Servir : personnes, réponse, conversation, épisodes, chiffres', async ({ page }) => {
  test.setTimeout(120_000);
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(String(e)));
  const bouton = (name: string) => page.getByRole('button', { name, exact: true });
  const titre = (name: string) => expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
  const onglet = (name: string) => page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name, exact: true }).click();
  const volet = page.getByRole('dialog');
  const escalier = (name: string) => expect(page.getByRole('img', { name })).toBeVisible();

  await page.goto('/servir');
  await titre('Par qui commencer ?');
  await escalier('L’escalier : 0 ont reçu, 0 ont répondu, 0 discutent, 0 rencontré');
  await capture(page, '01-vide');
  await onglet('Épisodes');
  await titre('Qu’est-ce qui sort bientôt ?');
  await capture(page, '02-episodes-vide');
  await onglet('Personnes');
  await capture(page, '03-personnes-vide');
  await onglet('Cahier');
  await capture(page, '04-cahier-vide');
  await onglet('Semaine');

  // Personnes, dont une qui attend une réponse
  await bouton('Noter une personne').click();
  await volet.getByLabel('Prénom').fill('Alex');
  await volet.getByRole('button', { name: 'Discute avec toi' }).click();
  await volet.getByLabel('Attend ta réponse').check();
  await volet.getByLabel('Sa question').fill('Et si Dieu existe, pourquoi le mal ?');
  await volet.getByRole('button', { name: 'Garder' }).click();
  await titre('Qui attend ta réponse ?');
  await onglet('Personnes');
  for (const [prenom, stade] of [['Noa', 'Rencontré'], ['Sam', 'A répondu'], ['Lou', 'A reçu']]) {
    await bouton('Noter une personne').click();
    await volet.getByLabel('Prénom').fill(prenom);
    await volet.getByRole('button', { name: stade }).click();
    await volet.getByLabel('Le prochain pas').fill(`Pas avec ${prenom}`);
    await volet.getByRole('button', { name: 'Garder' }).click();
    await expect(volet).toHaveCount(0);
  }
  const priere = page.getByRole('region', { name: 'Pour qui prier ce soir' });
  await priere.getByRole('button', { name: 'Alex' }).click();
  await expect(priere.getByRole('button', { name: 'Alex' })).toHaveAttribute('aria-pressed', 'true');
  await capture(page, '05-personnes');

  // Semaine : escalier, chiffres corrigés, versets, réponse
  await onglet('Semaine');
  await escalier('L’escalier : 4 ont reçu, 3 ont répondu, 2 discutent, 1 rencontré');
  await bouton('Corriger les chiffres de la semaine').click();
  await volet.getByLabel('ont reçu').fill('40');
  await volet.getByRole('button', { name: 'Garder' }).click();
  await escalier('L’escalier : 40 ont reçu, 3 ont répondu, 2 discutent, 1 rencontré');
  await capture(page, '06-semaine');
  await bouton('Versets').click();
  await capture(page, '07-versets');
  await volet.getByRole('button', { name: 'Répondre avec Apocalypse 21:4' }).click();
  await expect(volet.getByLabel('Ta réponse')).toHaveValue(/Apocalypse 21:4/);
  const lien = await volet.getByRole('link', { name: 'Ouvrir WhatsApp' }).getAttribute('href');
  expect(lien).toMatch(/^https:\/\/wa\.me\/\?text=/);
  await capture(page, '08-reponse');
  await volet.getByRole('button', { name: 'Fermer' }).last().click();
  await bouton('Vocal').click();
  await capture(page, '09-vocal');
  await volet.getByRole('button', { name: 'Fermer' }).last().click();
  await bouton('Répondre à Alex').click();
  await volet.getByRole('button', { name: 'Noter la conversation' }).click();

  // Après la conversation
  await titre('Comment ça s’est passé ?');
  await page.getByLabel('Ce que j’ai entendu').fill('Une déception à l’église.');
  await page.getByLabel('Ce que j’ai dit').fill('Que Jésus ne déçoit pas.');
  await page.getByLabel('Le prochain pas').fill('Lire Jean 6 ensemble.');
  await page.getByLabel('Le jour prévu').fill('2030-01-04');
  await capture(page, '10-retour');
  await bouton('Garder').click();
  await titre('Personne n’attend.');
  await onglet('Cahier');
  await expect(page.getByRole('link', { name: /Une déception/ })).toBeVisible();
  await capture(page, '11-cahier');
  await page.getByRole('link', { name: /Une déception/ }).click();
  await page.getByLabel('Ce que j’ai dit').fill('Qu’il peut tout lui dire.');
  await bouton('Garder').click();
  await titre('Ce qui s’est dit');

  // Épisodes : créer, faire avancer, supprimer
  await onglet('Épisodes');
  for (const [nom, etape] of [['Premier film', 'Tourné'], ['Premier quiz', 'En ligne'], ['Une idée', 'Idée']]) {
    await bouton('Nouvel épisode').click();
    await volet.getByLabel('Titre').fill(nom);
    await volet.getByRole('button', { name: etape, exact: true }).click();
    await volet.getByRole('button', { name: 'Garder' }).click();
    await expect(volet).toHaveCount(0);
  }
  await expect(page.getByRole('img', { name: 'Le plateau : Idée 1, Écrit 0, Tourné 1, En ligne 1' })).toBeVisible();
  await page.getByRole('button', { name: /Une idée/ }).click();
  await volet.getByRole('button', { name: 'Passer à : Écrit' }).click();
  await expect(page.getByRole('img', { name: 'Le plateau : Idée 0, Écrit 1, Tourné 1, En ligne 1' })).toBeVisible();
  await capture(page, '12-episodes');
  await page.getByRole('button', { name: /Une idée/ }).click();
  await bouton('Supprimer l’épisode').click();
  await bouton('Toucher encore pour supprimer').click();
  await expect(page.getByText('2 épisodes')).toBeVisible();

  // Tout reste après rechargement
  await page.waitForTimeout(500);
  await page.goto('/servir');
  await escalier('L’escalier : 40 ont reçu, 3 ont répondu, 2 discutent, 1 rencontré');
  await capture(page, '13-semaine-calme');

  expect(erreurs).toEqual([]);
});
