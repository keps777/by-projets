import { expect, test, type Page } from '@playwright/test';

/** Change d'écran sans recharger (un rechargement dans la milliseconde couperait l'écriture locale en cours). */
const va = (page: Page, chemin: string) => page.evaluate((c) => { history.pushState(null, '', c); dispatchEvent(new PopStateEvent('popstate')); }, chemin);

// Un PNG d'un point, pour la photo d'une note.
const PHOTO = { name: 'page.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64') };

async function ajouterLivre(page: Page, titre: string, total: string): Promise<void> {
  await page.getByRole('button', { name: 'Ajouter un livre' }).click();
  await page.getByLabel('Titre').fill(titre);
  await page.getByLabel('Pages au total').fill(total);
  await page.getByRole('button', { name: 'Ajouter', exact: true }).click();
}

test('Dévorer : un livre, une séance, ma page, et le rapport le voit', async ({ page }) => {
  await page.goto('/lire');
  await expect(page.getByText('Aucun livre en cours.')).toBeVisible();
  await ajouterLivre(page, 'La prière efficace', '100');

  const livre = page.getByRole('article', { name: 'La prière efficace' });
  await expect(livre).toContainText('page 0 sur 100');
  await livre.getByRole('button', { name: 'Lire' }).click();
  await expect(page).toHaveURL(/\/lire\/seance/);
  await page.waitForTimeout(1100);
  await page.reload();
  await expect(page.getByRole('timer')).not.toHaveText('00:00');
  await page.getByRole('button', { name: 'J’ai fini' }).click();
  await page.getByLabel('Page atteinte').fill('25');
  await page.getByLabel('Temps lu (minutes)').fill('20');
  await page.getByRole('button', { name: 'C’est ma page' }).click();
  await expect(page).toHaveURL(/\/lire$/);
  await expect(livre).toContainText('page 25 sur 100');
  await expect(page.getByText('Aujourd’hui : 25 pages · 20 min')).toBeVisible();

  // Sans chrono : j'en suis à la page 30.
  await livre.getByRole('button', { name: 'Ma page' }).click();
  const fiche = page.getByRole('dialog', { name: 'La prière efficace' });
  await fiche.getByLabel('Ma page').fill('30');
  await fiche.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(livre).toContainText('page 30 sur 100');

  await va(page, '/rapports');
  await expect(page.getByText(/30\/100p/)).toBeVisible();

  // Fini : il rejoint les livres finis.
  await va(page, '/lire');
  await livre.getByRole('button', { name: 'Ma page' }).click();
  await fiche.getByRole('button', { name: 'J’ai fini ce livre' }).click();
  await expect(page.getByText('Livres finis · 1')).toBeVisible();
});

test('noter avec une photo, la retrouver, la corriger', async ({ page }) => {
  await page.goto('/lire');
  await ajouterLivre(page, 'La prière efficace', '100');
  await page.getByRole('article', { name: 'La prière efficace' }).getByRole('button', { name: 'Noter' }).click();
  await expect(page.getByRole('button', { name: 'Garder' })).toBeDisabled();
  await page.getByLabel('Choisir des photos').setInputFiles(PHOTO);
  await expect(page.getByRole('img', { name: 'Jointe à la note' })).toBeVisible();
  await page.getByLabel('Texte de la note').fill('La persévérance d’Élie.');
  await page.getByLabel('Page de la note').fill('12');
  await page.getByRole('button', { name: 'Garder' }).click();

  await page.getByRole('link', { name: 'Mes notes' }).click();
  const note = page.getByRole('button', { name: /La prière efficace · p\. 12/ });
  await expect(note).toContainText('La persévérance d’Élie.');
  await expect(note.getByRole('img', { name: 'Jointe à la note' })).toBeVisible();
  await page.reload();
  await expect(note.getByRole('img', { name: 'Jointe à la note' })).toBeVisible();
  await note.click();
  const volet = page.getByRole('dialog', { name: 'La note' });
  await volet.getByRole('button', { name: 'Retirer la photo 1' }).click();
  await volet.getByLabel('Texte de la note').fill('Élie pria sept fois.');
  await volet.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByRole('button', { name: /p\. 12/ })).toContainText('Élie pria sept fois.');
  await expect(page.getByRole('img', { name: 'Jointe à la note' })).toHaveCount(0);

  // Les anciennes adresses mènent aux écrans gardés.
  await page.goto('/lire/cahier');
  await expect(page).toHaveURL(/\/lire\/notes/);
  await page.goto('/lire/parcours');
  await expect(page).toHaveURL(/\/lire$/);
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
  await expect(page.getByText('50 pages par jour')).toBeVisible();
  await page.getByRole('button', { name: 'Choisir le livre 1' }).first().click();
  await page.getByLabel('Un nouveau titre').fill('La pratique de l’intercession');
  await page.getByRole('button', { name: 'Mettre ce livre' }).click();

  await va(page, '/lire');
  await expect(page.getByRole('link', { name: /Cinquante pages : 0 \/ 50 pages aujourd’hui/ })).toBeVisible();
  await page.getByText('À lire · 1').click();
  await page.getByRole('button', { name: 'Commencer La pratique de l’intercession' }).click();
  await expect(page.getByRole('article', { name: 'La pratique de l’intercession' })).toBeVisible();
});
