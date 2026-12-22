import { expect, test, type Page } from '@playwright/test';

// « Prier » (spec §22) : le chrono, l'action de grâce guidée, les sujets, et le temps noté au point PA.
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

test('action de grâce guidée, psaume, puis le temps est noté', async ({ page }) => {
  await page.goto('/priere');
  await expect(page.getByRole('heading', { name: 'Prier.' })).toBeVisible();
  await page.getByRole('button', { name: 'Commencer à prier' }).click();
  await expect(page.getByRole('heading', { name: 'Merci pour qui tu es.' })).toBeVisible();
  await page.getByRole('button', { name: 'Ajouter à mon psaume : Tu es bon' }).click();
  await page.getByRole('button', { name: /^Tu es fidèle/ }).click();
  await expect(page.getByText(/grande est ta fidélité/)).toBeVisible();
  await page.getByLabel('Avec tes mots : Tu es fidèle').fill('tu ne m’as pas lâché.');
  await page.getByRole('button', { name: 'Le lui dire' }).click();
  await page.getByRole('textbox', { name: 'Avec tes mots', exact: true }).fill('La santé');
  await page.getByRole('button', { name: 'Continuer : La croix' }).click();
  await expect(page.getByRole('heading', { name: 'Merci pour ce que Jésus a fait.' })).toBeVisible();
  await page.getByRole('button', { name: 'Passer à : Aujourd’hui' }).click();
  await page.getByRole('link', { name: 'Des personnes' }).click();
  await page.getByRole('textbox', { name: 'Ajouter une personne' }).fill('Anne');
  await page.getByRole('button', { name: 'Ajouter la personne' }).click();
  await page.getByRole('button', { name: 'Anne', exact: true }).click();

  // La zone privée n'est gardée nulle part.
  await page.getByRole('link', { name: 'Ce qui pèse' }).click();
  await page.getByRole('textbox', { name: /Dis-lui ce qui pèse/ }).fill('un secret bien lourd');
  await page.getByRole('link', { name: 'D’avance' }).click();
  await page.getByRole('textbox', { name: 'Nouveau sujet de prière' }).fill('Un emploi en juin');
  await page.getByRole('button', { name: 'Ajouter le sujet' }).click();
  await page.getByRole('button', { name: 'Remercier d’avance : Un emploi en juin' }).click();
  await page.getByRole('button', { name: 'Voir mon psaume' }).click();

  await expect(page.getByRole('heading', { name: 'Ton psaume.' })).toBeVisible();
  for (const ligne of ['Tu es bon,', 'Ta fidélité s’est renouvelée ce matin : tu ne m’as pas lâché,', 'Merci pour la santé,', 'Merci pour Anne,', 'Merci d’avance : Un emploi en juin,']) await expect(page.getByText(ligne)).toBeVisible();
  await expect(page.getByText('car sa bonté demeure à toujours !').first()).toBeVisible();

  await vieillir(page, 7500);
  await expect(page.getByText('Tu es bon,')).toBeVisible();
  await page.getByRole('button', { name: /^Amen · 2:05:/ }).click();
  const feuille = page.getByRole('dialog', { name: 'Ton temps de prière' });
  await feuille.getByRole('button', { name: 'Enregistrer', exact: true }).click();
  await expect(feuille.getByText('C’est noté.')).toBeVisible();
  await feuille.getByRole('button', { name: 'Amen' }).click();
  await expect(page.getByRole('link', { name: /Aujourd’hui 2 h 05, cette semaine 2 h 05/ })).toBeVisible();
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('secret bien lourd');

  // Le rapport de Luther Life voit le temps au point PA.
  await page.goto('/rapports');
  await expect(page.getByRole('button', { name: 'PA : modifier les valeurs' })).toContainText('2h05');
});

test('juste prier : l’écran sombre et le chrono survivent au rechargement ; la durée se corrige', async ({ page }) => {
  await page.goto('/priere');
  await page.getByRole('button', { name: 'Juste prier, avec le chrono' }).click();
  await expect(page.getByText('Tu es en prière')).toBeVisible();
  await vieillir(page, 3600);
  await expect(page.getByRole('timer')).toContainText('1:00:');
  await page.getByRole('button', { name: 'Éteindre' }).click();
  await page.getByRole('button', { name: 'Rallumer l’écran' }).click();
  await page.getByRole('button', { name: /Mes sujets/ }).click();
  await page.getByRole('textbox', { name: 'Nouveau sujet de prière' }).fill('La paix chez nous');
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'La paix chez nous' }).click();
  await page.getByRole('button', { name: 'Amen' }).click();
  const feuille = page.getByRole('dialog', { name: 'Ton temps de prière' });
  await feuille.getByRole('button', { name: 'Reprendre la prière' }).click();
  await page.getByRole('button', { name: /^Revenir à la prière · 1:00:/ }).click();
  await page.getByRole('button', { name: 'Amen' }).click();
  await feuille.getByLabel('Heures').fill('2');
  await feuille.getByLabel('Minutes').fill('0');
  await feuille.getByRole('button', { name: 'Enregistrer', exact: true }).click();
  await feuille.getByRole('button', { name: 'Annuler cet enregistrement' }).click();
  await expect(page.getByRole('link', { name: /Aujourd’hui 0 min/ })).toBeVisible();

  // Un temps déjà fait.
  await page.getByRole('button', { name: 'Noter un temps déjà fait' }).click();
  const saisie = page.getByRole('dialog', { name: 'Noter un temps déjà fait' });
  await saisie.getByLabel('Minutes').fill('90');
  await saisie.getByRole('button', { name: 'Noter 1 h 30' }).click();
  await page.getByRole('dialog', { name: 'Ton temps de prière' }).getByRole('button', { name: 'Amen' }).click();
  await expect(page.getByRole('link', { name: /Aujourd’hui 1 h 30/ })).toBeVisible();
});

test('sujets : ajouter, porter, exaucer, revenir remercier ; jour difficile et « avec eux »', async ({ page }) => {
  await page.goto('/priere/sujets');
  await page.getByRole('textbox', { name: 'Nouveau sujet de prière' }).fill('La guérison de Paul');
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'J’ai prié : La guérison de Paul' }).click();
  await expect(page.getByText('demandé aujourd’hui · porté aujourd’hui')).toBeVisible();
  await page.getByRole('button', { name: /^La guérison de Paul/ }).click();
  await page.getByRole('button', { name: 'Dieu a répondu' }).click();
  await expect(page.getByRole('heading', { name: 'Dieu a répondu.' })).toBeVisible();
  await page.getByLabel('Comment ? (facultatif)').fill('Sorti de l’hôpital');
  await page.getByRole('button', { name: 'Revenir remercier' }).click();
  await expect(page.getByText('Tu as répondu : La guérison de Paul,')).toBeVisible();
  // On reste dans l'app (un rechargement dans la milliseconde couperait l'écriture locale en cours).
  await page.getByRole('button', { name: 'Amen' }).click();
  await page.getByRole('link', { name: 'Jusqu’ici' }).click();
  await expect(page.getByText('Il a répondu (1)')).toBeVisible();
  await expect(page.getByText('Sorti de l’hôpital')).toBeVisible();
  await expect(page.getByRole('link', { name: /1 merci/ })).toBeVisible();

  await page.goto('/priere');
  await page.getByRole('button', { name: 'Une grâce en 10 secondes' }).click();
  await page.getByRole('textbox', { name: 'Ta grâce' }).fill('Le repas');
  await page.keyboard.press('Enter');
  await page.getByRole('link', { name: 'Jour difficile' }).click();
  await page.getByPlaceholder('Merci pour…').fill('un lit');
  await page.getByRole('button', { name: 'Le lui dire' }).click();
  await expect(page.getByText('Merci pour un lit,')).toBeVisible();
  await expect(page.getByText('Merci pour le repas,')).toBeVisible();

  await page.getByRole('button', { name: 'Le prier à voix haute' }).click();
  await expect(page.getByText('1 sur 3')).toBeVisible();

  await page.goto('/priere/eux/anne');
  await page.getByLabel('Tu as relevé…').fill('mon courage');
  await page.getByRole('button', { name: 'Ajouter à mon psaume' }).click();
  await expect(page.getByText('Tu as relevé mon courage,')).toBeVisible();
});
