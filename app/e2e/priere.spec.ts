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

/** Le chrono libre lancé il y a plus longtemps : le temps total et l'onglet actif vieillissent ensemble. */
async function vieillirOnglet(page: Page, secondes: number): Promise<void> {
  await page.evaluate((s) => {
    const l = JSON.parse(localStorage.getItem('luther-life:priere:libre') ?? 'null') as { depuis: number } | null;
    if (l?.depuis) localStorage.setItem('luther-life:priere:libre', JSON.stringify({ ...l, depuis: l.depuis - s * 1000 }));
  }, secondes);
  await vieillir(page, secondes);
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

  // La prière guidée se lance depuis un projet en jours (ici : les actions de grâce).
  await va(page, '/priere/projets');
  await page.getByRole('link', { name: /Sept jours de merci/ }).first().click();
  await page.getByRole('button', { name: 'Prier le jour 1' }).click();
  await expect(page.getByRole('heading', { name: 'Actions de grâce' })).toBeAttached();
  await page.getByRole('button', { name: /^Tu es bon/ }).click();
  await page.getByLabel('Merci pour').fill('La santé');
  await page.keyboard.press('Enter');
  await expect(page.getByText('✓ Merci pour la santé')).toBeVisible();

  // Pause, fermeture et reprise : la prière est gardée.
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('button', { name: 'Reprendre' }).click();
  await vieillir(page, 20);
  await page.getByRole('button', { name: '‹ Fermer' }).click();
  await page.reload();
  await page.getByRole('button', { name: /^Reprendre la prière/ }).click();
  await page.getByRole('button', { name: 'Reprendre' }).click();

  await vieillir(page, 7500);
  await page.getByRole('button', { name: 'Amen', exact: true }).last().click();

  await expect(page.getByRole('heading', { name: 'Amen.' })).toBeVisible();
  await page.getByPlaceholder('Ce qu’Il m’a montré').fill('Demande pardon à Paul');
  await page.getByPlaceholder('Une seule chose').fill('Appeler Paul ce soir');
  await page.getByRole('button', { name: 'Enregistrer 125 min' }).click();

  await expect(page.getByRole('heading', { name: 'Ton psaume.' })).toBeVisible();
  await expect(page.getByText('Merci pour la santé,')).toBeVisible();
  await page.getByRole('button', { name: 'Terminer' }).click();

  // L'accueil : la décision à tenir.
  await va(page, '/priere');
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
  // Une date fixe (l'horloge avance) : le 1er janvier, « Hier » tomberait dans l'année d'avant, hors du total du Parcours.
  await page.clock.install({ time: new Date('2027-01-15T14:00:00-05:00') });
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
  await page.getByRole('button', { name: 'Plus : Actions de grâce' }).click();
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await va(page, '/priere/reglages');
  await expect(page.getByRole('listitem').filter({ hasText: 'Actions de grâce' })).toContainText('7 min');
});

test('l’accueil : la journée, ce qui est fait par projet, puis le mois et sa complétude', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-15T14:00:00-05:00'));
  await page.goto('/priere');
  // Rien de fixé ni de fait : on le dit.
  await expect(page.getByRole('link', { name: /^Mon temps : aujourd’hui 0 min/ })).toContainText('Pas encore prié');
  await expect(page.getByRole('link', { name: /^Aucun projet de prière en cours/ })).toBeVisible();
  await expect(page.getByText('0 jour prié sur 15')).toBeVisible();
  await expect(page.getByText('Aucun projet de prière en janvier.')).toBeVisible();

  await va(page, '/priere/projets');
  await page.getByRole('button', { name: 'Nouvel objectif' }).click();
  const feuille = page.getByRole('dialog', { name: 'Nouvel objectif' });
  await feuille.getByLabel('Minutes').fill('30');
  await feuille.getByLabel('Son nom').fill('La garde du matin');
  await feuille.getByRole('button', { name: 'Me le fixer' }).click();
  await page.getByRole('button', { name: 'Nouveau projet' }).click();
  const defi = page.getByRole('dialog', { name: 'Nouveau projet' });
  await defi.getByLabel('Son nom').fill('Sept jours de merci');
  await defi.getByRole('button', { name: '7 j' }).click();
  await defi.getByRole('button', { name: 'Commencer 7 jours' }).click();
  await page.getByRole('button', { name: 'Jour 1', exact: true }).click();
  await va(page, '/priere/temps-fait');
  await page.getByRole('button', { name: 'Plus', exact: true }).click();
  await page.getByRole('button', { name: 'Ajouter 35 min' }).click();
  await va(page, '/priere');

  // 1. la journée, 2. chaque projet aujourd'hui, 3. le mois : dans cet ordre.
  await expect(page.getByRole('link', { name: /^Mon temps : aujourd’hui 35 min sur 30 min/ })).toContainText('✓ Objectif atteint');
  const fait = page.getByRole('region', { name: 'Fait aujourd’hui' });
  await expect(fait.getByRole('link', { name: 'La garde du matin : 35 min aujourd’hui. ✓ 30 min atteint' })).toBeVisible();
  await expect(fait.getByRole('link', { name: 'Sept jours de merci : jour 1 sur 7, prié aujourd’hui' })).toBeVisible();
  const mois = page.getByRole('region', { name: 'Le mois' });
  await expect(mois.getByRole('heading', { name: 'Janvier 2027' })).toBeVisible();
  await expect(mois.getByText('1 jour prié sur 15')).toBeVisible();
  await expect(mois.getByRole('link', { name: '15 janvier : 35 min, objectif atteint' })).toBeVisible();
  // L'objectif commencé le 15 : 17 jours à 30 min ; le défi : 1 jour sur 7.
  await expect(mois.getByRole('link', { name: 'La garde du matin, janvier : 6 %, 35 min sur 8 h 30' })).toBeVisible();
  await expect(mois.getByRole('link', { name: 'Sept jours de merci, janvier : 14 %, 1 jour prié sur 7' })).toBeVisible();
  const hauts = await page.locator('.priere a.temps, section[aria-label="Fait aujourd’hui"], section[aria-label="Le mois"]').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top));
  expect(hauts).toEqual([...hauts].sort((a, b) => a - b));
  await expect(page.getByRole('button', { name: 'Lancer le chrono' })).toBeVisible();

  // Le mois passé se revoit ; on ne va pas au-delà du mois en cours.
  await expect(mois.getByRole('button', { name: 'Mois suivant' })).toBeDisabled();
  await mois.getByRole('button', { name: 'Mois précédent' }).click();
  await expect(mois.getByRole('heading', { name: 'Décembre 2026' })).toBeVisible();
  await expect(mois.getByText('0 jour prié sur 31')).toBeVisible();
  await expect(mois.getByText('Aucun projet de prière en décembre.')).toBeVisible();
  await mois.getByRole('button', { name: 'Mois suivant' }).click();
  await mois.getByRole('link', { name: /^15 janvier/ }).click();
  await expect(page.getByRole('img', { name: '35 min de prière' })).toBeVisible();
});

const VINGT = ['Sujets de la semaine', ...Array.from({ length: 20 }, (_, i) => `${i + 1}. Sujet numéro ${i + 1}`)].join('\n');

test('un geste pour le chrono, des onglets qui se remplissent, un bulletin de vingt sujets', async ({ page }) => {
  await page.goto('/priere');
  await expect(page.getByRole('link', { name: /^Mon temps : aujourd’hui 0 min/ })).toBeVisible();

  // Le bulletin : collé, lu, coché à la puce.
  await onglet(page, 'Thèmes');
  await page.getByRole('button', { name: 'Nouveau bulletin' }).click();
  const feuille = page.getByRole('dialog', { name: 'Nouveau bulletin' });
  await feuille.getByLabel('Les sujets').fill(VINGT);
  await expect(feuille.getByText('20 sujets lus')).toBeVisible();
  await feuille.getByRole('button', { name: 'Créer · 20 sujets' }).click();
  await expect(page.getByRole('heading', { name: 'Sujets de la semaine' })).toBeVisible();
  await page.getByRole('button', { name: /Sujet numéro 1$/ }).click();
  await page.getByRole('button', { name: /Sujet numéro 2$/ }).click();
  await expect(page.getByRole('main').getByRole('status')).toHaveText('2/20');

  // Un seul geste depuis l'accueil.
  await onglet(page, 'Aujourd’hui');
  await page.getByRole('button', { name: 'Lancer le chrono' }).click();
  await expect(page.getByRole('heading', { name: 'Chrono de prière' })).toBeAttached();
  await page.getByRole('button', { name: /^Actions de grâce, / }).click();
  await expect(page.getByRole('button', { name: /^Actions de grâce, .*en prière/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('En prière · Actions de grâce')).toBeVisible();
  await page.getByLabel('Merci pour').fill('La santé');
  await page.keyboard.press('Enter');
  await expect(page.getByText('Merci pour la santé')).toBeVisible();
  await page.waitForTimeout(500);
  await vieillirOnglet(page, 300);

  // Tout est là après un rechargement ; on passe au bulletin, le merci garde son temps.
  await expect(page.getByRole('button', { name: /^Actions de grâce, 05:0\d, en prière/ })).toBeVisible();
  await page.getByRole('button', { name: /^Sujets de la semaine, 00:0\d, 2\/20/ }).click();
  await expect(page.getByRole('button', { name: /^Actions de grâce, 05:0\d$/ })).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: /Sujet numéro 3$/ }).click();
  await expect(page.getByRole('main').getByRole('status')).toHaveText('3/20');
  await page.waitForTimeout(500);
  await vieillirOnglet(page, 600);
  await expect(page.getByRole('button', { name: /^Sujets de la semaine, 10:0\d, 3\/20, en prière/ })).toBeVisible();

  // Fermer laisse courir ; la pause arrête tout.
  await page.getByRole('button', { name: '‹ Fermer' }).click();
  await expect(page.getByRole('link', { name: /^Mon temps : aujourd’hui 15 min/ })).toBeVisible();
  await page.getByRole('button', { name: /^Revenir au chrono · 15:/ }).click();
  await page.getByRole('button', { name: 'Pause' }).click();
  await expect(page.getByText('En pause', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Reprendre' }).click();

  await page.getByRole('button', { name: 'Amen', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Amen.' })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Actions de grâce' })).toContainText('5 min');
  await expect(page.getByText('1 point de bulletin prié · 1 merci')).toBeVisible();
  await page.getByRole('button', { name: 'Enregistrer 15 min' }).click();
  await expect(page.getByRole('heading', { name: 'Ton psaume.' })).toBeVisible();

  await va(page, '/priere');
  await expect(page.getByRole('link', { name: /^Mon temps : aujourd’hui 15 min, cette semaine 15 min/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Lancer le chrono' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Sujets de la semaine : 3 sur 20 priés aujourd’hui' })).toBeVisible();

  // Modifier garde les coches ; « Prier » sur la carte relance le chrono sur le bulletin.
  await page.getByRole('link', { name: /^Sujets de la semaine/ }).click();
  await page.getByRole('button', { name: 'Modifier' }).click();
  const corriger = page.getByRole('dialog', { name: 'Modifier le bulletin' });
  await corriger.getByLabel('Les sujets').fill((await corriger.getByLabel('Les sujets').inputValue()).replace('Sujet numéro 20', 'Le réveil'));
  await corriger.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByRole('main').getByRole('status')).toHaveText('3/20');
  await expect(page.getByRole('button', { name: /Le réveil$/ })).toBeVisible();
  await page.getByRole('button', { name: 'Prier ce bulletin' }).click();
  await expect(page.getByRole('button', { name: /^Sujets de la semaine, .*en prière/ })).toBeVisible();
  await page.getByRole('button', { name: 'Amen', exact: true }).click();
  await page.getByRole('button', { name: 'Ne pas enregistrer' }).click();
  await page.getByRole('button', { name: 'Toucher encore pour effacer ce temps' }).click();
  await expect(page.getByRole('button', { name: 'Lancer le chrono' })).toBeVisible();

  // Le compte-rendu (point PA) a le temps.
  await va(page, '/rapports');
  await expect(page.getByRole('button', { name: 'PA : modifier les valeurs' })).toContainText(/15/);
});

test('des objectifs comme dans Luther Life, nourris par la même saisie', async ({ page }) => {
  await page.goto('/priere/projets');
  await page.getByRole('button', { name: 'Nouvel objectif' }).click();
  const feuille = page.getByRole('dialog', { name: 'Nouvel objectif' });
  await feuille.getByRole('button', { name: 'Par semaine' }).click();
  await feuille.getByRole('button', { name: '7 h', exact: true }).click();
  await feuille.getByRole('button', { name: 'Me le fixer' }).click();
  await expect(page.getByRole('button', { name: /Prier 7 h par semaine 0 min \/ 7 h Reste 7 h cette semaine/ })).toBeVisible();

  await page.getByRole('button', { name: 'Nouvel objectif' }).click();
  await feuille.getByLabel('Minutes').fill('30');
  await feuille.getByLabel('Heures').fill('');
  await feuille.getByLabel('Son nom').fill('La garde du matin');
  await feuille.getByRole('button', { name: 'Me le fixer' }).click();

  await va(page, '/priere/temps-fait');
  await page.getByRole('button', { name: 'Plus', exact: true }).click();
  await page.getByRole('button', { name: 'Ajouter 35 min' }).click();
  await va(page, '/priere/projets');
  await expect(page.getByRole('button', { name: /La garde du matin 35 min \/ 30 min ✓ Atteint aujourd’hui/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /Prier 7 h par semaine 35 min \/ 7 h/ })).toBeVisible();

  await va(page, '/priere');
  await expect(page.getByRole('link', { name: /^Mon temps : aujourd’hui 35 min sur 30 min/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /^La garde du matin : 35 min aujourd’hui. ✓ 30 min atteint/ })).toBeVisible();

  // Archiver retire l'objectif, pas le temps.
  await va(page, '/priere/projets');
  await page.getByRole('button', { name: /La garde du matin/ }).click();
  const corriger = page.getByRole('dialog', { name: 'Modifier l’objectif' });
  await corriger.getByRole('button', { name: /^Archiver/ }).click();
  await corriger.getByRole('button', { name: 'Toucher encore pour archiver' }).click();
  await expect(page.getByRole('button', { name: /La garde du matin/ })).toHaveCount(0);
  await va(page, '/priere');
  await expect(page.getByRole('link', { name: /^Mon temps : aujourd’hui 35 min, cette semaine 35 min/ })).toBeVisible();
});

test('ajouter et supprimer des thèmes, ranger un bulletin dans chacun', async ({ page }) => {
  await page.goto('/priere/bulletins');
  await page.getByRole('button', { name: 'Nouveau thème' }).click();
  await page.getByLabel('Nom du thème').fill('Ma nation');
  await page.getByRole('button', { name: 'Ajouter le thème' }).click();
  await expect(page.getByRole('region', { name: 'Ma nation' })).toBeVisible();

  // Un bulletin dans Repentance, un autre dans le thème ajouté.
  for (const [theme, sujets] of [['Repentance', '1. L’orgueil\n2. La tiédeur'], ['Ma nation', '1. Les autorités\n2. La paix']]) {
    await page.getByRole('button', { name: `Ajouter un bulletin dans ${theme}` }).click();
    const feuille = page.getByRole('dialog', { name: 'Nouveau bulletin' });
    await feuille.getByLabel('Titre').fill(`Liste ${theme}`);
    await feuille.getByLabel('Les sujets').fill(sujets);
    await feuille.getByRole('button', { name: 'Créer · 2 sujets' }).click();
    await expect(page.getByRole('heading', { name: `Liste ${theme}` })).toBeVisible();
    await onglet(page, 'Thèmes');
  }

  // Au chrono, on prie le bulletin dans son thème.
  await page.getByRole('button', { name: 'Prier Repentance' }).click();
  await expect(page.getByText('En prière · Repentance')).toBeVisible();
  await page.getByRole('button', { name: /L’orgueil$/ }).click();
  await expect(page.getByRole('button', { name: /^Repentance, .*1\/2, en prière/ })).toBeVisible();

  // Un thème de plus, depuis le chrono : il devient actif.
  await page.getByRole('button', { name: 'Thème', exact: false }).filter({ hasText: /^\+Thème$/ }).click();
  await page.getByLabel('Nom du thème').fill('Intercession');
  await page.getByRole('button', { name: 'Ajouter le thème' }).click();
  await expect(page.getByText('En prière · Intercession')).toBeVisible();

  // Supprimer Repentance (deux appuis) : sa tuile part, son bulletin reste, sans thème.
  await page.getByRole('button', { name: /^Repentance, / }).click();
  await page.getByRole('button', { name: 'Supprimer le thème Repentance' }).click();
  await page.getByRole('button', { name: 'Confirmer : supprimer le thème Repentance' }).click();
  await expect(page.getByRole('button', { name: /^Repentance, / })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^Liste Repentance, / })).toBeVisible();
  await page.getByRole('button', { name: 'Amen', exact: true }).click();
  await page.getByRole('button', { name: 'Ne pas enregistrer' }).click();
  await page.getByRole('button', { name: 'Toucher encore pour effacer ce temps' }).click();

  // Le thème retiré laisse son bulletin « sans thème » ; on peut le remettre.
  await va(page, '/priere');
  await expect(page.getByRole('button', { name: /^Prier · / })).toHaveCount(0);
  await va(page, '/priere/bulletins');
  await expect(page.getByRole('region', { name: 'Sans thème' }).getByText('Liste Repentance')).toBeVisible();
  await page.getByRole('button', { name: '+ Repentance' }).click();
  await expect(page.getByRole('region', { name: 'Repentance' }).getByText('Liste Repentance')).toBeVisible();

  // Un thème ajouté se supprime aussi.
  await page.getByRole('button', { name: 'Supprimer le thème Ma nation' }).click();
  await page.getByRole('button', { name: 'Confirmer : supprimer le thème Ma nation' }).click();
  await expect(page.getByRole('region', { name: 'Ma nation' })).toHaveCount(0);
});

test('les deux cahiers : ouverts depuis « Actions de grâce », une page par miracle, lue comme un livre', async ({ page }) => {
  await page.goto('/priere/bulletins');
  const cahiers = page.getByRole('navigation', { name: 'Mes deux cahiers' });
  await expect(cahiers.getByRole('link', { name: 'Cahier d’actions de grâce : Pas encore de page' })).toBeVisible();
  await cahiers.getByRole('link', { name: 'Cahier de miracles personnels : Pas encore de page' }).click();

  await expect(page.getByRole('heading', { name: 'Cahier de miracles personnels' })).toBeVisible();
  await page.getByRole('button', { name: 'Nouveau miracle' }).click();
  const editeur = page.getByRole('dialog', { name: 'Nouveau miracle' });
  await expect(editeur.getByRole('textbox', { name: 'Contenu de la note' })).toBeFocused();
  await page.waitForTimeout(400);
  await page.keyboard.type('La porte ouverte');
  await page.keyboard.press('Enter');
  await page.keyboard.type('Le loyer est arrivé le matin même.');
  await editeur.getByRole('button', { name: 'Enregistrer' }).click();
  const signature = page.getByRole('dialog', { name: 'Lieu et date' });
  await signature.getByLabel('Lieu').fill('Douala');
  await signature.getByRole('button', { name: 'Enregistrer la page' }).click();
  await expect(page.getByRole('list', { name: 'Table des matières' })).toContainText('La porte ouverte');
  await expect(page.getByText('1 miracle', { exact: true })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Table des matières' })).toContainText('Douala');

  await page.getByRole('button', { name: 'Lire le cahier' }).click();
  await expect(page.getByRole('button', { name: 'Fermer la lecture' })).toBeVisible();
  await expect(page.getByText('Le loyer est arrivé le matin même.')).toBeAttached();
  await expect(page.getByText('miracle 1', { exact: true })).toBeAttached();
  await page.getByRole('button', { name: 'Fermer la lecture' }).click();
  await expect(page.getByRole('button', { name: 'Nouveau miracle' })).toBeVisible();

  // Le même livre est dans la bibliothèque de Luther Life ; le chrono montre aussi les deux cahiers.
  await va(page, '/carnet');
  await expect(page.getByRole('button', { name: 'Cahier de miracles personnels, 1 chapitres' })).toBeVisible();
  await va(page, '/priere');
  await page.getByRole('button', { name: 'Lancer le chrono' }).click();
  await page.getByRole('button', { name: /^Actions de grâce, / }).click();
  await expect(page.getByRole('link', { name: 'Cahier de miracles personnels : 1 miracle' })).toBeVisible();
});

test('10 retraites de 15 min : les ronds, le chrono visé, le temps noté', async ({ page }) => {
  await page.goto('/priere/projets');
  await page.getByRole('button', { name: /10 retraites de 15 min par jour/ }).click();
  await va(page, '/priere');
  const carte = page.getByRole('region', { name: 'Retraites du jour' });
  await expect(carte.getByRole('img', { name: '0 retraite sur 10' })).toBeVisible();
  await carte.getByRole('button', { name: 'Commencer la retraite 1 · 15 min' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Retraite de 15 min · encore' })).toBeVisible();
  await vieillir(page, 900);
  await expect(page.getByRole('status').filter({ hasText: '15 min : dis Amen' })).toBeVisible();
  await page.getByRole('button', { name: 'Amen', exact: true }).last().click();
  await page.getByRole('button', { name: 'Enregistrer 15 min' }).click();
  await va(page, '/priere');
  await expect(carte.getByRole('img', { name: '1 retraite sur 10' })).toBeVisible();
  await expect(carte.getByText('1 retraite faite en tout')).toBeVisible();
  await expect(carte.getByRole('button', { name: 'Commencer la retraite 2 · 15 min' })).toBeVisible();

  // Une retraite déjà faite se note sans heure, et peut se retirer.
  await carte.getByRole('button', { name: '+ Ajouter une retraite déjà faite' }).click();
  await expect(carte.getByRole('img', { name: '2 retraites sur 10' })).toBeVisible();
  await carte.getByRole('button', { name: 'Retirer la dernière ajoutée à la main' }).click();
  await expect(carte.getByRole('img', { name: '1 retraite sur 10' })).toBeVisible();
});
