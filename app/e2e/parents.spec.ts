import { expect, test, type Page } from '@playwright/test';

// « Mes parents et Moi » (spec §36). Noms inventés.
test.use({ viewport: { width: 440, height: 956 } });

const onglet = (page: Page, nom: string) => page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: nom, exact: true }).click();
const feuille = (page: Page, nom: string) => page.getByRole('dialog', { name: nom });
const carte = (page: Page, nom: string) => page.getByRole('region', { name: nom, exact: true });

test('mes parents : qui je suis, les nouvelles, la prière, les gestes, les souvenirs', async ({ page }) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(String(e)));
  await page.goto('/batir');
  await page.getByRole('link', { name: /^Mes parents et Moi/ }).click();
  await expect(page).toHaveURL(/\/batir\/p\/parents$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Mes parents et Moi' })).toBeVisible();
  await expect(page).toHaveTitle('Mes parents et Moi');
  // Tout commence vide : ni carte de parent, ni prière proposée avant d'avoir choisi qui.
  await expect(page.getByRole('button', { name: 'J’ai prié' })).toHaveCount(0);

  // Qui je suis : les deux, un seul prénom donné.
  await page.getByRole('button', { name: /^Mon père, ma mère Choisir/ }).click();
  const qui = feuille(page, 'Mon père, ma mère');
  await qui.getByLabel('Suivre mon père').check();
  await qui.getByLabel('Suivre ma mère').check();
  await qui.getByLabel('Prénom de ma mère (facultatif)').fill('Anne');
  await qui.getByRole('button', { name: 'Enregistrer' }).click();
  const pere = carte(page, 'Mon père'), mere = carte(page, 'Anne');
  await expect(pere.getByText('aucun échange noté')).toBeVisible();

  // Un message relu, sans numéro ; l'échange se note à la main.
  await mere.getByRole('button', { name: 'Écrire' }).click();
  const message = feuille(page, 'Écrire · Anne');
  await expect(message.getByRole('link', { name: 'Ouvrir WhatsApp' })).toHaveAttribute('href', /^https:\/\/wa\.me\/\?text=/);
  await message.getByRole('button', { name: 'Noter qu’on s’est parlé' }).click();
  await expect(mere.getByText('parlé aujourd’hui')).toBeVisible();
  await expect(pere.getByText('aucun échange noté')).toBeVisible();
  await pere.getByRole('button', { name: 'On s’est parlé' }).click();
  await expect(pere.getByText('parlé aujourd’hui')).toBeVisible();

  await page.getByRole('button', { name: 'J’ai prié' }).click();
  await expect(page.getByText('Tu as prié aujourd’hui')).toBeVisible();

  await page.getByRole('button', { name: /^Une date à retenir/ }).click();
  const date = feuille(page, 'Une date à retenir');
  await date.getByRole('button', { name: 'Anniversaire d’Anne' }).click();
  await date.getByLabel('Quel jour').fill('1970-03-14');
  await date.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByRole('button', { name: /Anniversaire d’Anne/ })).toBeVisible();

  await onglet(page, 'Prière');
  await carte(page, 'Pour Anne').getByRole('button', { name: '+ Ajouter un sujet' }).click();
  await page.getByLabel('Le sujet').fill('Son repos');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await carte(page, 'Pour Anne').getByRole('checkbox', { name: 'Son repos' }).click();
  await expect(carte(page, 'Pour Anne').getByRole('checkbox', { name: 'Son repos' })).toBeChecked();
  await expect(carte(page, 'Pour mon père').getByRole('checkbox')).toHaveCount(0);

  await onglet(page, 'Honorer');
  await expect(page.getByText('Éphésiens 6:2 · Darby')).toBeVisible();
  await expect(page.getByRole('link', { name: /^Donner/ })).toHaveAttribute('href', '/donner');
  await page.getByRole('checkbox', { name: 'Rendre visite' }).click();
  await expect(carte(page, 'Mes gestes du mois')).toContainText('Rendre visite');

  await onglet(page, 'Souvenirs');
  await page.getByRole('button', { name: '+ Noter des mots' }).click();
  const mots = feuille(page, 'Ce qu’ils m’ont dit');
  await mots.getByLabel('Les mots entendus').fill('Prends soin de toi.');
  await mots.getByRole('button', { name: 'Anne' }).click();
  await mots.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText('« Prends soin de toi. »')).toBeVisible();
  await page.getByRole('button', { name: '+ Ajouter un moment' }).click();
  const moment = feuille(page, 'Un moment');
  await moment.getByLabel('Ce qu’on fait').fill('Un repas');
  await moment.getByLabel('Déjà vécu').check();
  await moment.getByRole('button', { name: 'Ajouter' }).click();
  await expect(carte(page, 'Moments')).toContainText('Un repas');

  // Tout tient après un rechargement ; on peut n'en suivre qu'un.
  await page.waitForTimeout(500);
  await page.goto('/batir/p/parents');
  await expect(carte(page, 'Anne').getByText('parlé aujourd’hui')).toBeVisible();
  await page.getByRole('button', { name: 'Mon père, ma mère : prénoms et numéros' }).click();
  await feuille(page, 'Mon père, ma mère').getByLabel('Suivre mon père').uncheck();
  await feuille(page, 'Mon père, ma mère').getByRole('button', { name: 'Enregistrer' }).click();
  await expect(carte(page, 'Mon père')).toHaveCount(0);
  await expect(carte(page, 'Anne')).toBeVisible();
  await page.getByRole('button', { name: 'Mettre « Mes parents et Moi » sur l’écran d’accueil' }).click();
  await expect(feuille(page, 'Sur l’écran d’accueil')).toContainText('« Mes parents et Moi »');
  await expect(page.locator('meta[name="apple-mobile-web-app-title"]')).toHaveAttribute('content', 'Mes parents et Moi');
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute('href', '/applis/batir-180.png');
  expect(erreurs).toEqual([]);
});
