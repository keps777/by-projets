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

test('RDQD : projet, rencontre qui survit au rechargement, Amen, cahier, partage, collage, Bible', async ({ page }) => {
  test.setTimeout(120_000);
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(String(e)));
  const bouton = (nom: string | RegExp) => page.getByRole('button', typeof nom === 'string' ? { name: nom, exact: true } : { name: nom });
  const onglet = (nom: string) => page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: nom, exact: true });
  const titre = (nom: string | RegExp) => page.getByRole('heading', typeof nom === 'string' ? { name: nom, exact: true } : { name: nom });

  await page.goto('/rdqd');
  await expect(titre('Rencontre Dieu')).toBeVisible();
  await expect(bouton('Ouvrir Jean 1 au verset 1')).toBeVisible();
  await capture(page, '01-accueil-vide');
  await onglet('Projets').click();
  await expect(titre('Mes projets')).toBeVisible();
  await capture(page, '01b-projets-vide');
  await onglet('Cahier').click();
  await expect(page.getByText('Ton cahier est vide.')).toBeVisible();
  await capture(page, '01c-cahier-vide');
  await onglet('Aujourd’hui').click();

  // Projet : les Actes, depuis le volet (onglet Projets)
  await expect(page.getByRole('link', { name: /^Aucun projet RDQD en cours/ })).toBeVisible();
  await onglet('Projets').click();
  await bouton('Nouveau projet').click();
  await expect(page.getByText(/28 rencontres, du lundi au vendredi/)).toBeVisible();
  await capture(page, '02-nouveau-projet');
  await bouton('Créer le projet').click();
  await onglet('Aujourd’hui').click();
  await expect(page.getByRole('region', { name: 'Fait aujourd’hui' }).getByRole('link', { name: /^Actes/ })).toContainText('0 sur 28 chapitres · pas encore');
  await expect(bouton('Ouvrir Actes 1 au verset 1')).toBeVisible();

  // La rencontre
  await bouton('Commencer').click();
  await expect(titre('Silence')).toBeVisible();
  await capture(page, '03-silence');
  await bouton('Je suis prêt à lire').click();
  await bouton('Changer de passage : Actes 1').click();
  await capture(page, '04-passage');
  await bouton('Chapitre 3').click();
  await expect(bouton('Verset 6')).toContainText('Pierre');
  await capture(page, '05-mediter-vide');

  // Un toucher choisit le verset, le grand bouton écrit dessus
  await bouton('Verset 6').click();
  await expect(bouton('Verset 6')).toHaveAttribute('aria-pressed', 'true');
  await capture(page, '05b-verset-choisi');
  await bouton('Écrire sur le verset 6').click();
  await expect(titre('Actes 3:6')).toBeVisible();
  const neuf = page.getByRole('textbox', { name: 'Nouveau point' });
  await neuf.fill('Ce que j’ai, je te le donne.');
  await neuf.press('Enter');
  await bouton('+ verset 7').click();
  await expect(titre('Actes 3:6-7')).toBeVisible();
  await page.getByRole('textbox', { name: 'Point 1' }).click();
  await bouton('Point clé').click();
  await neuf.click();
  await bouton('Question').click();
  await neuf.fill('Pourquoi la main droite ?');

  // Rechargement en pleine frappe : rien n'est perdu
  await page.reload();
  await expect(neuf).toHaveValue('Pourquoi la main droite ?');
  await expect(page.getByRole('textbox', { name: 'Point 1' })).toHaveValue('Ce que j’ai, je te le donne.');
  await capture(page, '06-points');
  // Retour au texte sans valider : le texte devient le point 2
  await bouton('OK').click();
  await expect(bouton('Actes 3:6-7, 2 points')).toBeVisible();

  // Un second toucher ouvre aussi les points
  await bouton('Verset 12').click();
  await bouton('Verset 12').click();
  await neuf.fill('Ce n’est pas par leur puissance ni par leur piété.');
  await bouton('Retour').click();
  await expect(bouton('Actes 3:12, 1 point')).toBeVisible();
  await bouton('Verset 16').click();
  await bouton('Écrire sur le verset 16').click();
  await bouton('OK').click();
  await expect(bouton('Verset 16')).toBeVisible(); // passage resté vide : effacé
  await capture(page, '07-mediter');

  await bouton('Prier sur ce que j’ai vu').click();
  await expect(titre('Prie ce que tu as vu')).toBeVisible();
  await bouton(/Ce que j’ai, je te le donne.*Touche quand tu as prié/).click();
  await expect(bouton(/Ce que j’ai, je te le donne.*Prié/)).toHaveAttribute('aria-pressed', 'true');
  await capture(page, '08-prier');
  await bouton('Obéir').click();
  await page.getByRole('textbox', { name: 'Un pas précis' }).fill('Prier avec un frère au nom de Jésus');
  await capture(page, '09-obeir');
  await bouton('Amen').click();
  // Moins d'une minute mais des points écrits : la rencontre est gardée
  await expect(titre('Amen')).toBeVisible();
  await expect(page.getByText('Ce que tu vas faire, aujourd’hui')).toBeVisible();
  await bouton(/Corriger l’heure/).click();
  await page.getByLabel('Début').fill('21:47');
  await page.getByLabel('Fin').fill('22:48');
  await expect(page.getByText('21h47-22h48 (1h01) avec Dieu')).toBeVisible();
  await capture(page, '10-amen');

  // Partage : le texte dans son format
  await bouton('Partager ma méditation').click();
  const texte = await page.getByLabel('Texte à partager').innerText();
  expect(texte).toMatch(/^RDQD, \d\d\/\d\d\/\d\d\n21h47-22h48 \(1h01\)\n\nActes 3:6-7 « .+ »\n1\. Ce que j’ai, je te le donne\.\n2\. Question : Pourquoi la main droite \?\n\nActes 3:12 « .+ »\n1\. Ce n’est pas/);
  await capture(page, '11-partager');
  await bouton('Fermer').last().click();

  await bouton('Terminer').click();
  await expect(titre('C’est fait')).toBeVisible();
  await expect(page.getByText('La prochaine fois : Actes 3, verset 13')).toBeVisible();
  const pas = bouton(/Prier avec un frère/);
  await pas.click();
  await expect(pas).toHaveAttribute('aria-pressed', 'true');
  await capture(page, '12-fait');

  // La relecture, la correction et la suppression (annulée)
  await bouton('Relire ma page').click();
  await expect(titre('Actes 3:6-7')).toBeVisible();
  await expect(bouton(/21 h 47 à 22 h 48 · 1 h 01/)).toBeVisible();
  await expect(bouton('Envoyer')).toBeVisible();
  await expect(bouton('Copier')).toBeVisible();
  await capture(page, '13-page');
  await bouton('Corriger ou supprimer').click();
  await bouton('Supprimer cette rencontre').click();
  await bouton('Garder').click();
  await bouton('Corriger').click();
  await page.getByRole('textbox', { name: 'Point 1 de Actes 3:12' }).fill('Ce n’est pas par leur puissance.');
  await capture(page, '14-corriger');
  await bouton('Fin de la correction').click();
  await expect(page.getByText('Ce n’est pas par leur puissance.')).toBeVisible();
  await bouton('Retour').click();

  // Coller une méditation écrite ailleurs
  await onglet('Cahier').click();
  await bouton('Coller une méditation').click();
  await page.getByRole('textbox', { name: 'Texte de la méditation' }).fill('RDQD, 05/10/26\n6h00-6h30 (30 min)\n\nJean 15:5 « Moi, je suis le cep, vous, les sarments »\n1. Sans lui je ne peux rien faire.\n2. Demeurer d’abord.');
  await expect(page.getByText('1 passage, 2 points')).toBeVisible();
  await capture(page, '15-coller');
  await bouton('Ajouter au cahier').click();
  await expect(titre('Jean 15:5')).toBeVisible();
  await bouton('Retour').click();
  await expect(page.locator('a.page')).toHaveCount(2);
  await capture(page, '16-cahier');
  await page.getByRole('searchbox', { name: 'Chercher dans le cahier' }).fill('sarments');
  await expect(page.locator('a.page')).toHaveCount(1);

  // Ma Bible : les étagères, un livre
  await onglet('Parcours').click();
  await expect(page.getByText(/^2 chapitres sur 1.189$/)).toBeVisible();
  await capture(page, '17-bible');
  await page.getByRole('link', { name: /^Actes, 1 chapitre sur 28/ }).click();
  await bouton(/^Actes 3, médité/).click();
  await expect(titre('Chapitre 3')).toBeVisible();
  await expect(page.getByText(/^3 sur 26$/)).toBeVisible();
  await capture(page, '18-bible-livre');

  // Les projets : le chemin, la pause, un thème
  await onglet('Projets').click();
  await capture(page, '19-projets');
  await page.getByRole('link', { name: /Actes/ }).click();
  await expect(bouton('Continuer au chapitre 3')).toBeVisible();
  await capture(page, '20-projet');
  await bouton(/Mettre en pause/).click();
  await expect(page.getByText('En pause', { exact: true })).toBeVisible();
  await bouton(/Reprendre le projet/).click();
  await bouton('Retour').click();
  await bouton('Nouveau projet').click();
  await bouton('Un thème').click();
  await page.getByRole('textbox', { name: 'Thème' }).fill('La grâce');
  await bouton('Créer le projet').click();
  await capture(page, '21-deux-projets');
  await page.getByRole('link', { name: /La grâce/ }).click();
  await bouton('Supprimer').click();
  await bouton('Oui, supprimer').click();
  await expect(page.getByRole('link', { name: /La grâce/ })).toHaveCount(0);

  // 10 minutes, reprise et abandon
  await onglet('Aujourd’hui').click();
  await bouton('Une autre rencontre').click();
  await bouton('Retour').click();
  await expect(titre('Reprends')).toBeVisible();
  await capture(page, '22-reprendre');
  await bouton('Abandonner').click();
  await bouton('Oui, abandonner sans rien garder').click();
  await expect(titre('C’est fait')).toBeVisible();

  // « 10 min » ouvre directement le texte (jour sans rencontre)
  await page.evaluate(() => indexedDB.databases().then((l) => l.forEach((d) => indexedDB.deleteDatabase(d.name!))));
  await page.goto('/rdqd');
  await bouton('10 min').click();
  await expect(bouton(/^Changer de passage :/)).toBeVisible();
  await expect(page.getByText(/· 10 minutes/)).toBeVisible();
  expect(erreurs).toEqual([]);
});

test('RDQD : un texte collé sans point numéroté reste entier après une correction', async ({ page }) => {
  await page.goto('/rdqd/coller');
  await page.getByRole('textbox', { name: 'Texte de la méditation' }).fill('Juste une pensée gardée.\n\nJean 3:16 « Car Dieu a tant aimé le monde »');
  await page.getByRole('button', { name: 'Ajouter au cahier' }).click();
  await page.getByRole('button', { name: 'Corriger ou supprimer' }).click();
  await page.getByRole('button', { name: 'Corriger', exact: true }).click();
  await page.getByRole('button', { name: 'Fin de la correction' }).click();
  await expect(page.getByText('Juste une pensée gardée.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Jean 3:16' })).toBeVisible();
  await expect(page.getByText('« Car Dieu a tant aimé le monde »')).toBeVisible();
});

/** Change d'écran sans recharger (un rechargement juste après un geste couperait l'écriture locale). */
const va = (page: Page, chemin: string) => page.evaluate((c) => { history.pushState(null, '', c); dispatchEvent(new PopStateEvent('popstate')); }, chemin);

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
    await expect(bouton('Envoyer')).toBeVisible();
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
  await expect(bouton('10 min')).toBeInViewport();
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
  await expect(page.getByRole('heading', { name: 'Actes 1' })).toBeVisible();
  expect(erreurs).toEqual([]);
});
