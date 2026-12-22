import { expect, test } from '@playwright/test';

test('Jeûner : prévoir un chemin, prier, écrire, rompre, rendre grâce', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-22T11:40:00-05:00'));
  await page.goto('/jeuner');
  await expect(page.getByRole('heading', { level: 1, name: 'Cherche Dieu dans le jeûne' })).toBeVisible();
  await page.getByRole('button', { name: 'Prévoir mon premier jeûne' }).click();

  await page.getByLabel('Ton intention').fill('La sagesse pour mes choix');
  await page.getByRole('button', { name: 'Jusqu’à 18 h' }).click();
  await page.getByRole('button', { name: 'Aujourd’hui' }).click();
  await page.getByRole('button', { name: 'Chaque semaine' }).click();
  await page.getByLabel('Nombre de jours').selectOption('5');
  await page.getByRole('button', { name: 'Avec d’autres' }).click();
  await page.getByLabel('Prénoms').fill('Paul et Sarah');
  await expect(page.getByText('Malade, enceinte ou sous traitement')).toBeVisible();
  await page.getByRole('button', { name: 'Prévoir ce jeûne' }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'La sagesse pour mes choix' })).toBeVisible();
  await expect(page.getByText('5 mardis · de 6 h à 18 h · eau permise')).toBeVisible();
  await page.getByRole('button', { name: /^Demander,/ }).click();
  await page.getByLabel('Nom de l’étape').fill('Chercher');
  await page.getByLabel('Nom de l’étape').blur();
  await expect(page.getByRole('button', { name: /^Chercher,/ })).toBeVisible();

  // Aujourd'hui, prier, écrire.
  await page.getByRole('link', { name: 'Aujourd’hui', exact: true }).click();
  await expect(page.getByText('prière de midi · dans 20 min')).toBeVisible();
  await page.getByRole('button', { name: 'Prier maintenant' }).click();
  await expect(page.getByRole('heading', { name: 'Lis' })).toBeVisible();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await expect(page.getByRole('heading', { name: 'Demande' })).toBeVisible();
  await page.getByRole('button', { name: 'Amen' }).click();
  await page.getByLabel('Ton texte').fill('Demande avant de choisir.');
  await page.getByRole('button', { name: 'Garder dans le cahier' }).click();
  await expect(page.getByRole('link', { name: /Demande avant de choisir/ })).toBeVisible();

  // Un seul jeûne par jour.
  await page.goto('/jeuner/prevoir');
  await page.getByLabel('Ton intention').fill('Autre chose');
  await page.getByRole('button', { name: 'Aujourd’hui' }).click();
  await expect(page.getByRole('alert')).toContainText('Un seul par jour');
  await expect(page.getByRole('button', { name: 'Prévoir ce jeûne' })).toBeDisabled();

  // Le soir : rompre en douceur, puis dire merci.
  await page.clock.setFixedTime(new Date('2026-12-22T18:05:00-05:00'));
  await page.goto('/jeuner');
  await page.getByRole('button', { name: 'Rompre en douceur' }).click();
  await expect(page.getByText('Louez l’Éternel, car il est bon')).toBeVisible();
  await page.getByRole('button', { name: 'J’ai rompu le jeûne' }).click();
  await page.getByLabel('Ton texte').fill('Merci pour cette journée.');
  await page.getByRole('button', { name: 'Garder dans le cahier' }).click();
  await page.getByRole('link', { name: 'Aujourd’hui', exact: true }).click();
  await expect(page.getByText('jeûne rompu à 18 h 05')).toBeVisible();

  // Corriger puis supprimer un mot du cahier.
  await page.getByRole('link', { name: 'Cahier', exact: true }).click();
  await page.getByRole('link', { name: /Demande avant de choisir/ }).click();
  await page.getByRole('button', { name: 'Supprimer' }).click();
  await page.getByRole('button', { name: 'Confirmer la suppression' }).click();
  await expect(page.getByText('Demande avant de choisir.')).toHaveCount(0);

  // Exaucé, parcours, puis suppression du projet.
  await page.getByRole('link', { name: 'Projets', exact: true }).click();
  await page.getByRole('link', { name: /La sagesse pour mes choix/ }).click();
  await page.getByRole('button', { name: 'Prière exaucée' }).click();
  await page.getByLabel('Ce que Dieu a fait').fill('La paix est venue.');
  await page.getByRole('button', { name: 'Marquer exaucée' }).click();
  await expect(page.getByText('Exaucée le 22 décembre')).toBeVisible();
  await page.getByRole('link', { name: 'Parcours', exact: true }).click();
  await expect(page.getByRole('img', { name: 'Ton année : 1 semaine de jeûne, 1 prière exaucée' })).toBeVisible();
  await page.getByRole('link', { name: /La paix est venue/ }).click();
  await page.getByRole('link', { name: 'Modifier' }).click();
  await page.getByLabel('Ton intention').fill('La sagesse');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'La sagesse' })).toBeVisible();
  await page.getByRole('button', { name: 'Supprimer' }).click();
  await page.getByRole('button', { name: 'Confirmer la suppression' }).click();
  await expect(page.getByText('Rien encore.')).toBeVisible();
});
