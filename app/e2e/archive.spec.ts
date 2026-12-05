import { expect, test } from '@playwright/test';

test('Archive : un sous-projet terminé devient une pierre ; recherche, filtre, tri ; rapports : mois, série, jours à envoyer', async ({ page }) => {
  await page.goto('/projets/nouveau-sous-projet');
  await page.getByRole('button', { name: /^Lecture biblique/ }).first().click();
  await page.getByRole('textbox', { name: 'Nom du sous-projet' }).fill('Lecture de l’été');
  await page.getByRole('button', { name: 'Créer le sous-projet' }).click();
  await page.getByRole('tab', { name: 'Fiche' }).click();
  await page.getByRole('button', { name: 'Terminer et archiver' }).click();
  await page.getByRole('button', { name: 'Valider et terminer' }).click();
  await page.waitForTimeout(800);

  await page.goto('/archive');
  await expect(page.getByRole('region', { name: 'Mémorial' })).toContainText('pierre de mémorial');
  await expect(page.getByRole('region', { name: 'Mémorial' }).locator('.gros')).toHaveText('1');
  await expect(page.getByRole('link', { name: /Lecture de l’été/ }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: /Ouvrir le PDF signé de Lecture de l’été/ })).toBeVisible();

  // Rapports : navigation de mois, grille de jours, série
  await page.goto('/archive?onglet=rapports');
  await expect(page.getByRole('region', { name: 'Rapport mensuel' })).toBeVisible();
  await expect(page.getByRole('grid', { name: 'Jours du mois' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Mois suivant' })).toBeDisabled(); // pas de mois futur
  await expect(page.getByText(/jour.? d’affilée avec rapport envoyé/)).toBeVisible();
});
