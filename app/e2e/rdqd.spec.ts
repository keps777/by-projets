import { expect, test, type Page } from '@playwright/test';

// Captures facultatives : RDQD_CAPTURES=<dossier> (nuit et jour).
const DOSSIER = process.env.RDQD_CAPTURES;
async function capture(page: Page, nom: string) {
  if (!DOSSIER) return;
  await page.waitForTimeout(350);
  for (const theme of ['nuit', 'jour']) {
    await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${DOSSIER}/${nom}-${theme}.png` });
  }
  await page.evaluate(() => { document.documentElement.dataset.theme = 'nuit'; });
}

test('RDQD : projet, rencontre qui survit au rechargement, Amen, cahier, partage, collage, Bible', async ({ page }) => {
  test.setTimeout(90_000);
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(String(e)));
  await page.goto('/rdqd');
  await expect(page.getByRole('heading', { name: 'Rencontre Dieu.' })).toBeVisible();
  await expect(page.getByText('Jean 1', { exact: true })).toBeVisible();
  await capture(page, '01-accueil-vide');

  // Projet : les Actes, depuis le volet
  await page.getByRole('button', { name: 'Nouveau', exact: true }).click();
  await capture(page, '02-nouveau-projet');
  await page.getByRole('button', { name: 'Créer le projet' }).click();
  await expect(page.getByRole('link', { name: /Actes/ })).toContainText('0 chapitre sur 28');
  await expect(page.getByText('Actes 1', { exact: true })).toBeVisible();

  // La rencontre
  await page.getByRole('button', { name: 'Commencer' }).click();
  await expect(page.getByRole('heading', { name: 'Silence.' })).toBeVisible();
  await capture(page, '03-silence');
  await page.getByRole('button', { name: 'Je suis prêt à lire' }).click();
  await expect(page.getByRole('heading', { name: 'Méditer.' })).toBeVisible();
  await page.getByRole('button', { name: 'Changer de passage' }).click();
  await capture(page, '04-passage');
  await page.getByRole('button', { name: 'Chapitre 3', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Verset 6', exact: true })).toContainText('Pierre');
  await capture(page, '05-mediter-vide');

  await page.getByRole('button', { name: 'Verset 6', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Actes 3:6' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Nouveau point' }).fill('Ce que j’ai, je te le donne.');
  await page.getByRole('textbox', { name: 'Nouveau point' }).press('Enter');
  await page.getByRole('button', { name: '+ verset 7' }).click();
  await expect(page.getByRole('heading', { name: 'Actes 3:6-7' })).toBeVisible();
  await page.getByRole('button', { name: 'Point clé' }).click();
  await page.getByRole('button', { name: 'Question', exact: true }).click();
  await page.getByRole('textbox', { name: 'Nouveau point' }).fill('Pourquoi la main droite ?');

  // Rechargement en pleine frappe : rien n'est perdu
  await page.reload();
  await expect(page.getByRole('textbox', { name: 'Nouveau point' })).toHaveValue('Pourquoi la main droite ?');
  await expect(page.getByRole('textbox', { name: 'Point 1' })).toHaveValue('Ce que j’ai, je te le donne.');
  await capture(page, '06-points');
  // Retour au texte sans valider : le texte devient le point 2
  await page.getByRole('button', { name: 'Revenir au texte' }).click();
  await expect(page.locator('.note li')).toHaveCount(2);
  await expect(page.locator('.note li').nth(1)).toContainText('Question : Pourquoi la main droite ?');

  await page.getByRole('button', { name: 'Verset 12', exact: true }).click();
  await page.getByRole('textbox', { name: 'Nouveau point' }).fill('Ce n’est pas par leur puissance ni par leur piété.');
  await page.getByRole('button', { name: 'Retour', exact: true }).click();
  await expect(page.locator('.note')).toHaveCount(2);
  await page.getByRole('button', { name: 'Verset 16', exact: true }).click();
  await page.getByRole('button', { name: 'Revenir au texte' }).click();
  await expect(page.locator('.note')).toHaveCount(2); // passage resté vide : effacé
  await capture(page, '07-mediter');

  await page.getByRole('button', { name: 'Prier sur ce que j’ai vu' }).click();
  await expect(page.getByRole('heading', { name: 'Prie ce que tu viens de voir.' })).toBeVisible();
  await page.getByRole('button', { name: /Ce que j’ai, je te le donne/ }).click();
  await capture(page, '08-prier');
  await page.getByRole('button', { name: 'Obéir', exact: true }).last().click();
  await page.getByRole('textbox', { name: /Qu’est-ce que tu vas faire/ }).fill('Prier avec un frère au nom de Jésus');
  await capture(page, '09-obeir');
  await page.getByRole('button', { name: 'Amen' }).click();
  // Moins d'une minute mais des points écrits : la rencontre est gardée
  await expect(page.getByRole('heading', { name: 'Amen.' })).toBeVisible();
  await expect(page.getByText('Ce que tu vas faire, aujourd’hui')).toBeVisible();
  await page.getByRole('button', { name: 'Corriger l’heure' }).click();
  await page.getByLabel('Début').fill('21:47');
  await page.getByLabel('Fin').fill('22:48');
  await expect(page.getByText('21h47-22h48 (1h01) avec Dieu')).toBeVisible();
  await capture(page, '10-amen');

  // Partage : le texte dans son format
  await page.getByRole('button', { name: 'Partager ma méditation' }).click();
  const texte = await page.getByLabel('Texte à partager').innerText();
  expect(texte).toMatch(/^RDQD, \d\d\/\d\d\/\d\d\n21h47-22h48 \(1h01\)\n\nActes 3:6-7 « .+ »\n1\. Ce que j’ai, je te le donne\.\n2\. Question : Pourquoi la main droite \?\n\nActes 3:12 « .+ »\n1\. Ce n’est pas/);
  await capture(page, '11-partager');
  await page.getByRole('button', { name: 'Fermer' }).last().click();

  await page.getByRole('button', { name: 'Terminer', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'C’est fait.' })).toBeVisible();
  await expect(page.getByText('La prochaine fois : Actes 3, verset 13')).toBeVisible();
  const pas = page.getByRole('button', { name: /Prier avec un frère/ });
  await pas.click();
  await expect(pas).toHaveAttribute('aria-pressed', 'true');
  await capture(page, '12-fait');

  // Le pas est dans les obéissances de Luther Life, le temps dans le rapport : la relecture et le cahier
  await page.getByRole('button', { name: 'Relire ma page' }).click();
  await expect(page.getByRole('heading', { name: 'Actes 3:6-12' })).toBeVisible();
  await capture(page, '13-page');
  await page.getByRole('button', { name: 'Corriger' }).click();
  await page.getByRole('textbox', { name: 'Point 1 de Actes 3:12' }).fill('Ce n’est pas par leur puissance.');
  await capture(page, '14-corriger');
  await page.getByRole('button', { name: 'Fin de la correction' }).click();
  await expect(page.getByText('Ce n’est pas par leur puissance.')).toBeVisible();
  await page.getByRole('button', { name: 'Retour', exact: true }).click();

  // Coller une méditation écrite ailleurs
  await page.getByRole('link', { name: 'Cahier', exact: true }).click();
  await page.getByRole('button', { name: 'Coller une méditation' }).click();
  await page.getByRole('textbox', { name: 'Texte de la méditation' }).fill('RDQD, 05/10/26\n6h00-6h30 (30 min)\n\nJean 15:5 « Moi, je suis le cep, vous, les sarments »\n1. Sans lui je ne peux rien faire.\n2. Demeurer d’abord.');
  await expect(page.getByText('1 passage, 2 points')).toBeVisible();
  await capture(page, '15-coller');
  await page.getByRole('button', { name: 'Ajouter au cahier' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Jean 15:5' })).toBeVisible();
  await page.getByRole('button', { name: 'Retour', exact: true }).click();
  await expect(page.locator('a.page')).toHaveCount(2);
  await capture(page, '16-cahier');
  await page.getByRole('searchbox', { name: 'Chercher dans le cahier' }).fill('sarments');
  await expect(page.locator('a.page')).toHaveCount(1);

  // Les zones méditées et le projet
  await page.getByRole('link', { name: 'Ma Bible' }).click();
  await expect(page.getByText('2 chapitres médités.')).toBeVisible();
  await capture(page, '17-bible');
  await page.getByRole('button', { name: /^Actes, 1 chapitre sur 28/ }).click();
  await page.getByRole('button', { name: 'Actes 3, médité' }).click();
  await capture(page, '18-bible-livre');
  await page.getByRole('link', { name: 'Aujourd’hui' }).click();
  await page.locator('a[href^="/rdqd/projet/"]').click();
  await expect(page.getByRole('button', { name: 'Méditer Actes 3' })).toBeVisible();
  await capture(page, '19-projet');
  await page.getByRole('button', { name: 'Retour', exact: true }).click();

  // 10 minutes, reprise et abandon
  await page.getByRole('button', { name: 'Une autre rencontre' }).click();
  await page.getByRole('button', { name: 'Retour', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Reprends.' })).toBeVisible();
  await capture(page, '20-reprendre');
  await page.getByRole('button', { name: 'Abandonner' }).click();
  await page.getByRole('button', { name: 'Oui, abandonner sans rien garder' }).click();
  await expect(page.getByRole('heading', { name: 'C’est fait.' })).toBeVisible();

  // « Seulement 10 minutes ? » ouvre directement le texte (jour sans rencontre)
  await page.evaluate(() => indexedDB.databases().then((l) => l.forEach((d) => indexedDB.deleteDatabase(d.name!))));
  await page.goto('/rdqd');
  await page.getByRole('button', { name: 'Seulement 10 minutes ?' }).click();
  await expect(page.getByRole('heading', { name: 'Méditer.' })).toBeVisible();
  await expect(page.getByText(/· 10 minutes/)).toBeVisible();
  expect(erreurs).toEqual([]);
});
