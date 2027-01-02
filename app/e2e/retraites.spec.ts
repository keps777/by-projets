import { expect, test, type Page } from '@playwright/test';

// « Retraites » (spec §39) : préparer, vivre (le chrono survit au rechargement), clôturer, relire, supprimer.
const a = (page: Page, iso: string) => page.clock.setFixedTime(new Date(iso));
const titre = (page: Page, nom: string) => expect(page.getByRole('heading', { level: 1, name: nom })).toBeVisible();
const bouton = (page: Page, nom: string | RegExp) => page.getByRole('button', { name: nom, exact: true }).click();
/** Laisse l'écriture locale se finir avant de recharger. */
const recharger = async (page: Page) => { await page.waitForTimeout(500); await page.reload(); };

test('Retraites : préparer, vivre, clôturer, relire et supprimer', async ({ page }) => {
  await a(page, '2026-12-28T09:00:00-05:00');
  await page.goto('/retraites');
  await titre(page, 'Se retirer');
  await expect(page.getByText('Venez à l’écart')).toBeVisible();

  // Trois pas. Le prochain samedi est proposé ; « retour » recule sans rien perdre.
  await bouton(page, 'Préparer une retraite');
  await titre(page, 'Choisir');
  await expect(page.getByLabel('Jour')).toHaveValue('2027-01-02');
  await bouton(page, '24 heures');
  await expect(page.getByText('6 h – 6 h · 24 h')).toBeVisible();
  await bouton(page, '3 heures');
  await page.getByLabel('Jour').fill('2026-12-28');
  await bouton(page, 'Continuer');
  await titre(page, 'Dire pourquoi');
  await page.getByLabel('Mon intention').fill('Chercher sa paix');
  await page.getByLabel('Lieu').fill('Au parc');
  await page.getByLabel('Nouveau sujet').fill('Ma famille');
  await page.getByLabel('Nouveau sujet').press('Enter');
  await bouton(page, 'Continuer');
  await titre(page, 'Composer');
  await bouton(page, 'Retour');
  await expect(page.getByLabel('Mon intention')).toHaveValue('Chercher sa paix');
  await bouton(page, 'Continuer');

  // Le programme se modifie : ajouter, puis retirer en deux touches.
  await bouton(page, '+ Silence');
  await expect(page.getByText('9 h – 12 h 30 · 3 h 30')).toBeVisible();
  const neuf = page.getByRole('listitem', { name: 'Bloc 9' });
  await neuf.getByRole('button', { name: 'Retirer' }).click();
  await neuf.getByRole('button', { name: 'Toucher encore pour retirer' }).click();
  await expect(page.getByText('9 h – 12 h · 3 h')).toBeVisible();
  await bouton(page, 'Garder cette retraite');

  await titre(page, 'Chercher sa paix');
  // « Retour » ne ramène pas dans les pas.
  await bouton(page, 'Retour');
  await titre(page, 'Se retirer');
  await expect(page.getByText('Prochaine retraite · aujourd’hui')).toBeVisible();

  // Vivre : le chrono décompte et survit au rechargement.
  await bouton(page, 'Commencer la retraite');
  await titre(page, 'Prier');
  await expect(page.getByRole('timer')).toContainText('15:00');
  await expect(page.getByText('Ma famille')).toBeVisible();
  await a(page, '2026-12-28T09:05:00-05:00');
  await expect(page.getByRole('timer')).toContainText('10:00');
  await recharger(page);
  await titre(page, 'Prier');
  await expect(page.getByRole('timer')).toContainText('10:00');
  await page.getByLabel('Ce que je reçois', { exact: true }).fill('Ne crains rien');
  await bouton(page, 'Garder');
  await expect(page.getByLabel('Note 1', { exact: true })).toHaveValue('Ne crains rien');

  await a(page, '2026-12-28T09:18:00-05:00');
  await expect(page.getByRole('timer')).toContainText('+ 3:00');
  await bouton(page, 'Passer à : Lire lentement');
  await titre(page, 'Lire');
  await expect(page.getByRole('link', { name: 'Ouvrir la Bible' })).toBeVisible();
  await bouton(page, 'Pause');
  await a(page, '2026-12-28T09:50:00-05:00');
  await expect(page.getByRole('timer')).toContainText('30:00');
  await bouton(page, 'Reprendre');

  // Clôturer : bilan, engagement, temps prié (plafonné au prévu), une seule saisie.
  await bouton(page, 'Terminer la retraite maintenant');
  await titre(page, 'Conclure');
  await page.getByLabel('Qu’est-ce que Dieu m’a montré ?').fill('Il est fidèle.');
  await page.getByLabel('Je m’engage à…').fill('Appeler Paul');
  await page.getByLabel('Je m’engage à…').press('Enter');
  await expect(page.getByLabel('Minutes')).toHaveValue('15');
  await bouton(page, 'Clôturer la retraite');
  await titre(page, 'Chercher sa paix');
  await expect(page.getByText('Il est fidèle.')).toBeVisible();
  await expect(page.getByText('15 min · noté au point PA')).toBeVisible();
  await bouton(page, 'Corriger le bilan');
  await expect(page.getByText('15 min · déjà noté au point PA')).toBeVisible();
  await bouton(page, 'Enregistrer le bilan');
  await titre(page, 'Chercher sa paix');
  await bouton(page, 'Retour');
  await titre(page, 'Se retirer');

  // Relire : l'engagement reste sur l'accueil jusqu'à ce qu'il soit tenu.
  await recharger(page);
  await bouton(page, 'Tenu : Appeler Paul');
  await expect(page.getByText('Mes engagements')).toHaveCount(0);
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'Passées' }).click();
  await titre(page, 'Relire');
  await page.getByRole('link', { name: /Chercher sa paix/ }).click();
  await expect(page.getByRole('button', { name: 'Engagement 1 tenu' })).toHaveAttribute('aria-pressed', 'true');

  // Supprimer en deux touches.
  await bouton(page, 'Supprimer la retraite');
  await bouton(page, 'Toucher encore pour supprimer');
  await titre(page, 'Relire');
  await expect(page.getByText('tu la retrouveras ici')).toBeVisible();
});

test('Retraites : la retraite de 24 h posée dans Luther Life se prépare ici', async ({ page }) => {
  await a(page, '2026-12-28T09:00:00-05:00');
  await page.goto('/projets');
  await bouton(page, 'Me proposer une retraite de 24 h');
  await page.getByRole('dialog', { name: 'Retraite de 24 h' }).getByRole('button', { name: /^Poser au Fil/ }).click();
  await page.waitForTimeout(500);

  await page.goto('/retraites');
  await page.getByRole('link', { name: /Posée dans Luther Life le samedi 2 janvier/ }).click();
  await titre(page, 'Choisir');
  await expect(page.getByLabel('Jour')).toHaveValue('2027-01-02');
  await expect(page.getByRole('button', { name: '24 heures', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await bouton(page, 'Continuer');
  await bouton(page, 'Continuer');
  await bouton(page, 'Garder cette retraite');
  await titre(page, 'Retraite');
  await bouton(page, 'Retour');
  await expect(page.getByRole('link', { name: /Posée dans Luther Life/ })).toHaveCount(0);
});

test('Retraites : la semaine sur l’accueil, et une durée écrite à la main', async ({ page }) => {
  await a(page, '2027-01-02T09:00:00-05:00');
  await page.goto('/retraites');
  const carte = page.getByRole('link', { name: /^Cette semaine : / });
  await expect(carte).toHaveAccessibleName('Cette semaine : 0 min en retraite. Pas d’objectif de la semaine. Pas encore de retraite');
  await bouton(page, 'Objectif par semaine : aucun ▾');
  await page.getByLabel('Autre objectif, en heures').fill('2');
  await bouton(page, 'Garder');
  await expect(carte).toHaveAccessibleName(/0 min en retraite sur 2 h\. Reste 2 h/);
  await expect(page.getByRole('region', { name: 'Fait cette semaine' })).toContainText('Aucune retraite cette semaine');

  await bouton(page, 'Préparer une retraite');
  await bouton(page, 'Autre durée');
  await page.getByLabel('Heures').fill('1');
  await page.getByLabel('Minutes').fill('30');
  await page.getByLabel('Jour').fill('2027-01-02');
  await expect(page.getByText(/9 h – 10 h 30 · 1 h 30/)).toBeVisible();
  await bouton(page, 'Continuer');
  await page.getByLabel('Mon intention').fill('Une heure et demie');
  await bouton(page, 'Continuer');
  await bouton(page, 'Garder cette retraite');
  await expect(page.getByText(/1 h 30/).first()).toBeVisible();
  await page.goto('/retraites');
  await expect(page.getByRole('region', { name: 'Fait cette semaine' })).toContainText('Une heure et demie');
});
