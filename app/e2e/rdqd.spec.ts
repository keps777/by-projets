import { expect, test, type Page } from '@playwright/test';

// Captures facultatives : RDQD_CAPTURES=<dossier> (nuit et jour).
const DOSSIER = process.env.RDQD_CAPTURES;
if (DOSSIER) test.use({ viewport: { width: 440, height: 956 } });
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

/** Change d'écran sans recharger (un rechargement juste après un geste couperait l'écriture locale). */
const va = (page: Page, chemin: string) => page.evaluate((c) => { history.pushState(null, '', c); dispatchEvent(new PopStateEvent('popstate')); }, chemin);

test('RDQD : la liste des cinq étapes, puis la page au cahier « RDQD »', async ({ page }) => {
  test.setTimeout(120_000);
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(String(e)));
  const bouton = (nom: string | RegExp) => page.getByRole('button', typeof nom === 'string' ? { name: nom, exact: true } : { name: nom });
  const onglets = page.getByRole('navigation', { name: 'Sections' }).getByRole('link');
  const feuille = page.getByRole('article');

  await page.goto('/rdqd');
  await expect(onglets).toHaveText(['Aujourd’hui', 'Cahier', 'Parcours']);
  await onglets.getByText('Cahier').click();
  await expect(page.getByText('Ton cahier est vide.')).toBeVisible();
  await bouton('Nouvelle RDQD').click();

  // Le lieu, au-dessus des étapes.
  await page.getByRole('textbox', { name: 'Lieu' }).fill('Ma chambre');

  // 1. Attente devant Dieu : cinq minutes, texte libre.
  await expect(bouton('1. Attente devant Dieu, 5 min')).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('textbox', { name: 'Attente devant Dieu' }).fill('Me voici, Seigneur.');
  await capture(page, '01-attente');
  await bouton('Fait · lecture du passage').click();

  // 2. Lecture : copier coller ; sans référence, on la demande.
  const coller = page.getByRole('textbox', { name: 'Passage à coller' });
  await coller.fill('Actes 3:6-7 « Alors Pierre lui dit: Je n’ai ni argent, ni or; mais ce que j’ai, je te le donne »');
  await bouton('Ajouter le passage').click();
  await coller.fill('Pierre, voyant cela, dit au peuple');
  await bouton('Ajouter le passage').click();
  await page.getByRole('textbox', { name: 'Référence du passage' }).fill('Actes 3:12');
  await bouton('Ajouter le passage').click();
  await expect(feuille).toHaveCount(2);
  await capture(page, '02-lecture');
  await bouton('Fait · méditation').click();

  // 3. Méditation : les points viennent sous le passage choisi.
  await expect(bouton('Écrire sur Actes 3:6-7')).toHaveAttribute('aria-pressed', 'true');
  const neuf = page.getByRole('textbox', { name: 'Nouveau point' });
  await neuf.fill('Ce que j’ai, je te le donne.');
  await neuf.press('Enter');
  await neuf.fill('Pierre le fit lever.');
  await bouton('Écrire sur Actes 3:12').click();
  await neuf.fill('Ce n’est pas par leur puissance.');
  // Rechargement en pleine frappe : rien n'est perdu.
  await page.reload();
  await expect(neuf).toHaveValue('Ce n’est pas par leur puissance.');
  await expect(page.getByRole('textbox', { name: 'Point 2 de Actes 3:6-7' })).toHaveValue('Pierre le fit lever.');
  await capture(page, '03-meditation');
  await bouton('Fait · prières').click();

  // 4. Une prière par point, numérotées d'un bout à l'autre.
  await page.getByRole('textbox', { name: 'Prière sur le point 1' }).fill('Donne-moi de donner.');
  // Il numérote lui-même : Entrée pose le numéro suivant.
  const priere3 = page.getByRole('textbox', { name: 'Prière sur le point 3' });
  await priere3.pressSequentially('Garde-moi humble.');
  await priere3.press('Enter');
  await expect(priere3).toHaveValue('1. Garde-moi humble.\n2. ');
  await priere3.pressSequentially('Et vrai.');
  await expect(priere3).toHaveValue('1. Garde-moi humble.\n2. Et vrai.');
  await capture(page, '04-prieres');
  await bouton('Fait · titre').click();

  // 5. Le titre, puis la page au cahier.
  await page.getByRole('textbox', { name: 'Titre de la RDQD' }).fill('Ce que j’ai, je te le donne');
  await capture(page, '05-titre');
  await bouton('Enregistrer dans mon cahier').click();
  await expect(page.getByRole('heading', { name: 'Mon cahier' })).toBeVisible();
  await expect(page.getByText('Page 1 sur 1')).toBeVisible();
  await expect(feuille.getByRole('heading', { name: 'Ce que j’ai, je te le donne' })).toBeVisible();
  await expect(feuille).toContainText('Me voici, Seigneur.');
  await expect(feuille).toContainText('Actes 3:12 « Pierre, voyant cela, dit au peuple »');
  await expect(feuille).toContainText('Ma chambre');
  await expect(feuille).toContainText('1. Donne-moi de donner.');
  await expect(feuille.getByText('Point 3', { exact: true })).toBeVisible();
  await expect(feuille.getByText('2. Et vrai.', { exact: true })).toBeVisible();
  await capture(page, '06-page');

  // C'est le même cahier que dans Luther Life.
  await va(page, '/carnet');
  await expect(page.getByRole('button', { name: /^RDQD/ }).first()).toBeVisible();

  // Une deuxième page : on tourne de l'une à l'autre.
  await va(page, '/rdqd/coller');
  await page.getByRole('textbox', { name: 'Texte de la méditation' }).fill('Jean 15:5 « Moi, je suis le cep »\n1. Sans lui je ne peux rien faire.');
  await bouton('Ajouter au cahier').click();
  await expect(page.getByText('Page 2 sur 2')).toBeVisible();
  await bouton('Page précédente').click();
  await expect(page.getByText('Page 1 sur 2')).toBeVisible();
  await bouton('Sommaire').click();
  await page.getByRole('searchbox', { name: 'Chercher dans le cahier' }).fill('cep');
  await bouton(/Jean 15:5/).click();
  await expect(page.getByText('Page 2 sur 2')).toBeVisible();

  // Le rapport et l'accueil voient la rencontre.
  await va(page, '/rdqd');
  await expect(bouton('Relire ma page')).toBeVisible();
  await va(page, '/rapports');
  await expect(page.getByRole('button', { name: 'DDEWG : modifier les valeurs' })).toBeVisible();
  expect(erreurs).toEqual([]);
});

test('RDQD : un texte collé sans point numéroté reste entier au cahier', async ({ page }) => {
  await page.goto('/rdqd/coller');
  await page.getByRole('textbox', { name: 'Texte de la méditation' }).fill('Juste une pensée gardée.\n\nJean 3:16 « Car Dieu a tant aimé le monde »');
  await page.getByRole('button', { name: 'Ajouter au cahier' }).click();
  const feuille = page.getByRole('article');
  await expect(feuille).toContainText('Juste une pensée gardée.');
  await expect(feuille).toContainText('Jean 3:16 « Car Dieu a tant aimé le monde »');
});

test('RDQD : la journée, ce qui est fait par projet, puis le mois', async ({ page }) => {
  test.setTimeout(90_000);
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(String(e)));
  const bouton = (nom: string | RegExp) => page.getByRole('button', typeof nom === 'string' ? { name: nom, exact: true } : { name: nom });
  const journee = page.getByRole('link', { name: /^Ma rencontre : aujourd’hui/ });
  const duJour = page.getByRole('region', { name: 'Fait aujourd’hui' });
  const mois = page.getByRole('region', { name: 'Le mois' });
  async function coller(texte: string) {
    await va(page, '/rdqd/coller');
    await page.getByRole('textbox', { name: 'Texte de la méditation' }).fill(texte);
    await bouton('Ajouter au cahier').click();
    await expect(bouton('Sommaire')).toBeVisible();
  }

  // Lundi 18 janvier : un objectif dans Luther Life, un projet, une rencontre de 30 minutes.
  await page.clock.setFixedTime(new Date('2027-01-18T06:00:00-05:00'));
  await page.goto('/projets/nouveau-sous-projet');
  await bouton(/^Rencontre quotidienne/).click();
  await bouton('Créer le sous-projet').click();
  await expect(page).toHaveURL(/\/projets\/sous-projet\//);
  await va(page, '/rdqd/projets');
  await bouton('Nouveau projet').click();
  await bouton('Créer le projet').click();
  await coller('RDQD, 18/01/27\n6h00-6h30 (30 min)\n\nActes 1\n1. Vous serez mes témoins.');

  // Mercredi 20 : rien encore.
  await page.clock.setFixedTime(new Date('2027-01-20T06:00:00-05:00'));
  await va(page, '/rdqd');
  await expect(journee).toHaveAccessibleName(/aujourd’hui 0 min sur 1 h 30, cette semaine 30 min\. Pas encore de rencontre\. Reste 1 h 30/);
  await expect(duJour.getByRole('link', { name: /^Actes/ })).toContainText('1 sur 28 chapitres · pas encore');
  await expect(bouton('Commencer')).toBeInViewport();
  await expect(bouton('Ouvrir Actes 2 au verset 1')).toBeInViewport();

  // La rencontre en cours compte tout de suite.
  await bouton('Commencer').click();
  await page.clock.setFixedTime(new Date('2027-01-20T06:12:00-05:00'));
  await va(page, '/rdqd');
  await expect(journee).toHaveAccessibleName(/aujourd’hui 12 min sur 1 h 30.*Rencontre en cours\. Reste 1 h 18/);
  await expect(duJour.getByRole('link', { name: /^Actes/ })).toContainText('En cours · 1 sur 28 chapitres');
  await bouton('Abandonner').click();
  await bouton('Oui, abandonner sans rien garder').click();

  // Une rencontre de 1 h 30 : l'objectif est atteint, le projet est fait.
  await coller('RDQD, 20/01/27\n6h00-7h30 (1h30)\n\nActes 2\n1. Ils persévéraient.');
  await va(page, '/rdqd');
  await expect(journee).toHaveAccessibleName(/aujourd’hui 1 h 30 sur 1 h 30, cette semaine 2 h 00\. Actes 2\. ✓ Objectif atteint/);
  await expect(duJour.getByRole('link', { name: /^Actes/ })).toContainText('Actes 2 · 2 sur 28 chapitres');
  await expect(duJour.getByRole('link', { name: /^Actes/ })).toContainText('✓');
  await expect(duJour.getByRole('link', { name: /^3 rencontres par jour/ })).toHaveAccessibleName('3 rencontres par jour : 1 fois aujourd’hui. Reste 2 sur 3 fois');

  // Le mois : le calendrier et la complétude de chaque projet.
  await expect(mois).toContainText('2 h 00');
  await expect(mois).toContainText('2 jours avec Dieu sur 20');
  await expect(mois.getByRole('link', { name: '18 janvier : 30 min, objectif pas atteint' })).toBeVisible();
  await expect(mois.getByRole('link', { name: '20 janvier : 1 h 30, objectif atteint' })).toBeVisible();
  // Créé le 18 : dix jours de semaine jusqu'à la fin du mois.
  await expect(mois.getByRole('link', { name: 'Actes, janvier : 20 %, 2 sur 10 chapitres prévus' })).toBeVisible();
  await expect(mois.getByRole('link', { name: /^3 rencontres par jour, janvier :/ })).toContainText('2 sur 93 fois');

  // L'ordre : la journée, la Bible, les projets du jour, le mois.
  const hauts = await Promise.all([journee, page.locator('button.livre'), duJour, mois].map(async (x) => (await x.boundingBox())!.y));
  expect(hauts).toEqual([...hauts].sort((a, b) => a - b));

  // Les mois passés se revoient, jamais au-delà du mois en cours.
  await expect(bouton('Mois suivant')).toBeDisabled();
  await bouton('Mois précédent').click();
  await expect(mois.getByRole('heading', { name: 'Décembre 2026' })).toBeVisible();
  await expect(mois.getByText('Aucun projet RDQD en décembre.')).toBeVisible();
  await bouton('Mois suivant').click();
  await mois.getByRole('link', { name: /^18 janvier/ }).click();
  await expect(page.getByRole('article').getByRole('heading', { name: 'Actes 1' })).toBeVisible();
  expect(erreurs).toEqual([]);
});
