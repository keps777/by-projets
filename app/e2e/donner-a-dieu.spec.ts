import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 440, height: 956 } });

// Un rechargement complet juste après un geste couperait l'écriture locale en cours : on lui laisse le temps.
async function ouvrir(page: Page, adresse: string) {
  await page.waitForTimeout(400);
  await page.goto(adresse);
}
const bouton = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const titre = (page: Page, name: string) => page.getByRole('heading', { level: 1, name, exact: true });
// Images de contrôle : seulement si CAPTURES désigne un dossier.
const voir = async (page: Page, nom: string) => {
  if (!process.env.CAPTURES) return;
  await page.waitForTimeout(3000); // le temps que le message du bas s'efface
  await page.screenshot({ path: `${process.env.CAPTURES}/${nom}.png` });
};
const AUJOURDHUI = '2026-12-28T12:00:00-05:00';

test('Donner à Dieu : noter sans Finances, masquer, corriger, supprimer', async ({ page }) => {
  await page.clock.setSystemTime(new Date(AUJOURDHUI));
  await page.goto('/donner-a-dieu');
  await expect(titre(page, 'Donner.')).toBeVisible();
  await expect(page.getByRole('link', { name: /Enregistrer ma paie/ })).toBeVisible();
  await expect(page.getByText('Derniers dons')).toHaveCount(0);
  await voir(page, 'vide');

  await bouton(page, 'Noter un don').click();
  await expect(bouton(page, 'Noter ce don')).toBeDisabled();
  await page.getByLabel('Montant donné').fill('40');
  await page.getByLabel(/Pour quoi, à qui/).fill('Mission');
  await bouton(page, 'Noter ce don').click();

  // Masqué à l'ouverture, affiché à la demande.
  const ligne = page.getByRole('link', { name: /Mission/ });
  await expect(ligne).toContainText('•••• $');
  await bouton(page, 'Afficher les montants').click();
  await expect(ligne).toContainText('40 $');
  await ouvrir(page, '/donner-a-dieu');
  await expect(ligne).toContainText('•••• $');

  // Corriger puis supprimer (deux touches).
  await ligne.click();
  await expect(page.getByLabel(/Nouveau montant/)).toHaveValue('');
  await page.getByLabel(/Nouveau montant/).fill('45');
  await bouton(page, 'Enregistrer').click();
  await bouton(page, 'Afficher les montants').click();
  await expect(ligne).toContainText('45 $');
  await ligne.click();
  await bouton(page, 'Supprimer ce don').click();
  await bouton(page, 'Toucher encore pour confirmer').click();
  await expect(titre(page, 'Donner.')).toBeVisible();
  await expect(ligne).toHaveCount(0);
});

test('Donner à Dieu : la dîme de Finances, sans doublon ; engagements et année', async ({ page }) => {
  test.setTimeout(90_000);
  await page.clock.setSystemTime(new Date(AUJOURDHUI));

  // La paie, dans Finances.
  await page.goto('/finances');
  await page.getByLabel('Montant d’une paie').fill('2000');
  await page.getByLabel('Date de ta prochaine paie').fill('2027-01-08');
  await bouton(page, 'Continuer').click();
  await page.getByLabel('Offrande par paie').fill('50');
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: /^(Continuer|Passer)$/ }).click();
  await bouton(page, 'Terminer').click();

  await ouvrir(page, '/donner-a-dieu');
  const total = page.getByRole('region', { name: 'À donner maintenant' });
  await bouton(page, 'Afficher les montants').click();
  await expect(total).toContainText('250 $');
  await voir(page, 'a-donner');
  await page.getByRole('button', { name: /^Dîme · paie du 25 décembre/ }).click();
  await expect(total).toContainText('50 $');
  await expect(page.getByRole('link', { name: /Dîme donnée/ })).toContainText('200 $');

  // Finances le sait, sans doublon.
  await ouvrir(page, '/finances/donner');
  await expect(page.getByRole('button', { name: /Dîme/ }).first()).toContainText('Donnée');
  // Et inversement : marquée dans Finances, donnée ici.
  await page.getByRole('button', { name: 'Marquer l’offrande donnée' }).click();
  await ouvrir(page, '/donner-a-dieu');
  await expect(total).toContainText('Tout est donné.');

  // Un engagement, puis un don pour lui.
  await page.getByRole('link', { name: 'Engagements' }).click();
  await expect(titre(page, 'Tenir.')).toBeVisible();
  await bouton(page, 'Nouvel engagement').click();
  await bouton(page, 'Projet d’offrande').click();
  await page.getByLabel('Quoi ?').fill('Construction du temple');
  await page.getByLabel(/Montant visé/).fill('1000');
  await page.getByLabel('Pour quand ? (facultatif)').fill('2027-06-30');
  await page.getByLabel('Ma prière').fill('Que cette maison serve à beaucoup.');
  await bouton(page, 'Enregistrer').click();
  await page.getByRole('link', { name: /Construction du temple/ }).click();
  await bouton(page, 'Noter un don pour ça').click();
  await page.getByLabel('Montant donné').fill('250');
  await page.getByText('Ajouter une prière ou un témoignage').click();
  await page.getByLabel('Témoignage').fill('Dieu a pourvu avant la fin du mois.');
  await voir(page, 'noter');
  await bouton(page, 'Noter ce don').click();
  await expect(page.getByRole('img', { name: '25 % donné' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'À donner maintenant' })).toHaveCount(0);
  await bouton(page, 'Afficher les montants').click();
  await expect(page.getByText('750 $', { exact: true })).toBeVisible();
  await voir(page, 'engagement');

  await ouvrir(page, '/donner-a-dieu');
  await voir(page, 'accueil');
  await bouton(page, 'Afficher les montants').click();
  await voir(page, 'accueil-montants');
  await page.getByRole('link', { name: 'Mon année' }).click();
  await expect(titre(page, 'Rendre grâce.')).toBeVisible();
  const annee = page.getByRole('region', { name: 'Total de l’année' });
  await expect(annee).toContainText('•••• $');
  await bouton(page, 'Afficher les montants').click();
  await expect(annee).toContainText('500 $');
  await expect(page.getByText('Dieu a pourvu avant la fin du mois.')).toBeVisible();
  await voir(page, 'annee');

  // Le rapport : DON-DIEU porte le total du jour, une seule fois (200 + 50 + 250).
  await ouvrir(page, '/compte-rendu');
  await page.getByRole('button', { name: /hors message/ }).click();
  const point = page.getByRole('button', { name: /DON-DIEU/ }).first();
  await expect(point).toContainText('oui');
  await point.click();
  await page.getByRole('button', { name: 'Montant ($)' }).click();
  await expect(page.getByTestId('valeur-saisie')).toContainText(/^500\s\$$/);
  await voir(page, 'compte-rendu');
});
