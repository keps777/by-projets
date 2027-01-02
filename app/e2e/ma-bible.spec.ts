import { expect, test, type Page } from '@playwright/test';

// Captures facultatives : BIBLE_CAPTURES=<dossier> (nuit et jour, iPhone 17 Pro Max).
const DOSSIER = process.env.BIBLE_CAPTURES;
if (DOSSIER) test.use({ viewport: { width: 440, height: 956 } });
async function capture(page: Page, nom: string) {
  if (!DOSSIER) return;
  await page.waitForTimeout(350);
  for (const theme of ['nuit', 'jour']) {
    await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${DOSSIER}/${nom}-${theme}.png` });
  }
  await page.evaluate(() => { document.documentElement.dataset.theme = 'nuit'; });
}

test('Bible : lire, surligner, noter, compter, corriger, méditer avec RDQD', async ({ page }) => {
  test.setTimeout(150_000);
  const erreurs: string[] = [];
  page.on('pageerror', (e) => erreurs.push(String(e)));
  const bouton = (nom: string | RegExp) => page.getByRole('button', typeof nom === 'string' ? { name: nom, exact: true } : { name: nom });
  const onglet = (nom: string) => page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: nom, exact: true });
  const titre = (nom: string | RegExp) => page.getByRole('heading', typeof nom === 'string' ? { name: nom, exact: true } : { name: nom });
  const verset = (n: number) => bouton(`Verset ${n}`);
  const choisirLivre = bouton('Choisir un livre et un chapitre');

  // On part de zéro
  await page.goto('/ma-bible');
  await expect(titre('Ouvre ta Bible')).toBeVisible();
  await expect(page.getByRole('progressbar', { name: 'Chapitres' })).toHaveAttribute('aria-valuenow', '0');
  await capture(page, '01-aujourdhui-vide');
  await onglet('Cahier').click();
  await expect(page.getByText(/Aucun surlignage/)).toBeVisible();
  await capture(page, '02-cahier-vide');

  // Lire : choisir Jean 3, changer de version
  await onglet('Lire').click();
  await expect(choisirLivre).toContainText('Genèse 1');
  await expect(verset(1)).toContainText('Au commencement');
  await choisirLivre.click();
  await page.getByRole('tab', { name: 'Nouveau Testament' }).click();
  await capture(page, '03-choisir-livre');
  await bouton('Jean').click();
  await capture(page, '04-choisir-chapitre');
  await bouton(/^Jean 3, pas encore lu/).click();
  await expect(choisirLivre).toContainText('Jean 3');
  await expect(verset(16)).toContainText('Car Dieu a tant aimé');
  await capture(page, '05-lire');
  await bouton('Darby').click();
  await expect(verset(16)).toContainText('Car Dieu a tant aimé');
  await bouton('Les deux').click();
  await expect(bouton('Verset 16, Darby')).toBeVisible();
  await capture(page, '06-les-deux');
  await bouton('Louis Segond').click();
  await expect(bouton('Verset 16, Darby')).toHaveCount(0);

  // Surligner deux versets en un toucher
  await verset(16).click();
  await verset(17).click();
  await expect(page.getByRole('toolbar', { name: 'Actions sur Jean 3:16-17' })).toBeVisible();
  await capture(page, '07-selection');
  await bouton('Surligner en jaune').click();
  await expect(page.locator('.tm.plein')).toHaveCount(2);

  // Des mots dans un verset
  await verset(18).click();
  await bouton('Mots').click();
  const volet = page.getByRole('dialog', { name: 'Surligner des mots' });
  await volet.getByRole('button', { name: 'Celui', exact: true }).first().click();
  await volet.getByRole('button', { name: /^lui/ }).first().click();
  await capture(page, '08-mots');
  await volet.getByRole('button', { name: 'Surligner les mots en vert' }).click();
  await expect(page.locator('mark[data-couleur="vert"]')).toHaveText(/^Celui qui croit en lui$/);
  // La dernière couleur passe devant
  await verset(19).click();
  await expect(page.locator('.selection .dernier')).toHaveAttribute('aria-label', 'Surligner en vert');
  await bouton('Annuler la sélection').click();

  // La sélection de texte de l'iPhone
  await page.evaluate(() => {
    const zone = document.querySelector('[data-mots="s3.20"] .tm')!;
    const noeud = [...zone.childNodes].find((n) => n.nodeType === 3 && n.textContent!.trim())!;
    const r = document.createRange();
    r.setStart(noeud, 6); r.setEnd(noeud, 14);
    document.getSelection()!.removeAllRanges(); document.getSelection()!.addRange(r);
  });
  await expect(page.locator('.selection b')).toContainText('«');
  await bouton('Surligner en rose').click();
  await expect(page.locator('mark[data-couleur="rose"]')).toHaveCount(1);

  // Retirer puis annuler
  await verset(17).click();
  await bouton('Retirer le surlignage').click();
  await expect(page.locator('.tm.plein')).toHaveCount(1);
  await bouton('Annuler').click();
  await expect(page.locator('.tm.plein')).toHaveCount(2);

  // Une note
  await verset(16).click();
  await bouton('Note').click();
  await page.getByRole('textbox', { name: 'Ta note' }).fill('Tant aimé : voilà l’Évangile');
  await bouton('Enregistrer la note').click();
  await expect(page.locator('.texte-note')).toHaveText('Tant aimé : voilà l’Évangile');
  await capture(page, '09-surligne');

  // Surligneur : un toucher surligne, un autre efface
  await bouton('Réglages de lecture').click();
  await bouton('Texte plus grand').click();
  await capture(page, '10-reglages');
  await bouton(/^Surligneur/).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Fermer' }).click();
  await verset(1).click();
  await expect(page.locator('.tm.plein')).toHaveCount(3);
  await verset(1).click();
  await expect(page.locator('.tm.plein')).toHaveCount(2);
  await bouton(/Surligneur allumé/).click();

  // Compter : le chapitre, annuler, puis de nouveau
  await bouton('Chapitre lu, au suivant').click();
  await expect(choisirLivre).toContainText('Jean 4');
  await expect(page.getByRole('status').filter({ hasText: 'Jean 3 noté comme lu' })).toBeVisible();
  await capture(page, '11-chapitre-lu');
  await bouton('Annuler').click();
  await expect(choisirLivre).toContainText('Jean 3');
  await expect(page.getByText('Pas encore noté comme lu')).toBeVisible();
  await bouton('Chapitre lu, au suivant').click();
  await bouton('Chapitre précédent').click();
  await expect(page.getByText('Jean 3 : lu 1 fois')).toBeVisible();
  await expect(bouton('Chapitre suivant').last()).toBeVisible();
  await bouton(/Compter une relecture/).click();
  await expect(page.getByText('Jean 3 : lu 2 fois')).toBeVisible();

  await onglet('Aujourd’hui').click();
  await expect(titre('Reprends à Jean 3')).toBeVisible();
  await expect(page.getByRole('link', { name: /^Aujourd’hui : 2 chapitres/ })).toBeVisible();
  await expect(page.getByText('Jean 3', { exact: true })).toBeVisible();
  await expect(page.getByRole('progressbar', { name: 'Chapitres' })).toHaveAttribute('aria-valuenow', '1');
  await expect(page.getByRole('progressbar', { name: 'Versets' })).toHaveAttribute('aria-valuenow', '36');
  await capture(page, '12-aujourdhui');

  // Les livres : cocher des chapitres, un testament déjà lu, corriger
  await onglet('Livres').click();
  await expect(bouton('Changer de livre : Jean')).toBeVisible();
  await bouton('Cocher plusieurs').click();
  await bouton(/^Jean 1,/).click();
  await bouton(/^Jean 2,/).click();
  await bouton('Noter 2 chapitres comme déjà lus').click();
  await expect(page.getByText('3 sur 21 lus')).toBeVisible();
  await bouton(/^Jean 1, lu 1 fois/).click();
  await capture(page, '13-chapitre');
  await page.getByRole('dialog').getByRole('button', { name: /Retirer la lecture/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Fermer' }).click();
  await expect(page.getByText('2 sur 21 lus')).toBeVisible();
  await bouton('J’ai déjà lu…').click();
  await bouton('Le Nouveau Testament').click();
  await bouton(/^Confirmer : noter 258 chapitres/).click();
  await expect(page.getByText('21 sur 21 lus · livre lu 1 fois')).toBeVisible();
  await capture(page, '14-livres');
  await bouton('Annuler').click();
  await expect(page.getByText('2 sur 21 lus')).toBeVisible();

  // Le cahier : surlignages, filtres, noms des couleurs, historique
  await onglet('Cahier').click();
  await expect(page.locator('.passage')).toHaveCount(3);
  await bouton('Nommer mes couleurs').click();
  await page.getByRole('textbox', { name: 'Nom de la couleur jaune' }).fill('Promesses');
  await bouton('Terminé').click();
  await expect(page.locator('.passage').filter({ hasText: 'Promesses' })).toHaveCount(1);
  await capture(page, '15-surlignages');
  await bouton('Filtrer : Vert').click();
  await expect(page.locator('.passage')).toHaveCount(1);
  await bouton('Filtrer : Vert').click();
  await bouton('Médités RDQD').click();
  await expect(page.getByText('Rien avec ces filtres.')).toBeVisible();
  await bouton('Médités RDQD').click();
  await page.locator('.passage').filter({ hasText: 'Promesses' }).click();
  await capture(page, '16-passage');
  await page.getByRole('dialog').getByRole('button', { name: 'Ouvrir dans le texte' }).click();
  await expect(choisirLivre).toContainText('Jean 3');
  await expect(verset(16)).toBeInViewport();
  await onglet('Cahier').click();
  await bouton('Historique').click();
  await capture(page, '17-historique');
  await expect(bouton(/^Retirer la lecture :/)).toHaveCount(3);
  await bouton('Retirer la lecture : Jean 3').first().click();
  await expect(bouton(/^Retirer la lecture :/)).toHaveCount(2);

  // Méditer dans RDQD : le passage s'ouvre à l'écriture
  await onglet('Lire').click();
  await choisirLivre.click();
  await page.getByRole('tab', { name: 'Nouveau Testament' }).click();
  await bouton('Jean').click();
  await bouton(/^Jean 1,/).click();
  await verset(4).click();
  await verset(5).click();
  await bouton('Méditer dans RDQD').click();
  await expect(bouton('Écrire sur Jean 1:4-5')).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('textbox', { name: 'Nouveau point' }).fill('La lumière luit');
  await bouton('Ajouter le point').click();
  await expect(page.getByRole('textbox', { name: 'Point 1 de Jean 1:4-5' })).toHaveValue('La lumière luit');
  // Un surlignage fait dans RDQD
  await bouton('Surligner en bleu').click();
  await capture(page, '18-rdqd-surligner');
  await bouton('Fait · prières').click();
  await bouton('Fait · titre').click();
  await bouton('Enregistrer dans mon cahier').click();
  await expect(page.getByRole('heading', { name: 'Mon cahier' })).toBeVisible();

  // Retour à la Bible (sans recharger) : versets médités et surlignage de RDQD
  await page.evaluate(() => { history.pushState(null, '', '/ma-bible/lire?l=43&c=1'); dispatchEvent(new PopStateEvent('popstate')); });
  await expect(choisirLivre).toContainText('Jean 1');
  await expect(verset(4).locator('.tm.plein')).toHaveCount(1);
  const mention = bouton(/^Médité le /);
  await expect(mention).toBeVisible();
  await capture(page, '19-medite');
  await mention.click();
  await expect(page.getByRole('article')).toContainText('Jean 1:4-5');
  await expect(page.getByRole('article')).toContainText('La lumière luit');

  // L'ancien écran /bible voit les mêmes surlignages ; la Bible reprend où l'on était
  await page.waitForTimeout(600);
  await page.goto('/bible?l=43&c=3&v=darby');
  await expect(page.locator('.vs.surl')).toHaveCount(2);
  await page.waitForTimeout(600);
  await page.goto('/ma-bible/lire');
  await expect(choisirLivre).toContainText('Jean 1');
  await expect(verset(4).locator('.tm.plein')).toHaveCount(1);
  expect(erreurs).toEqual([]);
});

test('Bible : le temps de lecture va au point BR', async ({ page }) => {
  await page.clock.install();
  await page.goto('/ma-bible/lire?l=43&c=3');
  await expect(page.getByRole('button', { name: 'Verset 16' })).toBeVisible();
  for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, 200); await page.clock.runFor(30_000); }
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'Aujourd’hui' }).click();
  await expect(page.getByRole('link', { name: /^Aujourd’hui : 2 min/ })).toBeVisible();
});

test('Bible : lisible hors ligne une fois les textes gardés', async ({ page, context }) => {
  test.setTimeout(90_000);
  await page.goto('/ma-bible/lire?l=1&c=1');
  await expect(page.getByRole('button', { name: 'Verset 1', exact: true })).toContainText('Au commencement');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(async () => (await (await caches.open('bible-v2')).keys()).length), { timeout: 40_000 }).toBe(134);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('button', { name: 'Choisir un livre et un chapitre' }).click();
  await page.getByRole('tab', { name: 'Nouveau Testament' }).click();
  await page.getByRole('button', { name: 'Apocalypse', exact: true }).click();
  await page.getByRole('button', { name: /^Apocalypse 22,/ }).click();
  await expect(page.getByRole('button', { name: 'Verset 21', exact: true })).toContainText('Que la grâce');
});

test('Bible : le chrono reste sous les yeux, se met en pause et reprend', async ({ page }) => {
  await page.clock.install();
  await page.goto('/ma-bible/lire?l=44&c=6');
  const chrono = page.getByRole('timer', { name: 'Chrono de lecture' });
  await expect(chrono).toHaveText('00:00');
  await page.clock.runFor(65_000);
  await expect(chrono).toHaveText(/^01:0\d$/);
  await page.getByRole('button', { name: 'Mettre le chrono en pause' }).click();
  const arret = await chrono.textContent();
  await page.clock.runFor(60_000);
  await expect(chrono).toHaveText(arret!);
  await page.getByRole('button', { name: 'Reprendre le chrono' }).click();
  await page.clock.runFor(10_000);
  await expect(chrono).not.toHaveText(arret!);
});

test('Bible : avec un découpage, les versets se suivent dans leur paragraphe', async ({ page }) => {
  const debuts = Array.from({ length: 66 }, (_, l) => (l === 43 ? [[1], [1], [1], [1], [1], [1, 8]] : []));
  await page.route('**/bible/lsg/paragraphes.json', (r) => r.fulfill({ json: debuts }));
  await page.goto('/ma-bible/lire?l=44&c=6');
  const paragraphes = page.locator('.texte p.para');
  await expect(paragraphes).toHaveCount(2);
  await expect(paragraphes.first().getByRole('button', { name: /^Verset/ })).toHaveCount(7);
  await page.getByRole('button', { name: 'Verset 3', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Verset 3', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Les deux', exact: true }).click();
  await expect(paragraphes).toHaveCount(0);
});

test('Bible : l’accueil dit la journée, les projets du jour et le mois', async ({ page }) => {
  test.setTimeout(90_000);
  await page.clock.install({ time: new Date('2027-01-15T14:00:00-05:00') });
  const journee = (nom: RegExp) => page.getByRole('link', { name: nom });
  const fait = page.getByRole('region', { name: 'Fait aujourd’hui' });
  const mois = page.getByRole('region', { name: 'Le mois' });
  const sections = page.getByRole('navigation', { name: 'Sections' });

  // Rien de fixé, rien de lu : on le dit.
  await page.goto('/ma-bible');
  await expect(journee(/^Aujourd’hui : 0 chapitre, 0 min de lecture, .* Pas d’objectif du jour/)).toBeVisible();
  await expect(mois.getByRole('heading', { name: 'Janvier 2027' })).toBeVisible();
  await expect(mois.getByText('Aucun projet de lecture en janvier.')).toBeVisible();
  await capture(page, '20-accueil-vide');

  // Le projet se fixe dans Luther Life (modèle « 7 chapitres par jour »).
  await fait.getByRole('link', { name: /Aucun projet de lecture/ }).click();
  await page.getByRole('button', { name: 'Créer le sous-projet' }).click();
  await expect(page).not.toHaveURL(/nouveau-sous-projet/);

  // Sans recharger : l'écriture locale peut attendre l'horloge simulée.
  await page.evaluate(() => { history.pushState(null, '', '/ma-bible/lire?l=43&c=3'); dispatchEvent(new PopStateEvent('popstate')); });
  await expect(page.getByRole('button', { name: 'Verset 16', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Chapitre lu, au suivant' }).click();
  await expect(page.getByRole('button', { name: 'Choisir un livre et un chapitre' })).toContainText('Jean 4');
  await page.getByRole('button', { name: 'Chapitre lu, au suivant' }).click();
  await expect(page.getByRole('button', { name: 'Choisir un livre et un chapitre' })).toContainText('Jean 5');
  await sections.getByRole('link', { name: 'Aujourd’hui' }).click();

  await expect(journee(/^Aujourd’hui : 2 chapitres sur 7, .* Reste 5 ch\. et 45 min/)).toBeVisible();
  await expect(page.getByText('Jean 3-4')).toBeVisible();
  await expect(fait.getByRole('link', { name: '7 chapitres par jour : 2 ch. aujourd’hui. Reste 5 ch. sur 7 ch.' })).toBeVisible();
  await expect(fait.getByRole('link', { name: '7 chapitres par jour : 0 min aujourd’hui. Reste 45 min sur 45 min' })).toBeVisible();
  await expect(mois.getByRole('link', { name: '15 janvier : 2 chapitres, objectif pas atteint' })).toBeVisible();
  await expect(mois.getByRole('link', { name: '7 chapitres par jour, janvier : 0 %, 2 ch. sur 217 ch.' })).toBeVisible();
  expect(await page.evaluate(() => { const d = document.querySelector('.defile')!; return d.scrollWidth - d.clientWidth; })).toBe(0);
  await capture(page, '21-accueil');

  // Un jour du calendrier ouvre ses lectures ; les mois passés se remontent.
  await mois.getByRole('link', { name: /^14 janvier/ }).click();
  await expect(page.getByText('Aucun chapitre noté le jeudi 14 janvier 2027.')).toBeVisible();
  await page.getByRole('button', { name: 'Tous les jours' }).click();
  await expect(page.getByRole('button', { name: /^Retirer la lecture :/ })).toHaveCount(2);
  await sections.getByRole('link', { name: 'Aujourd’hui' }).click();
  await mois.getByRole('button', { name: 'Mois précédent' }).click();
  await expect(mois.getByRole('heading', { name: 'Décembre 2026' })).toBeVisible();
});
