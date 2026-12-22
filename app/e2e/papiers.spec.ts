import { expect, test } from '@playwright/test';

test('Mes papiers : ranger un document, préparer son renouvellement, le retrouver', async ({ page }) => {
  await page.goto('/papiers');
  await expect(page.getByRole('heading', { level: 1, name: 'Rien n’expire par surprise.' })).toBeVisible();
  await page.getByRole('button', { name: 'Ajouter mon premier papier' }).click();

  // Aucun numéro : le champ libre le refuse.
  await expect(page.getByLabel('Nom')).toHaveValue('Passeport');
  await page.getByLabel('Expire le').fill('2031-06-14');
  await page.getByLabel('Où est l’original').fill('AB123456');
  await page.getByRole('button', { name: 'Ranger ce papier' }).click();
  await expect(page.getByRole('alert')).toContainText('numéro');
  await page.getByLabel('Où est l’original').fill('Classeur bleu');
  await page.getByRole('button', { name: 'Ranger ce papier' }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'Passeport' })).toBeVisible();
  await expect(page.getByText('Classeur bleu')).toBeVisible();
  await page.getByRole('button', { name: 'Ajouter à l’historique' }).click();
  await page.getByLabel('Ce qui s’est passé').fill('Original rangé.');
  await page.getByRole('button', { name: 'Garder la ligne' }).click();
  await expect(page.getByText('Original rangé.')).toBeVisible();

  // Le chemin.
  await page.getByRole('button', { name: 'Renouveler' }).click();
  await page.getByRole('button', { name: 'Partir d’un exemple' }).click();
  await page.getByRole('button', { name: /^C’est fait : Vérifier les règles/ }).click();
  await expect(page.getByRole('button', { name: /^C’est fait : Réunir les pièces/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: /^Décocher : Vérifier les règles/ })).toBeVisible();

  // Nouveau document reçu.
  await page.getByRole('button', { name: 'J’ai déjà reçu le nouveau' }).click();
  await page.getByLabel('Nouvelle échéance').fill('2041-06-14');
  await page.getByRole('button', { name: 'Noter le nouveau document' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Nouvelle échéance' })).toContainText('14 juin 2041');

  await page.goto('/papiers');
  await expect(page.getByRole('heading', { level: 1, name: 'Ton passeport' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Préparer mon passeport' })).toBeVisible();
  await page.getByRole('link', { name: 'Parcours' }).click();
  await expect(page.getByRole('heading', { level: 1, name: '2 dates, dans l’ordre' })).toBeVisible();

  // Supprimer, avec confirmation.
  await page.getByRole('link', { name: 'Papiers', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: '1 papier' })).toBeVisible();
  await page.getByRole('link', { name: /Passeport/ }).click();
  await expect(page.getByText('Renouvelé. Ancienne échéance : 14 juin 2031.')).toBeVisible();
  await page.getByRole('button', { name: 'Supprimer ce papier' }).click();
  await page.getByRole('button', { name: 'Oui, supprimer' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Aucun papier' })).toBeVisible();
});
