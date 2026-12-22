import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 440, height: 956 } });

// Un rechargement complet juste après un geste couperait l'écriture locale en cours : on lui laisse le temps.
async function ouvrir(page: Page, adresse: string) {
  await page.waitForTimeout(300);
  await page.goto(adresse);
}

test('Finances : la paie, les enveloppes, une dépense, un objectif, la dîme', async ({ page }) => {
  await page.goto('/finances');
  await expect(page.getByRole('heading', { level: 1, name: 'Commence par ta paie.' })).toBeVisible();
  await page.getByLabel('Montant d’une paie').fill('2 000');
  await page.getByLabel('Offrande par paie').fill('50');
  await page.getByRole('button', { name: 'Commencer' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Tu peux dépenser' })).toBeVisible();

  // Les enveloppes.
  await page.getByRole('link', { name: /Créer mes enveloppes/ }).click();
  for (const [nom, montant] of [['Nourriture', '280'], ['Libre', '140']]) {
    await page.getByRole('button', { name: nom, exact: true }).click();
    await page.getByLabel('Prévu par paie').fill(montant);
    await page.getByRole('button', { name: 'Ajouter l’enveloppe' }).click();
  }
  await expect(page.getByText('Total par paie : 420 $')).toBeVisible();

  // Noter une dépense au clavier de l'écran : 420 $ sur 14 jours = 30 $ par jour.
  await ouvrir(page, '/finances');
  await expect(page.getByRole('img', { name: 'Aujourd’hui tu peux dépenser 30 $' })).toBeVisible();
  await page.getByRole('button', { name: 'Noter une dépense' }).click();
  for (const t of ['1', '2', 'Virgule', '5']) await page.getByRole('button', { name: t, exact: true }).click();
  await page.getByLabel('Pour quoi ?').fill('Épicerie');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByRole('img', { name: 'Aujourd’hui tu peux dépenser 17 $' })).toBeVisible();

  // Un numéro de carte est refusé.
  await page.getByRole('button', { name: 'Noter une dépense' }).click();
  await page.getByRole('button', { name: '5', exact: true }).click();
  await page.getByLabel('Pour quoi ?').fill('4111 1111 1111 1111');
  await expect(page.getByRole('button', { name: 'Enregistrer' })).toBeDisabled();

  // Puis-je ? : un calcul.
  await ouvrir(page, '/finances/puis-je');
  await page.getByLabel('Montant de l’achat').fill('1000');
  await expect(page.getByRole('heading', { level: 1, name: 'Pas cette fois.' })).toBeVisible();
  await page.getByLabel('Montant de l’achat').fill('20');
  await expect(page.getByRole('heading', { level: 1, name: 'Oui.' })).toBeVisible();

  // Un objectif, puis la répartition de la paie le nourrit.
  await ouvrir(page, '/finances/projets');
  await page.getByRole('button', { name: '+ Maison' }).click();
  await page.getByLabel('Montant visé').fill('25000');
  await page.getByLabel('Par paie').fill('300');
  await page.getByRole('button', { name: 'Créer l’objectif' }).click();
  await expect(page.getByRole('heading', { level: 1, name: '0 $' })).toBeVisible();
  await ouvrir(page, '/finances/paie');
  await expect(page.getByRole('heading', { level: 1, name: '2 000 $' })).toBeVisible();
  await expect(page.getByText('Non réparti : 1 030 $')).toBeVisible();
  await page.getByRole('button', { name: 'Valider ma répartition' }).click();
  await ouvrir(page, '/finances/projets');
  await expect(page.getByRole('link', { name: /Maison ›\s*300 \/ 25 000 \$/ })).toBeVisible();

  // Donner : la dîme (10 %) et l'offrande.
  await ouvrir(page, '/finances/donner');
  await page.getByRole('button', { name: 'Marquer la dîme donnée' }).click();
  await page.getByRole('button', { name: 'Marquer l’offrande donnée' }).click();
  await expect(page.getByRole('img', { name: /250 \$ donnés en/ })).toBeVisible();

  // Le Cahier garde tout après rechargement ; la dépense se corrige.
  await ouvrir(page, '/finances/cahier');
  await page.waitForTimeout(300);
  await page.reload();
  await page.getByRole('link', { name: /Épicerie/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: '12,50 $' })).toBeVisible();
  await page.getByRole('button', { name: 'Supprimer la dépense' }).click();
  await page.getByRole('button', { name: 'Toucher encore pour confirmer' }).click();
  await expect(page.getByText('Aucune dépense notée.')).toBeVisible();

  // Une facture, le solde, la route.
  await page.getByRole('link', { name: 'Calendrier' }).click();
  await page.getByRole('button', { name: 'Ajouter une facture' }).click();
  await page.getByLabel('Nom').fill('Téléphone');
  await page.getByLabel('Montant', { exact: true }).fill('45');
  await page.getByRole('button', { name: 'Enregistrer la facture' }).click();
  await page.getByRole('button', { name: 'Marquer payée' }).click();
  await expect(page.getByRole('button', { name: '✓ Payée' })).toBeVisible();
  await ouvrir(page, '/finances/soldes');
  await page.getByLabel(/Solde courant/).fill('1000');
  await page.getByRole('button', { name: 'Enregistrer mes soldes' }).click();
  await expect(page.getByRole('heading', { level: 1, name: '1 300 $' })).toBeVisible();
  await ouvrir(page, '/finances/parcours');
  await expect(page.getByRole('heading', { level: 1, name: 'La route vers 2028' })).toBeVisible();
});
