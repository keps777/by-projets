import { expect, test } from '@playwright/test';

test('Rapports : le ▶ du point BR (lecture de la Bible) démarre le chrono et ouvre la Bible en Darby', async ({ page }) => {
  await page.goto('/rapports');
  await page.getByRole('button', { name: 'Lancer un chrono pour BR' }).click();
  await expect(page).toHaveURL(/\/bible/);
  await expect(page.getByRole('button', { name: /Version : Darby/ })).toBeVisible();
});
