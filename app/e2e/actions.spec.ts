import { expect, test, type Page } from '@playwright/test';

// Captures facultatives : ACTIONS_CAPTURES=<dossier> (nuit et jour, 440 × 956).
const DOSSIER = process.env.ACTIONS_CAPTURES;
async function capture(page: Page, nom: string) {
  if (!DOSSIER) return;
  await page.waitForTimeout(350);
  for (const theme of ['jour', 'nuit']) {
    await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
    await page.waitForTimeout(350);
    await page.screenshot({ path: `${DOSSIER}/${nom}-${theme}.png` });
  }
}

test.use({ viewport: { width: 440, height: 956 } });

test('Actions : créer, prier, préparer, équipe, direct, rapport, cahier, campagne', async ({ page }) => {
  test.setTimeout(120_000);
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(String(e)));
  const bouton = (name: string) => page.getByRole('button', { name, exact: true });
  const titre = (name: string) => expect(page.getByRole('heading', { level: 1, name })).toBeVisible();

  await page.goto('/actions');
  await titre('Va vers eux.');
  await capture(page, '01-vide');
  await page.getByRole('link', { name: 'Projets', exact: true }).click();
  await titre('Tes campagnes');
  await capture(page, '02-projets-vide');
  await page.getByRole('link', { name: 'Aujourd’hui' }).click();

  // Nouvelle action
  await bouton('Nouvelle action').click();
  const volet = page.getByRole('dialog');
  await volet.getByRole('button', { name: 'Campus', exact: true }).click();
  await volet.getByLabel('Nom', { exact: true }).fill('Marché de Noël');
  await volet.getByLabel('Où', { exact: true }).fill('Coin sud');
  await volet.getByLabel('Rendez-vous (facultatif)').fill('Métro · 16 h 30');
  await volet.getByLabel('Objectif (facultatif)').fill('80 cartes en main propre');
  await capture(page, '03-nouvelle');
  await volet.getByRole('button', { name: 'Créer l’action' }).click();
  await titre('Marché de Noël');
  await capture(page, '04-chemin');

  // Prier
  await page.locator('button.pas', { hasText: 'Prier' }).click();
  await volet.getByRole('button', { name: 'J’ai prié' }).click();
  await expect(page.locator('button.pas', { hasText: 'Prier' })).toContainText('Fait aujourd’hui');

  // Préparer
  await bouton('Continuer à préparer').click();
  await titre('Prêts à partir ?');
  await bouton('« Autorisation » : c’est prêt').click();
  await page.getByRole('button', { name: /^Équipe/ }).click();
  await expect(page.getByText('Préparer · 2 sur 5')).toBeVisible();
  await capture(page, '05-preparer');
  await bouton('Modifier la liste').click();
  await volet.getByLabel('Nouvelle ligne').fill('Thermos');
  await volet.getByRole('button', { name: 'Ajouter' }).click();
  await volet.getByRole('button', { name: 'Fermer' }).last().click();
  await expect(page.getByText('Préparer · 2 sur 6')).toBeVisible();

  // Équipe
  await bouton('Retour').click();
  await page.getByRole('link', { name: /Qui fait quoi/ }).click();
  await titre('Qui fait quoi');
  for (const [prenom, role] of [['Ami', 'Boissons'], ['Bea', 'Prière'], ['Carl', 'Trajet'], ['Dina', 'Invitations']]) {
    await bouton('Ajouter un équipier').click();
    await volet.getByLabel('Prénom').fill(prenom);
    await volet.getByRole('button', { name: role, exact: true }).click();
    await volet.getByRole('button', { name: 'Ajouter', exact: true }).click();
    await expect(volet).toHaveCount(0);
  }
  await page.getByRole('button', { name: 'Binôme', exact: false }).last().click();
  await volet.getByRole('button', { name: 'Toi', exact: true }).click();
  await volet.getByRole('button', { name: 'Ami', exact: true }).click();
  await volet.getByLabel('Où').fill('Allée nord');
  await volet.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText('Allée nord')).toBeVisible();
  await capture(page, '06-equipe');

  // Accueil et calendrier
  await page.goto('/actions');
  await titre('Marché de Noël');
  await expect(page.getByText('2 prêts sur 6')).toBeVisible();
  await capture(page, '07-accueil');
  await page.getByRole('link', { name: 'Ouvrir le calendrier' }).click();
  await expect(page.getByRole('link', { name: /Marché de Noël/ })).toBeVisible();
  await capture(page, '08-calendrier');
  await page.goBack();

  // Inviter puis partir : l'autorisation est cochée, pas d'alerte
  await page.getByRole('button', { name: 'Préparer la sortie' }).click();
  for (let i = 0; i < 4; i++) await page.locator('footer button.noir').click();
  await expect(page.getByText('Préparer · 6 sur 6')).toBeVisible();
  await bouton('Tout est prêt').click();
  await bouton('Inviter').click();
  await volet.getByRole('button', { name: 'Un invité de plus' }).click();
  await volet.getByRole('button', { name: 'Invitations faites' }).click();
  await page.getByRole('button', { name: 'Commencer la sortie' }).click();
  await page.getByRole('button', { name: 'Commencer la sortie' }).click();

  // En direct
  const conversation = bouton('Ajouter une conversation');
  for (let i = 0; i < 4; i++) await conversation.click();
  await page.getByRole('button', { name: 'Ajouter une décision' }).click();
  await page.getByRole('button', { name: 'Ajouter un contact' }).click();
  await page.getByRole('button', { name: 'Ajouter un contact' }).click();
  await bouton('−1').click();
  await expect(page.getByRole('button', { name: 'Ajouter un contact' })).toContainText('1');
  await page.reload();
  await expect(conversation).toContainText('4');
  await capture(page, '09-direct');
  await bouton('Terminer la sortie').click();

  // Rapport
  await titre('Ton rapport');
  await expect(page.getByLabel('conversations')).toHaveValue('4');
  await page.getByRole('button', { name: 'Joyeux' }).click();
  await page.getByLabel('À retenir').fill('Une dame a demandé qu’on prie pour son fils.');
  await page.getByLabel('En faire un témoignage au cahier').check();
  await page.getByLabel('La personne accepte que ce soit partagé').check();
  await page.getByLabel('Minutes').fill('90');
  await capture(page, '10-rapport');
  await bouton('Enregistrer').click();
  await titre('Marché de Noël');
  await bouton('Suivre').click();
  await volet.getByRole('button', { name: 'Suivi fait' }).click();
  await capture(page, '11-chemin-fini');

  // Cahier et parcours
  await page.goto('/actions/cahier');
  await expect(page.getByRole('article')).toContainText('prie pour son fils');
  await capture(page, '12-cahier');
  await page.getByRole('link', { name: 'Parcours' }).click();
  await titre('1 action');
  await capture(page, '13-parcours');

  // Campagne
  await page.getByRole('link', { name: 'Projets', exact: true }).click();
  await bouton('Nouvelle campagne').click();
  await volet.getByLabel('Nom').fill('Noël au quartier');
  const jour = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
  await volet.getByLabel('Du (facultatif)').fill(jour(-10));
  await volet.getByLabel('Au (facultatif)').fill(jour(20));
  await volet.getByRole('button', { name: 'Créer la campagne' }).click();
  await titre('Noël au quartier');
  await bouton('Nouvelle action').click();
  await volet.getByRole('button', { name: 'Soirée film', exact: true }).click();
  await volet.getByRole('button', { name: 'Créer l’action' }).click();
  await titre('Soirée film');
  await page.goto('/actions/projets');
  await expect(page.getByText('En préparation').first()).toBeVisible();
  await capture(page, '14-projets');

  // Sans autorisation, le départ demande une confirmation ; puis suppression
  await page.goto('/actions');
  await titre('Soirée film');
  await page.getByRole('link', { name: /Le chemin de/ }).click();
  await page.locator('button.pas', { hasText: 'Agir' }).click();
  await bouton('Commencer la sortie').click();
  await expect(page.getByRole('alert')).toContainText('L’autorisation n’est pas cochée');
  await capture(page, '15-depart');
  await bouton('Retour').click();
  await bouton('Modifier').click();
  await volet.getByRole('button', { name: 'Supprimer l’action' }).click();
  await volet.getByRole('button', { name: 'Oui, supprimer cette action' }).click();
  await titre('Et après ?');
  await capture(page, '16-apres');

  expect(erreurs).toEqual([]);
});
