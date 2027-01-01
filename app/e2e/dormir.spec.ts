import { expect, test, type Page } from '@playwright/test';

const a = (page: Page, iso: string) => page.clock.setFixedTime(new Date(iso));
const onglet = (page: Page, nom: string) => page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: nom, exact: true }).click();
const titre = (page: Page, nom: string) => expect(page.getByRole('heading', { level: 1, name: nom })).toBeVisible();

test('Dormir : le soir, au lit, au réveil, puis corriger et régler', async ({ page }) => {
  await a(page, '2027-01-01T21:15:00-05:00');
  await page.goto('/dormir');
  await titre(page, 'Ce soir');
  await expect(page.getByText('22:00', { exact: true })).toBeVisible();
  await expect(page.getByText('Dans 45 min')).toBeVisible();

  const geste = page.getByRole('button', { name: 'Préparer demain' });
  await geste.click();
  await expect(geste).toHaveAttribute('aria-pressed', 'true');

  // Au lit avec du retard, puis l'app rouverte au matin.
  await a(page, '2027-01-01T22:20:00-05:00');
  await page.getByRole('button', { name: 'Je vais dormir' }).click();
  await titre(page, 'Bonne nuit.');
  await a(page, '2027-01-02T05:05:00-05:00');
  await page.reload();
  await page.getByRole('button', { name: 'Je suis levé' }).click();
  await titre(page, 'Bonjour.');
  await expect(page.getByRole('status')).toHaveText('6 h 45');
  await page.getByRole('button', { name: 'Bien' }).click();
  await page.getByRole('button', { name: 'Garder' }).click();
  await titre(page, 'Ce soir');
  await expect(page.getByText('Couché 22:20 · levé 05:05')).toBeVisible();

  // Corriger l'heure du coucher : la nuit est alors tenue.
  await onglet(page, 'Nuits');
  await page.getByRole('link', { name: /22:20 → 05:05/ }).click();
  await page.getByLabel('Couché à').fill('22:05');
  await page.getByRole('button', { name: 'Garder' }).click();
  await expect(page.getByRole('link', { name: /22:05 → 05:05/ })).toBeVisible();
  await expect(page.getByText('· tenue')).toBeVisible();
  await expect(page.getByText('1 / 1')).toBeVisible();

  await onglet(page, 'Réglages');
  await page.getByRole('button', { name: 'Un quart d’heure de moins' }).click();
  await expect(page.getByText('Sous les 7 h')).toBeVisible();
  await page.getByLabel('Heure du lever').fill('05:30');
  await expect(page.getByText('Au lit à 22:45')).toBeVisible();

  // Retirer la nuit.
  await onglet(page, 'Nuits');
  await page.getByRole('link', { name: /22:05 → 05:05/ }).click();
  await page.getByRole('button', { name: 'Retirer cette nuit' }).click();
  await page.getByRole('button', { name: 'Oui, retirer cette nuit' }).click();
  await expect(page.getByText('Aucune nuit notée.')).toBeVisible();
});
