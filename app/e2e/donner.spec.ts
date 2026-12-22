import { expect, test } from '@playwright/test';

test('Donner : une personne, un besoin, un geste semé, le jardin, un projet', async ({ page }) => {
  await page.goto('/donner');
  await expect(page.getByRole('heading', { name: 'Qui bénir cette semaine ?' })).toBeVisible();

  // Rien au départ : on ajoute une personne.
  await page.getByRole('button', { name: 'Ajouter une personne' }).click();
  await page.getByLabel('Prénom', { exact: true }).fill('Paul');
  await page.getByRole('button', { name: 'Pasteur' }).click();
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByRole('heading', { name: 'Paul' })).toBeVisible();

  // Un besoin entendu, puis un geste préparé à partir de lui.
  await page.getByRole('link', { name: 'Écrire dans le cahier' }).click();
  await page.getByLabel('Ta note').fill('Personne pour déneiger samedi.');
  await page.getByRole('button', { name: 'Ranger dans le cahier' }).click();
  await page.getByRole('link', { name: 'Cahier', exact: true }).click();
  await page.getByRole('link', { name: 'En faire un geste' }).click();
  await page.getByRole('button', { name: 'Service' }).click();
  await page.getByRole('button', { name: '20 $' }).click();
  await page.getByRole('button', { name: 'Préparer ce geste' }).click();

  // Il est prévu cette semaine ou plus tard, sans montant à l'écran.
  await page.goto('/donner');
  const carte = page.getByRole('link', { name: /Rendre service à Paul/ });
  await expect(carte).toBeVisible();
  await expect(page.getByText('20 $')).toHaveCount(0);

  // Fait : semé, avec des nouvelles à prendre.
  await carte.click();
  await expect(page.getByText(/Voir ou changer le montant/)).toBeVisible();
  await page.getByRole('button', { name: 'C’est fait' }).click();
  await expect(page.getByRole('heading', { name: 'C’est semé.' })).toBeVisible();
  await page.getByRole('button', { name: 'Dans 3 jours' }).click();
  await expect(page.getByRole('button', { name: 'Dans 3 jours' })).toHaveAttribute('aria-pressed', 'true');

  // Le jardin : un geste, montant masqué jusqu'à ce qu'on le demande.
  await page.getByRole('button', { name: 'Voir mon jardin' }).click();
  await expect(page.getByTestId('total-gestes')).toHaveText('1');
  await expect(page.getByText('montant masqué')).toBeVisible();
  await expect(page.getByText('20 $')).toHaveCount(0);
  await page.getByRole('button', { name: 'Afficher ou masquer le montant' }).click();
  await expect(page.getByRole('button', { name: 'Afficher ou masquer le montant' })).toContainText('20 $');

  // Corriger puis supprimer le geste.
  await page.getByRole('link', { name: /Rendre service à Paul/ }).click();
  await page.getByLabel('Précision').fill('Déneiger l’entrée');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByRole('link', { name: /Déneiger l’entrée · Paul/ })).toBeVisible();
  await page.getByRole('link', { name: /Déneiger l’entrée · Paul/ }).click();
  await page.getByRole('button', { name: 'Supprimer ce geste' }).click();
  await page.getByRole('button', { name: 'Confirmer la suppression' }).click();
  await expect(page.getByTestId('total-gestes')).toHaveText('0');

  // Un projet : créer, compter, cocher une étape, supprimer.
  await page.getByRole('link', { name: 'Projets', exact: true }).click();
  await page.getByRole('button', { name: 'Nouveau projet' }).click();
  await page.getByLabel('Titre').fill('La table');
  await page.getByRole('button', { name: 'Des places' }).click();
  await page.getByLabel('Objectif').fill('8');
  await page.getByRole('button', { name: 'Ajouter une étape' }).click();
  await page.getByLabel('Étape 1', { exact: true }).fill('Inviter');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByRole('button', { name: 'Un de plus · Places' }).click();
  await expect(page.getByTestId('compte')).toHaveText('1 / 8');
  await page.getByRole('button', { name: 'Inviter' }).click();
  await expect(page.getByRole('button', { name: 'Inviter' })).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(page.getByTestId('compte')).toHaveText('1 / 8');
  await page.getByRole('link', { name: 'Modifier le projet' }).click();
  await page.getByRole('button', { name: 'Supprimer ce projet' }).click();
  await page.getByRole('button', { name: 'Confirmer la suppression' }).click();
  await expect(page.getByText(/crée ton premier projet/)).toBeVisible();
});
