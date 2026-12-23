import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 440, height: 956 } });

// Un rechargement complet juste après un geste couperait l'écriture locale en cours : on lui laisse le temps.
async function ouvrir(page: Page, adresse: string) {
  await page.waitForTimeout(400);
  await page.goto(adresse);
}
const bouton = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const titre = (page: Page, name: string) => page.getByRole('heading', { level: 1, name, exact: true });
// Un mercredi, deux jours avant la paie : la période est entamée.
const AUJOURDHUI = '2026-12-23T12:00:00-05:00';

test('Finances : démarrage guidé, dépenses, jour de paie, objectifs, dons, historique', async ({ page }) => {
  test.setTimeout(90_000);
  await page.clock.setSystemTime(new Date(AUJOURDHUI));
  await page.goto('/finances');

  // Cinq pas.
  await expect(titre(page, 'Ta paie.')).toBeVisible();
  await bouton(page, 'Continuer').click();
  await expect(page.getByRole('alert')).toContainText('montant de ta paie');
  await page.getByLabel('Montant d’une paie').fill('2 000');
  await page.getByLabel('Date de ta prochaine paie').fill('2026-12-25');
  await bouton(page, 'Continuer').click();
  await page.getByLabel('Offrande par paie').fill('50');
  await page.getByLabel(/C’est déjà donné/).check();
  await bouton(page, 'Continuer').click();
  await bouton(page, 'Loyer').click();
  await page.getByLabel('Montant de la facture').fill('1300');
  await page.getByLabel('Prochaine date').fill('2027-01-01');
  await bouton(page, 'Ajouter la facture').click();
  await expect(page.getByLabel(/Lisser : garder environ 600/)).toBeChecked();
  await bouton(page, 'Continuer').click();
  await page.getByLabel('Montant visé : Maison').fill('8200');
  await expect(page.getByText(/par paie \(\d+ paies jusqu’à juin 2028\)/)).toBeVisible();
  // Les réponses survivent à un rechargement.
  await ouvrir(page, '/finances');
  await expect(page.getByLabel('Montant visé : Maison')).toHaveValue('8200');
  await bouton(page, 'Continuer').click();
  await page.getByLabel('Montant par paie : Nourriture').fill('280');
  await page.getByLabel('Montant par paie : Libre').fill('140');
  await page.getByLabel(/Il te reste combien/).fill('90');
  await bouton(page, 'Terminer').click();

  // 90 $ pour deux jours, et le chiffre est expliqué.
  await expect(titre(page, 'Tu peux dépenser')).toBeVisible();
  await expect(page.getByRole('img', { name: 'Aujourd’hui tu peux dépenser 45 $' })).toBeVisible();
  await expect(page.getByText(/90\s\$ à vivre ÷ 2 jours/)).toBeVisible();
  await expect(page.getByRole('link', { name: /Première répartition/ })).toBeVisible();

  // Une dépense, puis la même en un geste, annulée.
  await bouton(page, 'Noter une dépense').click();
  for (const t of ['1', '2', 'Virgule', '5']) await bouton(page, t).click();
  await page.getByLabel('Pour quoi ?').fill('Café');
  await bouton(page, 'Enregistrer').click();
  await expect(page.getByRole('status')).toContainText('Noté');
  await expect(page.getByRole('img', { name: 'Aujourd’hui tu peux dépenser 32 $' })).toBeVisible();
  await page.getByRole('button', { name: /\+ Café/ }).click();
  await expect(page.getByRole('img', { name: 'Aujourd’hui tu peux dépenser 20 $' })).toBeVisible();
  await page.getByRole('status').getByRole('button', { name: 'Annuler' }).click();
  await expect(page.getByRole('img', { name: 'Aujourd’hui tu peux dépenser 32 $' })).toBeVisible();

  // Masquer les montants.
  await bouton(page, 'Masquer').click();
  await expect(page.getByRole('img', { name: 'Aujourd’hui tu peux dépenser ••• $' })).toBeVisible();
  await bouton(page, 'Afficher les montants').click();

  // Un numéro de carte est refusé.
  await bouton(page, 'Noter une dépense').click();
  await bouton(page, '5').click();
  await page.getByLabel('Pour quoi ?').fill('4111 1111 1111 1111');
  await expect(bouton(page, 'Enregistrer')).toBeDisabled();

  // Puis-je ? : un calcul.
  await ouvrir(page, '/finances/puis-je');
  await page.getByLabel('Montant de l’achat').fill('1000');
  await expect(titre(page, 'Pas cette fois.')).toBeVisible();

  // Le jour de paie : une confirmation, puis ce qu'il reste à faire.
  await page.clock.setSystemTime(new Date('2026-12-25T12:00:00-05:00'));
  await ouvrir(page, '/finances');
  await page.getByRole('link', { name: /Confirmer ma paie/ }).click();
  await expect(titre(page, '2 000 $')).toBeVisible();
  await page.getByLabel('Montant reçu').fill('2100');
  await expect(titre(page, '2 100 $')).toBeVisible();
  await expect(page.getByText('Dîme 210 $ · offrande 50 $')).toBeVisible();
  // Le loyer tombe dans cette première quinzaine : ça dépasse, un geste réduit les objectifs.
  await expect(page.getByRole('alert')).toContainText('dépasse la paie de 85 $');
  await expect(bouton(page, 'Confirmer ma paie')).toBeDisabled();
  await bouton(page, 'Réduire les objectifs à ce qui reste').click();
  await expect(page.getByText('Chaque dollar a sa place.')).toBeVisible();
  await bouton(page, 'Confirmer ma paie').click();
  await expect(page.getByText('C’est réparti. À faire de ton côté :')).toBeVisible();
  await page.getByRole('button', { name: /Donner la dîme/ }).click();
  await expect(page.getByText('Dîme donnée')).toBeVisible();

  // Objectif : requis, et en retard si l'on prévoit moins.
  await ouvrir(page, '/finances/projets');
  await expect(page.getByText(/À l’heure · prêt en/)).toBeVisible();
  await page.getByRole('link', { name: /Maison ›/ }).click();
  await page.getByRole('link', { name: 'Modifier l’objectif' }).click();
  await page.getByLabel('Par paie').fill('50');
  await bouton(page, 'Enregistrer').click();
  await expect(page.getByText(/En retard de \d+ mois/)).toBeVisible();
  await bouton(page, 'Prévoir le montant requis').click();
  await expect(page.getByText(/À l’heure/)).toBeVisible();
  await bouton(page, 'Mettre de côté').click();
  await page.getByLabel(/Somme pour/).fill('100');
  await bouton(page, 'Retirer').click();
  await expect(page.getByText('Retiré', { exact: true }).first()).toBeVisible();

  // Autre revenu avec sa dîme, et un déplacement d'enveloppe.
  await ouvrir(page, '/finances/revenus');
  await page.getByLabel('Montant reçu').fill('300');
  await page.getByLabel('D’où ?').fill('Cadeau');
  await bouton(page, 'Libre').click();
  await bouton(page, 'Noter le revenu').click();
  await page.getByRole('button', { name: /^De Libre/ }).click();
  await bouton(page, 'Vers Nourriture').click();
  await page.getByLabel('Montant à déplacer').fill('20');
  await bouton(page, 'Déplacer').click();
  await expect(page.getByText('Libre → Nourriture')).toBeVisible();
  await ouvrir(page, '/finances/donner');
  await expect(page.getByRole('button', { name: /Dîme sur Cadeau/ })).toContainText('30 $');

  // Historique : chercher, comparer, supprimer en pouvant revenir.
  await ouvrir(page, '/finances/cahier');
  await page.getByLabel(/Chercher/).fill('cafe');
  await expect(page.getByText('1 dépense · 12,50 $')).toBeVisible();
  await page.getByRole('link', { name: /Café/ }).click();
  await page.getByRole('button', { name: 'Supprimer la dépense' }).click();
  await page.getByRole('button', { name: 'Toucher encore pour confirmer' }).click();
  await expect(page.getByText('Aucune dépense notée.')).toBeVisible();
  await page.getByRole('status').getByRole('button', { name: 'Annuler' }).click();
  await expect(page.getByRole('link', { name: /Café/ })).toBeVisible();
  await ouvrir(page, '/finances/mois');
  await expect(page.getByText('Dépensé en décembre 2026')).toBeVisible();

  // Export, factures, solde et route.
  await ouvrir(page, '/finances/reglages');
  const telechargement = page.waitForEvent('download');
  await bouton(page, 'Exporter en CSV').click();
  expect((await telechargement).suggestedFilename()).toBe('finances-2026-12-25.csv');
  await ouvrir(page, '/finances/factures');
  await expect(page.getByText('Part par paie')).toBeVisible();
  await bouton(page, 'Marquer payée').click();
  await expect(bouton(page, '✓ Payée')).toBeVisible();
  await ouvrir(page, '/finances/soldes');
  await page.getByLabel(/Solde courant/).fill('1000');
  await bouton(page, 'Enregistrer mes soldes').click();
  await ouvrir(page, '/finances/parcours');
  await expect(titre(page, 'La route vers 2028')).toBeVisible();
});

test('Finances : noter sans rien configurer', async ({ page }) => {
  await page.goto('/finances');
  await bouton(page, 'Noter').click();
  await bouton(page, '7').click();
  await bouton(page, 'Enregistrer').click();
  await ouvrir(page, '/finances/cahier');
  await expect(page.getByRole('link', { name: /Sans enveloppe/ })).toBeVisible();
});
