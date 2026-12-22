import { expect, test } from '@playwright/test';

test('Dévorer : ajouter un livre, lire une séance, le retrouver dans le rapport, puis la synthèse et un projet', async ({ page }) => {
  await page.goto('/lire');
  await expect(page.getByRole('heading', { level: 1, name: 'Choisis un livre.' })).toBeVisible();
  await page.getByRole('button', { name: 'Ajouter un livre' }).click();
  await page.getByLabel('Titre').fill('Un mariage réussi, chef');
  await page.getByRole('button', { name: /chef d’œuvre du mari ZTF/ }).click();
  await expect(page.getByLabel('Pages au total')).toHaveValue('66');
  await page.getByLabel('Déjà lues').fill('45');
  await page.getByRole('button', { name: 'Ajouter et le lire' }).click();

  // Reprendre : un geste.
  await expect(page.getByRole('heading', { level: 1, name: 'Reprends page 46.' })).toBeVisible();
  await page.getByRole('button', { name: 'Commencer à lire' }).click();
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
  await expect(page.getByRole('heading', { level: 1, name: 'Reprends page 59.' })).toBeVisible();
  await expect(page.getByText('20 min lues aujourd’hui')).toBeVisible();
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
