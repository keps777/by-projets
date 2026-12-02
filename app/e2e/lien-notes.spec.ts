import { expect, test } from '@playwright/test';

test('Tâche : lien cliquable et notes, affichés dans la fiche du bloc ; durée précise', async ({ page }) => {
  await page.goto('/tache/nouvelle?sans-projet=1&heure=840');
  await page.getByLabel('Titre de la tâche').fill('Enseignement de ZTF');
  await page.getByLabel('Durée : heures').selectOption('1'); await page.getByLabel('Durée : minutes').selectOption('52');
  await expect(page.locator('.fin-heure')).toHaveText('14:00 – 15:52');
  await page.getByLabel('Lien de la tâche').fill('zoom.us/j/123456');
  await expect(page.getByRole('link', { name: /Tester : zoom\.us\/j\/123456/ })).toHaveAttribute('href', 'https://zoom.us/j/123456');
  await page.getByLabel('Notes de la tâche').fill('Code : 4321\nApporter la Bible');
  await page.getByRole('button', { name: 'Ajouter au Fil' }).click();
  await page.locator('.bloc').filter({ hasText: 'Enseignement de ZTF' }).locator('.ouvrir').click();
  const d = page.getByRole('dialog');
  await expect(d.getByRole('link', { name: /zoom\.us\/j\/123456/ })).toHaveAttribute('href', 'https://zoom.us/j/123456');
  await expect(d.getByRole('link', { name: /zoom\.us/ })).toHaveAttribute('target', '_blank');
  await expect(d.getByText('Apporter la Bible')).toBeVisible();
});

test('Modifier une tâche : changer la durée ne déplace pas son heure', async ({ page }) => {
  await page.goto('/tache/nouvelle?sans-projet=1&heure=1200'); // 20:00
  await page.getByLabel('Titre de la tâche').fill('Réunion du soir');
  await page.getByRole('button', { name: 'Ajouter au Fil' }).click();
  await page.locator('.bloc').filter({ hasText: 'Réunion du soir' }).locator('.ouvrir').click();
  await page.getByRole('link', { name: /Modifier la tâche/ }).click();
  await expect(page.getByLabel('Heure de début')).toHaveValue('20');
  await page.getByLabel('Durée : minutes').selectOption('50');
  await expect(page.locator('.fin-heure')).toHaveText('20:00 – 20:50');
});
