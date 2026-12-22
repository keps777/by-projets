import { expect, test } from '@playwright/test';

// « Winning Muslim » (spec §30) : un ami, la prière, une question, la rencontre notée, les prénoms masqués, l'entraînement.
test('de la table vide à la rencontre notée', async ({ page }) => {
  await page.goto('/winning-muslim');
  await expect(page.getByRole('heading', { name: 'Pour qui prier ?' })).toBeVisible();

  await page.getByRole('button', { name: '+ Un ami' }).click();
  const feuille = page.getByRole('dialog');
  await feuille.getByLabel('Prénom').fill('Sami');
  await feuille.getByLabel('Prochain pas').fill('Thé avec Sami');
  await feuille.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByRole('heading', { name: 'Prie pour Sami.' })).toBeVisible();
  await page.getByRole('button', { name: 'J’ai prié' }).click();
  await expect(page.getByRole('heading', { name: 'Tu as prié.' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Sami, voir son chemin' })).toContainText('1er jour');

  // Une question posée : la réponse, puis la rencontre notée.
  await page.getByRole('button', { name: 'Je suis avec quelqu’un' }).click();
  await page.getByRole('button', { name: 'Mort sur la croix ?' }).click();
  await expect(page.getByRole('heading', { name: 'Mort sur la croix ?' })).toBeVisible();
  await expect(page.getByText('Personne ne me l’ôte', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Noter la rencontre' }).click();
  await feuille.getByRole('button', { name: 'Sami' }).click();
  await feuille.getByLabel('Ce que tu retiens').fill('Sami a écouté jusqu’au bout.');
  await feuille.getByLabel('Prochain pas').fill('Lire Luc');
  await feuille.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(feuille).toBeHidden();

  await page.goto('/winning-muslim/cahier');
  await expect(page.getByText('Sami a écouté jusqu’au bout.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'La croix : 1' })).toBeVisible();

  // Les prénoms se masquent, et le réglage tient au rechargement.
  await page.getByRole('button', { name: 'Masquer les prénoms' }).click();
  await expect(page.getByText('••• a écouté jusqu’au bout.')).toBeVisible();
  await page.reload();
  await expect(page.getByText('••• a écouté jusqu’au bout.')).toBeVisible();
  await page.getByRole('link', { name: 'Projets' }).click();
  await expect(page.getByRole('link', { name: /Ami 1/ })).toBeVisible();
  await expect(page.getByText('Sami')).toHaveCount(0);
  await page.getByRole('button', { name: 'Afficher les prénoms' }).click();

  // Le chemin : le pas fait, puis le suivant.
  await page.getByRole('link', { name: /Sami/ }).click();
  await expect(page.getByRole('heading', { name: 'Sami' })).toBeVisible();
  await expect(page.getByRole('img', { name: 'Pas en cours : Lire Luc' })).toContainText('Thé avec Sami');

  // Un projet : créé, avancé, puis supprimé.
  await page.goto('/winning-muslim/projets');
  await page.getByRole('button', { name: 'Nouveau projet' }).click();
  await feuille.getByLabel('Le projet').fill('Lire Luc ensemble');
  await feuille.getByLabel('Étapes (facultatif)').fill('24');
  await feuille.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByRole('button', { name: 'Une étape de plus : Lire Luc ensemble' }).click();
  await expect(page.getByText('1 / 24')).toBeVisible();
  await page.getByRole('button', { name: /^Lire Luc ensemble/ }).click();
  await feuille.getByRole('button', { name: 'Supprimer le projet' }).click();
  await feuille.getByRole('button', { name: 'Confirmer la suppression' }).click();
  await expect(page.getByText('Aucun projet.', { exact: false })).toBeVisible();

  // Entraînement : la bonne réponse fait monter la question d'un cran.
  await page.goto('/winning-muslim/exercice/croix');
  await expect(page.getByText('Entraînement · 1 sur 5')).toBeVisible();
  await page.getByRole('button', { name: /Qu’est-ce qui te rend cela important|Tu as raison de trouver cela choquant/ }).click();
  await expect(page.getByRole('button', { name: 'Suivant' })).toBeEnabled();
  await page.goto('/winning-muslim/parcours');
  await expect(page.getByRole('link', { name: 'Croix : 1 sur 3, m’entraîner' })).toBeVisible();
  await expect(page.getByText('jour de prière')).toBeVisible();

  // Retirer l'ami : la table redevient vide, la note reste.
  await page.goto('/winning-muslim/projets');
  await page.getByRole('link', { name: /Sami/ }).click();
  await page.getByRole('button', { name: 'Modifier' }).click();
  await feuille.getByRole('button', { name: 'Retirer de ma table' }).click();
  await feuille.getByRole('button', { name: 'Confirmer : retirer pour de bon' }).click();
  await expect(page.getByText('Ta table est libre.', { exact: false })).toBeVisible();

  // Les fiches ne paraissent pas dans le Carnet de Luther Life.
  await page.goto('/carnet');
  await expect(page.getByRole('heading').first()).toBeVisible();
  await expect(page.getByText('a écouté jusqu’au bout', { exact: false })).toHaveCount(0);
});

test('l’Évangile et un verset en grand', async ({ page }) => {
  await page.goto('/winning-muslim/direct');
  await page.getByRole('searchbox', { name: 'Chercher une question' }).fill('marie');
  await expect(page.getByRole('link', { name: 'Trois dieux ?' })).toBeVisible();
  await page.getByRole('button', { name: 'L’Évangile en 3 minutes' }).click();
  await expect(page.getByRole('heading', { name: 'La bonne nouvelle' })).toBeVisible();
  await page.goto('/winning-muslim/montrer/parole');
  await expect(page.getByText('Au commencement était la Parole', { exact: false })).toBeVisible();
});
