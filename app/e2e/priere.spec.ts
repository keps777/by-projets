import { expect, test, type Page } from '@playwright/test';

// « Prier » (spec §22) : la prière guidée, le temps noté au point PA, et ce qui passe d'un écran à l'autre.
const CHRONOS = 'luther-life:chronos';

/** Fait comme si le chrono avait été lancé il y a `secondes`. */
async function vieillir(page: Page, secondes: number): Promise<void> {
  await page.evaluate(([cle, s]) => {
    const tout = JSON.parse(localStorage.getItem(cle as string) ?? '{}') as Record<string, { debut: number }>;
    for (const session of Object.values(tout)) session.debut -= (s as number) * 1000;
    localStorage.setItem(cle as string, JSON.stringify(tout));
  }, [CHRONOS, secondes]);
  await page.reload();
}

/** Change d'écran sans recharger (un rechargement dans la milliseconde couperait l'écriture locale en cours). */
const va = (page: Page, chemin: string) => page.evaluate((c) => { history.pushState(null, '', c); dispatchEvent(new PopStateEvent('popstate')); }, chemin);

const onglet = (page: Page, nom: string) => page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: nom }).click();

test('de la louange à l’Amen, puis tout se retrouve dans les autres écrans', async ({ page }) => {
  await page.goto('/priere/projets');
  await expect(page.getByText('Aucun projet')).toBeVisible();
  await page.getByRole('button', { name: 'Nouveau projet' }).click();
  const projet = page.getByRole('dialog', { name: 'Nouveau projet' });
  await projet.getByLabel('Son nom').fill('Sept jours de merci');
  await projet.getByRole('button', { name: '7 j' }).click();
  await projet.getByRole('button', { name: 'Commencer 7 jours' }).click();
  await expect(page.getByRole('button', { name: 'Prier le jour 1' })).toBeVisible();
  await page.getByRole('button', { name: 'Retour' }).click();
  await onglet(page, 'Aujourd’hui');

  await expect(page.getByRole('heading', { name: 'Rends grâce.' })).toBeVisible();
  await page.getByRole('button', { name: 'Prier · 20 min' }).click();
  await expect(page.getByRole('heading', { name: 'Louange' })).toBeAttached();
  await page.getByRole('button', { name: 'Père', exact: true }).click();
  await expect(page.getByText('Matthieu 6:9')).toBeVisible();

  // Pause, fermeture et reprise : la prière est gardée.
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('button', { name: 'Reprendre' }).click();
  await vieillir(page, 20);
  await page.getByRole('button', { name: '‹ Fermer' }).click();
  await page.reload();
  await page.getByRole('button', { name: /^Reprendre la prière/ }).click();
  await page.getByRole('button', { name: 'Reprendre' }).click();

  await page.getByRole('button', { name: 'Passer à la repentance' }).click();
  await page.getByLabel('Ce que je confesse').fill('un secret bien lourd');
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('secret bien lourd');
  await page.getByRole('button', { name: 'Recevoir le pardon' }).click();
  await expect(page.getByRole('heading', { name: 'Pardonné.' })).toBeVisible();

  await page.getByRole('button', { name: 'Passer au merci' }).click();
  await page.getByRole('button', { name: /^Tu es bon/ }).click();
  await page.getByLabel('Merci pour').fill('La santé');
  await page.keyboard.press('Enter');
  await expect(page.getByText('✓ Merci pour la santé')).toBeVisible();

  await page.getByRole('button', { name: 'Passer aux demandes' }).click();
  await expect(page.getByRole('heading', { name: 'Rien à porter.' })).toBeVisible();
  await page.getByLabel('Un autre sujet').fill('Un emploi en juin');
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'J’ai prié' }).click();
  await expect(page.getByText('✓ Porté', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Passer à l’attente' }).click();
  await page.getByRole('button', { name: 'Éteindre l’écran' }).click();
  await page.getByRole('button', { name: 'Rallumer l’écran' }).click();
  await page.getByLabel('J’entends').fill('Demande pardon à Paul');
  await vieillir(page, 7500);
  await page.getByRole('button', { name: 'Amen', exact: true }).last().click();

  await expect(page.getByRole('heading', { name: 'Amen.' })).toBeVisible();
  await expect(page.getByText('2 mercis · 1 demande portée')).toBeVisible();
  await expect(page.getByPlaceholder('Ce qu’Il m’a montré')).toHaveValue('Demande pardon à Paul');
  await page.getByPlaceholder('Une seule chose').fill('Appeler Paul ce soir');
  await page.getByRole('button', { name: 'Enregistrer 125 min' }).click();

  await expect(page.getByRole('heading', { name: 'Ton psaume.' })).toBeVisible();
  await expect(page.getByText('Tu es bon, et tu ne changes pas,')).toBeVisible();
  await expect(page.getByText('Merci pour la santé,')).toBeVisible();
  await page.getByRole('button', { name: 'À voix haute' }).click();
  await expect(page.getByText('1 sur 3')).toBeVisible();
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: /Touche pour continuer/ }).click();
  await page.getByRole('button', { name: 'Terminer' }).click();

  // L'accueil : le ciel, la décision à tenir.
  await expect(page.getByRole('link', { name: /^2 grâces en/ })).toBeVisible();
  await expect(page.getByText('Tu as tout porté.')).toBeVisible();
  await page.getByRole('button', { name: /Aujourd’hui, tu as dit Appeler Paul ce soir/ }).click();
  await expect(page.getByRole('button', { name: /Appeler Paul ce soir/ })).toHaveAttribute('aria-pressed', 'true');

  // Le projet a avancé, l'année et la journée voient le temps.
  await onglet(page, 'Projets');
  await expect(page.getByRole('link', { name: 'Sept jours de merci : jour 1 sur 7' })).toBeVisible();
  await onglet(page, 'Parcours');
  await expect(page.getByRole('link', { name: /^2 h 05 seul avec Lui/ })).toBeVisible();
  await page.getByRole('link', { name: /cette semaine/ }).click();
  await expect(page.getByRole('img', { name: '2 h 05 de prière' })).toBeVisible();
  await expect(page.getByRole('button', { name: /J’ai décidé d’obéir Appeler Paul ce soir/ })).toBeVisible();

  // Le rapport de Luther Life voit le temps au point PA.
  await va(page, '/rapports');
  await expect(page.getByRole('button', { name: 'PA : modifier les valeurs' })).toContainText('2h05');
});

test('le cahier : personnes, sujets, réponse, grâces ; jour difficile et temps déjà fait', async ({ page }) => {
  await page.goto('/priere/personnes');
  await page.getByRole('button', { name: 'Ajouter quelqu’un' }).click();
  const gens = page.getByRole('dialog', { name: 'Ajouter quelqu’un' });
  await gens.getByLabel('Prénom').fill('Anne');
  await gens.getByLabel('Ce que je demande').fill('La paix');
  await gens.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await page.getByRole('button', { name: 'J’ai prié' }).click();
  await expect(page.getByText('Anne · Famille · prié 1 fois')).toBeVisible();

  await page.getByRole('navigation', { name: 'Cahier' }).getByRole('link', { name: 'Sujets' }).click();
  await page.getByRole('button', { name: 'Nouveau sujet' }).click();
  const feuille = page.getByRole('dialog', { name: 'Nouveau sujet' });
  await feuille.getByLabel('Je demande').fill('Un travail');
  await feuille.getByRole('button', { name: 'Anne' }).click();
  await feuille.getByRole('button', { name: 'Porter ce sujet' }).click();
  await expect(page.getByRole('heading', { name: 'Un travail' })).toBeVisible();
  await page.getByRole('button', { name: 'Il a répondu' }).click();
  await expect(page.getByRole('heading', { name: 'Il a répondu.' })).toBeVisible();
  await page.getByRole('button', { name: 'Revenir remercier' }).click();
  await expect(page.getByRole('button', { name: '✓ Dans ton ciel' })).toBeVisible();
  await page.getByRole('button', { name: 'Corriger' }).click();
  await page.getByLabel('Comment ? (facultatif)').fill('Embauchée lundi');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText('Embauchée lundi')).toBeVisible();

  await va(page, '/priere/grace');
  await page.getByLabel('Ta grâce').fill('Le repas');
  await page.getByRole('button', { name: 'Déposer' }).click();
  await expect(page.getByText('Déposée. Ta 2e grâce.')).toBeVisible();

  await va(page, '/priere/eux/anne');
  await page.getByLabel('À toi').fill('tu m’as relevée');
  await page.getByRole('button', { name: 'Ajouter à mon psaume' }).click();
  await va(page, '/priere/cahier');
  await expect(page.getByText('Merci pour le repas')).toBeVisible();
  await expect(page.getByText('Mon cœur se réjouit parce que tu m’as relevée')).toBeVisible();
  await page.getByRole('button', { name: /Merci pour le repas/ }).click();
  await page.getByRole('button', { name: 'Retirer du psaume' }).click();
  await expect(page.getByText('Merci pour le repas')).toHaveCount(0);

  await va(page, '/priere/difficile');
  await page.getByRole('button', { name: 'Juste là' }).click();
  await expect(page.getByText('Je suis là.')).toBeVisible();
  await vieillir(page, 600);
  await va(page, '/priere');
  await page.getByRole('button', { name: /^Amen, arrêter/ }).click();
  await page.getByRole('dialog', { name: 'Ton temps de prière' }).getByRole('button', { name: 'Enregistrer', exact: true }).click();

  await va(page, '/priere/temps-fait');
  await page.getByRole('button', { name: 'Hier' }).click();
  await page.getByRole('button', { name: 'Plus', exact: true }).click();
  await page.getByRole('button', { name: 'Ajouter 35 min' }).click();
  await va(page, '/priere/parcours');
  await expect(page.getByRole('link', { name: /^45 min seul avec Lui/ })).toBeVisible();

  // Un temps noté par erreur se retire, aussi au point PA.
  await va(page, '/priere/journee');
  await page.getByRole('button', { name: 'Retirer', exact: true }).click();
  await page.getByRole('button', { name: 'Toucher encore pour retirer' }).click();
  await va(page, '/priere/parcours');
  await expect(page.getByRole('link', { name: /^35 min seul avec Lui/ })).toBeVisible();

  await va(page, '/priere/reglages');
  await page.getByRole('button', { name: 'Plus : Merci' }).click();
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByRole('button', { name: 'Prier · 21 min' })).toBeVisible();
  await page.getByRole('button', { name: 'Merci seul' }).click();
  await expect(page.getByRole('heading', { name: 'Merci' })).toBeAttached();
  await expect(page.getByRole('button', { name: 'Amen', exact: true })).toBeVisible();
});
