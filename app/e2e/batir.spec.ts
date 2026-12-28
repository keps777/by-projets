import { expect, test } from '@playwright/test';

// « Bâtir » (spec §36) : le prénom, une pierre, une date, une question, une promesse, un moment, puis corriger et supprimer.
test('bâtir avec une personne : du premier geste au chemin', async ({ page }) => {
  await page.goto('/batir');
  await page.getByRole('button', { name: 'Ajouter une personne' }).click();
  await page.getByLabel(/^Son nom/).fill('Alin');
  await page.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Alin et Moi' })).toBeVisible();
  const adresse = new URL(page.url()).pathname;
  await expect(page.getByText('La première pierre du mois attend.')).toBeVisible();
  await page.getByRole('button', { name: 'Modifier son prénom' }).click();
  await page.getByRole('dialog', { name: 'Son prénom' }).getByLabel(/Prénom/).fill('Aline');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByRole('heading', { name: 'Aline et Moi' })).toBeVisible();

  // La pierre du jour, annulée puis reposée.
  await page.getByRole('button', { name: 'C’est fait' }).click();
  await expect(page.getByRole('button', { name: /^Le pont : 1 pierre ce mois/ })).toBeVisible();
  await page.getByRole('button', { name: 'Annuler', exact: true }).click();
  await expect(page.getByRole('button', { name: /^Le pont : 0 pierre ce mois/ })).toBeVisible();
  await page.getByRole('button', { name: 'C’est fait' }).click();

  await page.getByRole('button', { name: 'Ajouter une date' }).click();
  const date = page.getByRole('dialog', { name: 'Une date à retenir' });
  await date.getByRole('button', { name: 'Son anniversaire' }).click();
  await date.getByLabel('Quel jour').fill('2000-03-12');
  await date.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByRole('button', { name: /Son anniversaire/ })).toBeVisible();

  // Une question : ce que j'ai entendu est gardé, la question posée pose une pierre.
  await page.getByRole('link', { name: 'Connaître' }).click();
  await expect(page.getByText('Note seulement ce qu’Aline serait d’accord que tu gardes.')).toBeVisible();
  await page.getByRole('button', { name: 'Foi' }).click();
  await expect(page.getByText('9 / 40')).toBeVisible();
  await page.getByLabel('Ce que j’ai entendu').fill('La confiance.');
  await page.getByLabel('Ma propre réponse').fill('La patience.');
  await page.getByRole('button', { name: 'Question posée' }).click();
  await expect(page.getByText('10 / 40')).toBeVisible();
  await expect(page.getByLabel('Ce que j’ai entendu')).toHaveValue('');
  await page.getByRole('button', { name: 'Tout ce que j’ai noté' }).click();
  await page.getByRole('button', { name: /Qu’est-ce que Dieu t’apprend/ }).click();
  await expect(page.getByLabel('Ce que j’ai entendu')).toHaveValue('La confiance.');
  await expect(page.getByLabel('Ma propre réponse')).toHaveValue('La patience.');

  // Une promesse : ajouter, reporter, tenir, rouvrir, corriger, supprimer.
  await page.getByRole('link', { name: 'Promesses' }).click();
  await page.getByRole('button', { name: 'Ajouter une promesse' }).click();
  const promesse = page.getByRole('dialog', { name: 'Une promesse' });
  await promesse.getByLabel(/Ce que j’ai promis/).fill('Appeler vendredi');
  await promesse.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await expect(page.getByRole('heading', { name: '0 sur 1 tenue' })).toBeVisible();
  await page.getByRole('button', { name: 'Reporter', exact: true }).click();
  await page.getByRole('button', { name: 'Demain' }).click();
  await expect(page.getByText('reportée 1 fois')).toBeVisible();
  await page.getByRole('button', { name: 'Prévenir Aline' }).click();
  await expect(page.getByRole('dialog', { name: 'Prévenir Aline' }).getByLabel('Mon message')).toHaveValue(/Appeler vendredi/);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Tenue', exact: true }).click();
  await expect(page.getByRole('heading', { name: '1 sur 1 tenue' })).toBeVisible();
  await page.getByRole('button', { name: /Appeler vendredi.*Tenue le/ }).click();
  await promesse.getByLabel(/Ce que j’ai promis/).fill('Appeler samedi');
  await promesse.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByRole('button', { name: /Appeler samedi.*Tenue le/ })).toBeVisible();

  // Un moment prévu, vécu, et ce que j'en apprends.
  await page.getByRole('link', { name: 'Moments' }).click();
  await page.getByRole('button', { name: 'Prévoir un moment' }).click();
  const forme = page.getByRole('dialog', { name: 'Un moment' });
  await forme.getByLabel('Ce qu’on fait').fill('Une longue marche');
  await forme.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await page.getByRole('button', { name: 'C’est vécu' }).click();
  await page.getByLabel('Après le dernier moment, j’ai appris…').fill('Laisser le silence.');
  await page.getByRole('link', { name: 'Aujourd’hui' }).click();
  // Geste, question, promesse et moment : quatre pierres.
  await expect(page.getByRole('button', { name: /^Le pont : 4 pierres ce mois/ })).toBeVisible();

  // Tout tient après un rechargement.
  await page.waitForTimeout(500);
  await page.goto(`${adresse}/moments`);
  await expect(page.getByLabel('Après le dernier moment, j’ai appris…')).toHaveValue('Laisser le silence.');
  await page.getByRole('button', { name: /^Moment 1, vécu : Une longue marche/ }).click();
  await forme.getByRole('button', { name: 'Supprimer' }).click();
  await forme.getByRole('button', { name: /^Toucher encore/ }).click();
  await expect(page.getByText('Un premier pas')).toBeVisible();

  // Une deuxième personne est à part ; la retirer ne touche pas à la première.
  await page.goto('/batir');
  await expect(page.getByRole('link', { name: /Aline et Moi/ })).toBeVisible();
  await page.getByRole('button', { name: 'Ajouter une personne' }).click();
  await page.getByLabel(/^Son nom/).fill('Noé');
  await page.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Noé et Moi' })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Le pont : 0 pierre ce mois/ })).toBeVisible();
  await expect(page).toHaveTitle('Noé et Moi');
  await page.getByRole('button', { name: 'Modifier son prénom' }).click();
  await page.getByRole('button', { name: 'Retirer cette personne' }).click();
  await page.getByRole('button', { name: /Toucher encore/ }).click();
  await expect(page.getByRole('link', { name: /Noé et Moi/ })).toHaveCount(0);
  await expect(page.getByRole('link', { name: /Aline et Moi/ })).toBeVisible();
});
