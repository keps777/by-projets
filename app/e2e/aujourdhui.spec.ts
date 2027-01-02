import { expect, test, type Page } from '@playwright/test';

const va = (page: Page, chemin: string) => page.evaluate((c) => { history.pushState(null, '', c); dispatchEvent(new PopStateEvent('popstate')); }, chemin);

test.use({ viewport: { width: 440, height: 956 } });

test('aujourd’hui : liste numérotée par points, ajout d’une tâche, temps à la main', async ({ page }) => {
  await page.goto('/aujourdhui');
  await expect(page.getByText('Rien de prévu aujourd’hui')).toBeVisible();

  for (const [titre, priorite] of [['Ranger le bureau', 'Basse'], ['Rapport à rendre', 'Critique']]) {
    await page.getByRole('button', { name: 'Ajouter une tâche' }).click();
    const volet = page.getByRole('dialog', { name: 'Nouvelle tâche' });
    await volet.getByLabel('Quoi').fill(titre);
    await volet.getByRole('group', { name: 'Priorité' }).getByRole('button', { name: priorite }).click();
    await volet.getByRole('button', { name: /^Ajouter · \d+ points/ }).click();
    await expect(volet).toBeHidden();
  }

  const liste = page.getByRole('list', { name: 'À faire' }).getByRole('button');
  await expect(liste).toHaveCount(2);
  await expect(liste.first()).toHaveAccessibleName(/^1\. Rapport à rendre/);
  await expect(liste.nth(1)).toHaveAccessibleName(/^2\. Ranger le bureau.*0 min sur 30 min/);

  await liste.nth(1).click();
  const fiche = page.getByRole('dialog', { name: 'Ranger le bureau' });
  await fiche.getByRole('button', { name: '+15 min' }).click();
  await expect(fiche.getByText('15 min sur 30 min')).toBeVisible();
  await fiche.getByRole('button', { name: '+15 min' }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('list', { name: 'Faites' }).getByRole('button')).toHaveAccessibleName(/Ranger le bureau/);
  await expect(page.getByRole('region', { name: 'Temps du jour' })).toContainText('30 min sur 24 h');
});
