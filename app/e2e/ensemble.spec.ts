import { expect, test, type Page } from '@playwright/test';

// « Ensemble » (spec §40) : prier à plusieurs, le temps au point PWO (une seule fois), le cahier, les projets, l'exaucé.
const DIRECT = 'luther-life:ensemble:direct';
const JOURS = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'];
const aujourdhui = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto' }).format(new Date());
const jourSemaine = (new Date(`${aujourdhui}T12:00:00Z`).getUTCDay() + 6) % 7;

/** Fait comme si la prière avait commencé il y a `secondes` de plus. */
async function vieillir(page: Page, secondes: number): Promise<void> {
  await page.evaluate(([cle, s]) => {
    const d = JSON.parse(localStorage.getItem(cle as string)!) as { depuis: number };
    localStorage.setItem(cle as string, JSON.stringify({ ...d, depuis: d.depuis - (s as number) * 1000 }));
  }, [DIRECT, secondes]);
  await page.reload();
}

/** Change d'écran sans recharger (un rechargement couperait l'écriture locale en cours). */
const va = (page: Page, chemin: string) => page.evaluate((c) => { history.pushState(null, '', c); dispatchEvent(new PopStateEvent('popstate')); }, chemin);
const onglet = (page: Page, nom: string) => page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: nom }).click();
const feuille = (page: Page, nom: string) => page.getByRole('dialog', { name: nom });

test('à deux : préparer, prier en direct, noter, exaucer ; le temps une seule fois au point PWO', async ({ page }) => {
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(String(e)));
  await page.goto('/ensemble');
  await expect(page.getByRole('heading', { name: 'Prier ensemble.' })).toBeVisible();
  await expect(page.getByText('Là où deux ou trois.')).toBeVisible();

  await page.getByRole('button', { name: '+ Quelqu’un' }).click();
  const qui = feuille(page, 'Ajouter quelqu’un');
  await expect(qui.getByText(/rien de délicat/)).toBeVisible();
  await qui.getByLabel('Prénom').fill('Paul');
  await qui.getByRole('button', { name: JOURS[jourSemaine] }).click();
  await qui.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^(Ce soir|Aujourd’hui), avec Paul$/);

  await page.getByRole('button', { name: '+ Un sujet' }).click();
  const s = feuille(page, 'Nouveau sujet');
  await s.getByLabel('Le sujet').fill('La mère de Paul');
  await s.getByLabel('Le point précis').fill('La paix');
  await s.getByRole('button', { name: 'Paul' }).click();
  await s.getByRole('button', { name: 'Porter ce sujet' }).click();

  await page.getByRole('button', { name: 'Prier maintenant' }).click();
  const prep = feuille(page, 'Préparer la prière');
  await expect(prep.getByRole('button', { name: 'Paul', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await prep.getByLabel('Ajouter un sujet').fill('Le stage de Grâce');
  await prep.getByRole('button', { name: 'Porter ce sujet' }).click();
  await prep.getByRole('button', { name: 'Commencer' }).click();

  await expect(page.getByText('À toi', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'La mère de Paul' })).toBeVisible();
  await page.getByRole('button', { name: 'Tour suivant' }).click();
  await expect(page.getByText('Paul prie')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Le stage de Grâce' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Tour suivant' })).toHaveCount(0);

  // Pause, sortie, rechargement : la prière est gardée.
  await page.getByRole('button', { name: 'Pause' }).click();
  await expect(page.getByText('En pause')).toBeVisible();
  await page.getByRole('button', { name: 'Reprendre' }).click();
  await vieillir(page, 600);
  await page.getByRole('button', { name: 'Quitter la prière' }).click();
  await page.reload();
  await page.getByRole('button', { name: /^Reprendre la prière · 10:/ }).click();
  await page.getByRole('button', { name: 'Reprendre' }).click();
  await page.getByRole('button', { name: /^Amen/ }).click();

  await expect(page.getByRole('heading', { name: 'Qu’as-tu reçu ?' })).toBeVisible();
  await expect(page.getByText('10 min ensemble')).toBeVisible();
  await expect(page.getByText('Notées au point PWO')).toBeVisible();
  await page.getByRole('button', { name: 'Réponse', exact: true }).click();
  await page.getByLabel('Ta page').fill('C’est oui. Je commence en janvier.');
  await page.getByRole('button', { name: 'Le stage de Grâce' }).click();
  await page.getByRole('button', { name: 'Garder dans le cahier' }).click();

  await expect(page.getByRole('heading', { name: 'Exaucé.' })).toBeVisible();
  await expect(page.getByText('prié à 2')).toBeVisible();
  await expect(page.getByLabel('La réponse')).toHaveValue('C’est oui. Je commence en janvier.');
  await page.getByRole('button', { name: 'Rendre grâce ensemble' }).click();
  const message = feuille(page, 'Message à envoyer');
  await expect(message.getByLabel('Message')).toHaveValue(/Le stage de Grâce/);
  await expect(message.getByRole('link', { name: 'Ouvrir dans WhatsApp' })).toHaveAttribute('href', /^https:\/\/wa\.me\/\?text=/);
  await message.getByRole('button', { name: 'Fermer' }).click();
  await expect(page.getByRole('button', { name: '✓ Grâce rendue' })).toBeVisible();

  await onglet(page, 'Cahier');
  await expect(page.getByText(/^1 page en/)).toBeVisible();
  await onglet(page, 'Parcours');
  await expect(page.getByText('prière exaucée')).toBeVisible();
  await expect(page.getByText('10 min avec Paul')).toBeVisible();

  // La page de Paul, et le rapport de Luther Life : le temps y est une seule fois.
  await va(page, '/ensemble/porte');
  await page.getByRole('link', { name: 'Paul' }).click();
  await expect(page.getByRole('img', { name: /ensemble|Première prière/ })).toBeVisible();
  await page.getByLabel('Une promesse').fill('L’appeler lundi');
  await page.getByRole('button', { name: 'Ajouter la promesse' }).click();
  await page.getByRole('button', { name: 'L’appeler lundi', exact: true }).click();
  await expect(page.getByRole('button', { name: 'L’appeler lundi', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await va(page, '/rapports');
  await expect(page.getByRole('button', { name: 'PWO : modifier les valeurs' })).toContainText(/10/);
  await expect(page.getByRole('button', { name: 'PWO : modifier les valeurs' })).not.toContainText(/20/);
  expect(erreurs).toEqual([]);
});

test('projets : N jours, chaîne, veille ; corriger et supprimer en deux touches', async ({ page }) => {
  await page.goto('/ensemble/projets');
  const nouveau = async (nom: string, sorte?: string) => {
    await page.getByRole('button', { name: 'Nouveau projet' }).click();
    const f = feuille(page, 'Nouveau projet');
    if (sorte) await f.getByRole('button', { name: sorte }).click();
    await f.getByLabel('Son nom').fill(nom);
    await f.getByRole('button', { name: 'Commencer' }).click();
  };

  await nouveau('21 jours pour Marc');
  await expect(page.getByRole('img', { name: 'Chemin de 21 jours, 0 priés' })).toBeVisible();
  await page.getByRole('button', { name: 'J’ai prié aujourd’hui' }).click();
  await expect(page.getByRole('button', { name: 'Jour 1 prié' })).toBeVisible();
  await page.getByRole('button', { name: '+ Noter un signe' }).click();
  await page.getByLabel('Le signe').fill('Un café accepté');
  await page.getByRole('button', { name: 'Garder' }).click();
  await expect(page.getByText('« Un café accepté »')).toBeVisible();

  await page.getByRole('button', { name: 'Retour' }).click();
  await nouveau('Chaîne pour l’opération', 'Chaîne de prière');
  await page.getByRole('button', { name: '6 h, libre', exact: true }).click();
  await feuille(page, 'Cette heure').getByRole('button', { name: 'Moi' }).click();
  await feuille(page, 'Cette heure').getByRole('button', { name: 'Prendre cette heure' }).click();
  await expect(page.getByRole('button', { name: '6 h, Moi', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Demander des heures' }).click();
  await expect(feuille(page, 'Message à envoyer').getByLabel('Message')).toHaveValue(/Quelle heure prends-tu/);
  await feuille(page, 'Message à envoyer').getByRole('button', { name: 'Fermer' }).click();

  await page.getByRole('button', { name: 'Retour' }).click();
  await nouveau('Veille du Nouvel An', 'Veille');
  await page.getByLabel('Ajouter un invité').fill('Sarah');
  await page.getByRole('button', { name: 'Ajouter l’invité' }).click();
  await page.getByRole('button', { name: 'Sarah a dit oui' }).click();
  await expect(page.getByText('1 sur 1 ont dit oui')).toBeVisible();

  await page.getByRole('button', { name: 'Modifier le projet' }).click();
  const f = feuille(page, 'Modifier le projet');
  await f.getByRole('button', { name: 'Supprimer ce projet' }).click();
  await f.getByRole('button', { name: 'Toucher encore pour supprimer' }).click();
  await expect(page.getByText('2 projets en cours')).toBeVisible();
  await expect(page.getByText('Veille du Nouvel An')).toHaveCount(0);

  // Trop court : rien n'est noté.
  await onglet(page, 'Aujourd’hui');
  await page.getByRole('button', { name: 'Prier maintenant' }).click();
  await feuille(page, 'Préparer la prière').getByRole('button', { name: 'Commencer' }).click();
  await page.getByRole('button', { name: /^Amen/ }).click();
  await expect(page.getByText('Moins de 30 secondes')).toBeVisible();
  await expect(page.getByText('min ensemble')).toHaveCount(0);
});
