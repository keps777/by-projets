import { expect, test, type Page } from '@playwright/test';

test('Dévorer : ajouter un livre, lire une séance, le retrouver dans le rapport, puis la synthèse et un projet', async ({ page }) => {
  await page.goto('/lire');
  await expect(page.getByRole('heading', { level: 2, name: 'Choisis un livre.' })).toBeVisible();
  await page.getByRole('button', { name: 'Ajouter un livre' }).click();
  await page.getByLabel('Titre').fill('Un mariage réussi, chef');
  await page.getByRole('button', { name: /chef d’œuvre du mari ZTF/ }).click();
  await expect(page.getByLabel('Pages au total')).toHaveValue('66');
  await page.getByLabel('Déjà lues').fill('45');
  await page.getByRole('button', { name: 'Ajouter et le lire' }).click();

  // Reprendre : un geste.
  await expect(page.getByRole('heading', { level: 2, name: 'Reprends page 46.' })).toBeVisible();
  await page.getByRole('button', { name: /^Reprendre page 46/ }).click();
  await expect(page).toHaveURL(/\/lire\/seance/);
  await page.getByRole('link', { name: 'Idée' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Garde-la.' })).toBeVisible();
  await page.getByLabel('Texte de la note').fill('Aimer est d’abord une décision.');
  await page.getByLabel('Page de la note').fill('50');
  await page.getByRole('button', { name: 'Nouveau fil' }).click();
  await page.getByLabel('Nom du fil').fill('Fidélité');
  await page.getByLabel('Nom du fil').press('Enter');
  await page.getByRole('button', { name: 'Garder', exact: true }).click();
  await expect(page.getByText('Pendant cette séance')).toBeVisible();

  // Le chrono et la séance survivent au rechargement.
  await page.waitForTimeout(1100);
  await page.reload();
  await expect(page.getByRole('timer')).not.toHaveText('00:00');
  await expect(page.getByText('Aimer est d’abord une décision.')).toBeVisible();
  await page.getByRole('button', { name: 'Pause' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'En pause.' })).toBeVisible();
  await page.getByRole('button', { name: 'Reprendre' }).click();

  await page.getByRole('button', { name: 'J’ai fini' }).click();
  await expect(page.getByLabel('Page atteinte')).toHaveValue('50');
  await page.getByLabel('Page atteinte').fill('58');
  await expect(page.getByText('+13', { exact: true })).toBeVisible();
  await page.getByLabel('Temps lu (minutes)').fill('20');
  await page.getByLabel('Un pas à vivre').fill('Écouter sans couper la parole ce soir.');
  await page.getByRole('button', { name: 'C’est ma page' }).click();

  // La fiche : le pourcentage, le livre page par page.
  await expect(page.getByRole('button', { name: 'Reprendre page 59' })).toBeVisible();
  await expect(page.getByText('88 %')).toBeVisible();
  await page.getByRole('button', { name: 'Page 50, notée' }).click();
  await expect(page.getByRole('dialog').getByText('Aimer est d’abord une décision.')).toBeVisible();
  await page.keyboard.press('Escape');

  await page.getByRole('link', { name: 'Aujourd’hui' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Reprends page 59.' })).toBeVisible();
  await expect(page.getByRole('link', { name: /^Ma lecture : aujourd’hui 20 min, 13 pages/ })).toBeVisible();
  await expect(page.getByText('Écouter sans couper la parole ce soir.')).toBeVisible();

  // Le rapport de Luther Life voit la même chose.
  await page.goto('/rapports');
  await expect(page.getByText('58/66p (+13p auj.)')).toBeVisible();

  // Bibliothèque, fiche, synthèse, enseignement.
  await page.goto('/lire/livres');
  await expect(page.getByRole('heading', { level: 1, name: '1 livre chez toi' })).toBeVisible();
  await page.getByRole('link', { name: /Un mariage réussi/ }).click();
  await expect(page.getByText('Page 58 sur 66')).toBeVisible();
  await page.getByRole('link', { name: /Synthèse et enseignement/ }).click();
  await page.getByLabel('En une phrase').fill('Le mari aime le premier.');
  await page.getByLabel('Idée 1').fill('La décision précède le sentiment.');
  await page.getByRole('button', { name: 'Garder ma synthèse' }).click();
  await page.getByRole('link', { name: /Synthèse et enseignement/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Enseigne-le.' })).toBeVisible();
  await expect(page.getByText('Le mari aime le premier.').first()).toBeVisible();
  await page.getByRole('button', { name: 'Répéter' }).click();
  await expect(page.getByRole('timer')).toHaveText(/[45]:/);

  // Cahier (l'ancienne adresse y mène) et fil.
  await page.goto('/lire/carnet');
  await expect(page).toHaveURL(/\/lire\/cahier/);
  await expect(page.getByText('Aimer est d’abord une décision.')).toBeVisible();
  await page.getByRole('button', { name: 'À vivre', exact: true }).click();
  await expect(page.getByText('Aimer est d’abord une décision.')).toBeHidden();
  await page.getByRole('button', { name: 'Tout', exact: true }).click();
  await page.getByRole('button', { name: /Fidélité/ }).last().click();
  await expect(page.getByRole('button', { name: 'Fil : Fidélité ✕' })).toBeVisible();

  await page.goto('/lire/projet/nouveau');
  await page.getByLabel('Nom du projet').fill('La prière');
  await page.getByLabel('Sur combien de semaines').fill('2');
  await page.getByRole('button', { name: 'Créer le projet' }).click();
  await page.getByRole('button', { name: 'Choisir le livre 1' }).click();
  await page.getByLabel('Un nouveau titre').fill('La pratique de l’intercession');
  await page.getByRole('button', { name: 'Mettre ce livre' }).click();
  await page.getByRole('link', { name: 'Projets' }).click();
  await expect(page.getByText('Défi · semaine 1 sur 12')).toBeVisible();
  await page.getByRole('link', { name: /La prière : 0 sur 6/ }).click();
  await page.getByRole('button', { name: 'Lire ce livre' }).click();
  await expect(page).toHaveURL(/\/lire\/seance/);
  await page.getByRole('button', { name: 'Annuler la séance' }).click();
  await page.getByRole('button', { name: 'Toucher encore pour annuler la séance' }).click();

  await page.goto('/lire/moi');
  await expect(page).toHaveURL(/\/lire\/parcours/);
  await expect(page.getByRole('heading', { level: 1, name: '0 livre lu' })).toBeVisible();
  await expect(page.getByText('13', { exact: true }).first()).toBeVisible();
});

/** Change d'écran sans recharger (un rechargement dans la milliseconde couperait l'écriture locale en cours). */
const va = (page: Page, chemin: string) => page.evaluate((c) => { history.pushState(null, '', c); dispatchEvent(new PopStateEvent('popstate')); }, chemin);

test('l’accueil : la journée, ce qui est fait par projet, puis le mois et sa complétude', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-15T14:00:00-05:00'));
  await page.goto('/lire');
  // Rien de fixé ni de fait : on le dit.
  await expect(page.getByRole('link', { name: /^Ma lecture : aujourd’hui 0 min/ })).toContainText('Rien lu aujourd’hui');
  await expect(page.getByRole('link', { name: /^Aucun projet de lecture en cours/ })).toBeVisible();
  await expect(page.getByText('0 jour lu sur 15')).toBeVisible();
  await expect(page.getByText('Aucun projet de lecture en janvier.')).toBeVisible();

  // La règle, un projet avec son livre, et un livre hors projet.
  await va(page, '/lire/regle');
  await page.getByLabel('Minutes par jour').fill('30');
  await page.getByRole('button', { name: 'C’est ma règle' }).click();
  await va(page, '/lire/ajouter');
  await page.getByLabel('Titre').fill('La prière efficace');
  await page.getByLabel('Pages au total').fill('100');
  await page.getByRole('button', { name: 'Ajouter et le lire' }).click();
  await va(page, '/lire/projet/nouveau');
  await page.getByLabel('Nom du projet').fill('La prière');
  await page.getByLabel('Début').fill('2027-01-01');
  await page.getByLabel('Sur combien de semaines').fill('2');
  await page.getByRole('button', { name: 'Créer le projet' }).click();
  await page.getByRole('button', { name: 'Choisir le livre 1' }).click();
  await page.getByRole('dialog').getByRole('button', { name: /La prière efficace/ }).click();
  await va(page, '/lire');
  await page.getByRole('button', { name: /^Reprendre|^Commencer à lire/ }).click();
  await page.getByRole('button', { name: 'J’ai fini' }).click();
  await page.getByLabel('Page atteinte').fill('25');
  await page.getByLabel('Temps lu (minutes)').fill('35');
  await page.getByRole('button', { name: 'C’est ma page' }).click();
  await va(page, '/lire');

  // 1. la journée, 2. chaque projet aujourd'hui, 3. le mois : dans cet ordre.
  const journee = page.getByRole('link', { name: /^Ma lecture : aujourd’hui 35 min sur 30 min, 25 pages/ });
  await expect(journee).toContainText('✓ Objectif atteint');
  const fait = page.getByRole('region', { name: 'Fait aujourd’hui' });
  await expect(fait.getByRole('link', { name: /^30 minutes par jour : 35 min aujourd’hui/ })).toBeVisible();
  await expect(fait.getByRole('link', { name: 'La prière : 25 pages aujourd’hui. La prière efficace · p. 25/100' })).toBeVisible();
  const mois = page.getByRole('region', { name: 'Le mois' });
  await expect(mois.getByRole('heading', { name: 'Janvier 2027' })).toBeVisible();
  await expect(mois.getByText('25 pages · 1 jour lu sur 15')).toBeVisible();
  // La règle : 35 min sur 31 jours à 30 min. Le projet : deux livres attendus (14 et 28), le premier au quart.
  await expect(mois.getByRole('link', { name: '30 minutes par jour, janvier : 3 %, 35 min sur 15 h 30' })).toBeVisible();
  await expect(mois.getByRole('link', { name: 'La prière, janvier : 12 %, 0 sur 2 livres finis' })).toBeVisible();
  await mois.getByRole('link', { name: 'vendredi 15 janvier : 35 min · 25 pages, objectif atteint' }).click();
  await expect(mois.getByRole('status')).toContainText('La prière efficace 25 p');
  await expect(page).toHaveURL(/\/lire$/);
  const y = async (l: ReturnType<Page['locator']>) => (await l.boundingBox())!.y;
  expect(await y(journee)).toBeLessThan(await y(fait));
  expect(await y(fait)).toBeLessThan(await y(mois));
  expect(await y(mois)).toBeLessThan(await y(page.getByRole('region', { name: 'Mon livre' })));
});

test('l’accueil montre aussi un sous-projet de Luther Life rangé sous « LLC »', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-15T14:00:00-05:00'));
  await page.goto('/projets/nouveau-sous-projet');
  await page.getByRole('button', { name: 'Partir de zéro' }).click();
  await page.getByLabel('Nom du sous-projet').fill('Lire chaque soir');
  await page.getByRole('button', { name: /^Projet/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: /LLC/ }).click();
  await page.getByRole('button', { name: 'Temps', exact: true }).click();
  await page.getByRole('button', { name: 'Créer le sous-projet' }).click();
  await expect(page).toHaveURL(/\/projets\/sous-projet\//);
  await va(page, '/lire');
  // Sans règle, son objectif par jour devient celui de la journée.
  await expect(page.getByRole('link', { name: /^Ma lecture : aujourd’hui 0 min sur / })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Fait aujourd’hui' }).getByRole('link', { name: /^Lire chaque soir : rien aujourd’hui/ })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Le mois' }).getByRole('link', { name: /^Lire chaque soir, janvier : 0 %/ })).toBeVisible();
});

test('un objectif libre : 5 livres par semaine, puis 50 pages par jour', async ({ page }) => {
  await page.goto('/lire/projet/nouveau');
  await page.getByLabel('Nom du projet').fill('Cinq par semaine');
  await page.getByLabel('Mon objectif').fill('5');
  await expect(page.getByText('5 livres par semaine · 6 livres')).toBeVisible();
  await page.getByRole('button', { name: 'Créer le projet' }).click();
  await expect(page.getByText('livres / semaine')).toBeVisible();

  await va(page, '/lire/projet/nouveau');
  await page.getByLabel('Nom du projet').fill('Cinquante pages');
  await page.getByRole('button', { name: 'Pages', exact: true }).click();
  await page.getByLabel('Mon objectif').fill('50');
  await page.getByRole('button', { name: 'Par jour' }).click();
  await page.getByRole('button', { name: 'Créer le projet' }).click();
  await expect(page.getByText('page aujourd’hui')).toBeVisible();
  await expect(page.getByText('50 pages par jour')).toBeVisible();
  await va(page, '/lire/projets');
  await expect(page.getByRole('link', { name: /Cinquante pages/ })).toContainText('0 / 50 pages aujourd’hui');
  await va(page, '/lire');
  await expect(page.getByRole('region', { name: 'Fait aujourd’hui' }).getByRole('link', { name: /Cinquante pages/ })).toContainText('0 / 50 pages');
  await expect(page.getByRole('region', { name: 'Le mois' }).getByRole('link', { name: /Cinquante pages/ })).toBeVisible();
});
