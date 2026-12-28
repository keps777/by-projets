import { expect, test, type Page } from '@playwright/test';

// « Winning - Luther IA » (spec §42) : le rythme de la semaine, une personne et son chemin, les rendez-vous, le parcours.
const titre = (page: Page, nom: string) => expect(page.getByRole('heading', { level: 1, name: nom })).toBeVisible();
const bouton = (page: Page, nom: string) => page.getByRole('button', { name: nom, exact: true }).click();
const onglet = (page: Page, nom: string) => page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: nom }).click();
/** Laisse l'écriture locale se finir avant de recharger. */
const recharger = async (page: Page) => { await page.waitForTimeout(500); await page.reload(); };

test('Winning - Luther IA : rythme, personne, rendez-vous et parcours', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-28T09:00:00-05:00'));
  await page.goto('/winning-luther-ia');
  await titre(page, 'Cette semaine');
  await expect(page.getByTestId('score')).toHaveText('0 / 4');
  await expect(page.getByText('Derrière chaque vidéo, il y a un étudiant.')).toBeVisible();

  // Le rythme se coche d'un geste, et se décoche.
  for (const nom of ['Vidéos : 1 sur 2', 'Vidéos : 2 sur 2', 'LinkedIn : 1 sur 1', 'Tournoi IA : 1 sur 1']) await bouton(page, nom);
  await expect(page.getByTestId('score')).toHaveText('4 / 4');
  await expect(page.getByText('Rythme tenu')).toBeVisible();
  await bouton(page, 'LinkedIn : 1 sur 1');
  await expect(page.getByTestId('score')).toHaveText('3 / 4');
  await bouton(page, 'LinkedIn : 1 sur 1');

  // Une rencontre : prénom, étape, prochain pas.
  await bouton(page, 'J’ai rencontré quelqu’un');
  await titre(page, 'Une rencontre');
  await expect(page.getByRole('button', { name: 'Garder', exact: true })).toBeDisabled();
  await page.getByLabel('Prénom seulement').fill('Sam');
  await bouton(page, 'Inviter au tournoi');
  await page.getByLabel('Quand (facultatif)').fill('2026-12-30');
  await bouton(page, 'Garder');
  await titre(page, 'Sam');

  // Son chemin, la prière, le pas tenu.
  await page.getByRole('button', { name: 'A entendu l’Évangile' }).click();
  await expect(page.getByRole('button', { name: 'A entendu l’Évangile' })).toHaveAttribute('aria-pressed', 'true');
  await bouton(page, 'C’est fait');
  await bouton(page, 'Lire Jean ensemble');
  await bouton(page, 'Garder ce pas');
  await bouton(page, 'J’ai prié pour Sam');
  await recharger(page);
  await titre(page, 'Sam');
  await expect(page.getByText('Lire Jean ensemble')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Prié aujourd’hui ✓' })).toBeVisible();

  // Un tournoi tenu ne coche pas la semaine deux fois ; l'invitation se partage à la main.
  await onglet(page, 'Rendez-vous');
  await bouton(page, 'Nouveau rendez-vous');
  await page.getByLabel('Jour').fill('2026-12-28');
  await page.getByLabel('Heure').fill('19:00');
  await bouton(page, 'Garder');
  await expect(page.getByLabel('Message d’invitation')).toHaveValue(/au tournoi IA de la semaine, en direct, lundi 28 décembre à 19 h/);
  await expect(page.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('href', /^https:\/\/wa\.me\/\?text=Salut/);
  await bouton(page, 'Il a eu lieu');
  await bouton(page, 'Plus : Présents');
  await bouton(page, 'Garder');

  // Une vague de mentorat ajoute la rencontre de la semaine au rythme.
  await onglet(page, 'Rendez-vous');
  await expect(page.getByText(/1 présent/)).toBeVisible();
  await bouton(page, 'Nouveau rendez-vous');
  await bouton(page, 'Vague de mentorat');
  await page.getByLabel('Premier jour').fill('2026-12-28');
  await expect(page.getByText(/Trois mois, 13 rencontres/)).toBeVisible();
  await bouton(page, 'Garder');
  await onglet(page, 'Semaine');
  await expect(page.getByTestId('score')).toHaveText('4 / 5');

  // Le parcours : le réel face au visé, et des objectifs modifiables.
  await onglet(page, 'Parcours');
  await page.getByRole('spinbutton', { name: 'Demandes de mentorat' }).fill('12');
  await page.getByRole('spinbutton', { name: 'Demandes de mentorat' }).press('Tab');
  await expect(page.getByTestId('vise')).toHaveText('sur 100 nouveaux étudiants par mois');
  await expect(page.getByTestId('etape-evangile')).toHaveText('1');
  await expect(page.getByTestId('etape-cru')).toHaveText('0');
  await bouton(page, 'Modifier les objectifs');
  await bouton(page, 'Plus : Demandes de mentorat par mois');
  await bouton(page, 'Garder les objectifs');
  await expect(page.getByTestId('vise')).toHaveText('sur 110 nouveaux étudiants par mois');
  await expect(page.getByRole('spinbutton', { name: 'Demandes de mentorat' })).toHaveValue('12');

  // Retirer en deux touches.
  await onglet(page, 'Personnes');
  await page.getByRole('link', { name: /Sam/ }).click();
  await bouton(page, 'Retirer cette personne');
  await titre(page, 'Sam');
  await bouton(page, 'Toucher encore pour retirer Sam');
  await titre(page, 'Personnes');
  await expect(page.getByText(/Personne pour l’instant/)).toBeVisible();
});
