import { expect, test } from '@playwright/test';

test('Winning : répondre, montrer, offrir, noter, puis retrouver au cahier et au parcours', async ({ page }) => {
  await page.goto('/winning');
  await expect(page.getByRole('heading', { level: 1, name: /Morts dans le monde aujourd’hui/ })).toBeVisible();
  await expect(page.getByTestId('deces')).toHaveText(/^\d/);
  await expect(page.getByText(/Estimation d’après l’ONU/)).toBeVisible();
  await expect(page.getByTestId('objectif')).toHaveText('0 / 1');

  // Un lieu où semer.
  await page.getByRole('link', { name: 'Projets' }).click();
  await page.getByRole('button', { name: 'Nouveau projet' }).click();
  await page.getByLabel('Lieu ou groupe').fill('Campus');
  await page.getByLabel('Objectif').fill('4');
  await page.getByRole('button', { name: 'Garder' }).click();
  await expect(page.getByRole('button', { name: /Campus 0 conversation sur 4/ })).toBeVisible();

  // Avec quelqu'un : une réponse en deux gestes.
  await page.getByRole('link', { name: 'Aujourd’hui' }).click();
  await page.getByRole('button', { name: 'Je suis avec quelqu’un' }).click();
  await page.getByRole('link', { name: 'Je suis quelqu’un de bien' }).click();
  await page.getByRole('button', { name: 'Étape suivante' }).click();
  await expect(page.getByTestId('a-dire')).toHaveText('« As-tu déjà menti, même un peu ? »');
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Étape suivante' }).click();
  await page.getByRole('button', { name: 'Montrer le pont' }).click();

  // Le pont, puis de quoi lire.
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Suivant' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Et toi ?' })).toBeVisible();
  await page.getByRole('button', { name: 'Laisser quelque chose à lire' }).click();
  await expect(page.getByRole('img', { name: 'Code à scanner : Évangile de Jean' })).toBeVisible();
  await page.getByRole('button', { name: /Une vidéo/ }).click();
  await expect(page.getByRole('button', { name: 'C’est donné, je note' })).toBeDisabled();
  await page.getByRole('button', { name: 'Ajouter le lien' }).click();
  await page.getByLabel('Lien ou adresse').fill('exemple.org/video');
  await page.getByRole('button', { name: 'Garder' }).click();
  await expect(page.getByRole('img', { name: 'Code à scanner : Une vidéo' })).toBeVisible();
  await page.getByRole('button', { name: /Évangile de Jean/ }).click();
  await page.getByRole('button', { name: 'C’est donné, je note' }).click();

  // Noter : prénom et prochaine étape.
  await page.getByRole('button', { name: 'A cru' }).click();
  await page.getByLabel('Prénom seulement').fill('Alex');
  await page.getByRole('button', { name: 'Revoir', exact: true }).click();
  const demain = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto' }).format(new Date(Date.now() + 86_400_000));
  await page.getByLabel('Quand').fill(demain);
  await page.getByRole('button', { name: 'Campus' }).click();
  await page.getByRole('button', { name: 'Garder dans mon cahier' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Alex' })).toBeVisible();
  await expect(page.getByText('Évangile de Jean : donné')).toBeVisible();

  // Tenir le pas suivant.
  await page.getByRole('button', { name: 'Marquer comme fait : Revoir' }).click();
  await expect(page.getByRole('button', { name: 'Marquer comme fait : Revoir' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Modifier' }).click();
  await page.getByLabel('Prénom seulement').fill('Alexis');
  await page.getByRole('dialog').getByLabel('Prochaine étape').fill('Prier');
  await page.getByRole('button', { name: 'Garder' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Alexis' })).toBeVisible();

  // Tout est là après rechargement.
  await page.goto('/winning');
  await expect(page.getByTestId('objectif')).toHaveText('1 / 1');
  await page.getByRole('link', { name: 'Parcours' }).click();
  await expect(page.getByTestId('graines')).toHaveText('1');
  await expect(page.getByTestId('decisions')).toHaveText('1');

  // S'entraîner.
  await page.getByRole('button', { name: 'M’entraîner' }).click();
  await expect(page.getByRole('button', { name: 'Valider' })).toBeDisabled();
  await page.getByRole('button', { name: /Bon par rapport à quoi/ }).click();
  await page.getByRole('button', { name: 'Valider' }).click();
  await expect(page.getByRole('status')).toContainText('Oui.');

  // Corriger puis retirer.
  await page.getByRole('link', { name: 'Parcours' }).click();
  await page.getByRole('button', { name: /A cru/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Semé' }).click();
  await expect(page.getByTestId('decisions')).toHaveText('0');
  await page.getByRole('button', { name: /Retirer cette conversation/ }).click();
  await expect(page.getByTestId('graines')).toHaveText('0');
  await page.getByRole('link', { name: 'Cahier' }).click();
  await page.getByRole('link', { name: /Alexis/ }).click();
  await page.getByRole('button', { name: 'Modifier' }).click();
  await page.getByRole('button', { name: 'Retirer du cahier' }).click();
  await page.getByRole('button', { name: 'Effacer Alexis' }).click();
  await expect(page.getByText(/Personne pour l’instant/)).toBeVisible();
});
