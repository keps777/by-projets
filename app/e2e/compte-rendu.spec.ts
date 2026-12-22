import { expect, test, type Page } from '@playwright/test';

const ajd = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto' }).format(new Date());
const ilYA = (n: number) => new Date(Date.parse(`${ajd}T12:00:00Z`) - n * 86_400_000).toISOString().slice(0, 10);

const moisCourant = new Intl.DateTimeFormat('fr-CA', { timeZone: 'UTC', month: 'long' }).format(new Date(`${ajd}T12:00:00Z`));

/** Aujourd'hui et les deux jours d'avant sont envoyés ; on n'en compte que ceux du mois courant. */
const envoyesCeMois = [0, 1, 2].filter((n) => ilYA(n).slice(0, 7) === ajd.slice(0, 7)).length;

/** Feuille de partage simulée : le texte partagé est gardé dans la page. */
async function simulerLePartage(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { partages: string[] };
    w.partages = [];
    Object.defineProperty(navigator, 'share', { configurable: true, value: async (d: { text: string }) => { w.partages.push(d.text); } });
  });
}
const partages = (page: Page) => page.evaluate(() => (window as unknown as { partages: string[] }).partages);
const photo = (page: Page, nom: string) => page.screenshot({ path: `test-results/cr/${nom}.png` });

/** La saisie rapide, champ « Exact » : le nombre d'heures du jour. */
async function completerPA(page: Page, heures: string) {
  await page.getByRole('button', { name: /^Compléter PA / }).click();
  const volet = page.getByRole('dialog', { name: 'Saisie rapide' });
  const temps = volet.getByRole('group', { name: 'Mesure' }).getByRole('button', { name: /Temps/ });
  if (await temps.count()) await temps.click();
  await volet.getByRole('button', { name: 'Exact' }).click();
  for (const [nom, v] of [['min', '0'], ['s', '0'], ['h', heures]]) {
    await volet.getByRole('spinbutton', { name: nom, exact: true }).fill(v);
    await volet.getByRole('spinbutton', { name: nom, exact: true }).blur();
  }
  await expect(volet.getByTestId('valeur-saisie')).toHaveText(`${heures}h00`);
  await volet.getByRole('button', { name: 'Fermer' }).last().click();
  await expect(volet).toBeHidden();
}

/** Le texte exact du message, lu dans « Lire le message ». */
async function lireLeMessage(page: Page): Promise<string> {
  await page.getByRole('button', { name: 'Lire le message' }).click();
  const volet = page.getByRole('dialog', { name: 'Le message' });
  await volet.getByRole('button', { name: 'Texte exact' }).click();
  const texte = (await volet.getByTestId('message').textContent())!;
  await volet.getByRole('button', { name: 'Fermer' }).click();
  return texte;
}

test('Compte-rendu : compléter, envoyer, rattraper, faire le point, relire', async ({ page }) => {
  await page.setViewportSize({ width: 440, height: 956 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await simulerLePartage(page);
  await page.goto('/compte-rendu');
  await expect(page.getByRole('heading', { name: 'Rendre compte.' })).toBeVisible();

  // Pour qui : les préréglages des Rapports, et les points un par un.
  await page.getByRole('button', { name: /Pour Groupe de prière · 5/ }).click();
  const pour = page.getByRole('dialog', { name: 'Pour qui' });
  await expect(pour.getByRole('button', { name: 'Groupe de prière · 5' })).toHaveAttribute('aria-pressed', 'true');
  await photo(page, 'pour-qui');
  await pour.getByRole('button', { name: 'C’est bon' }).click();

  // La saisie rapide : un bouton ajoute, « Atteint » comble l'objectif.
  await page.getByRole('button', { name: /^Compléter PA / }).click();
  const volet = page.getByRole('dialog', { name: 'Saisie rapide' });
  await volet.getByRole('button', { name: '+15', exact: true }).click();
  await expect(volet.getByTestId('valeur-saisie')).toHaveText('0h15');
  await photo(page, 'saisie');
  await volet.getByRole('button', { name: 'Fermer' }).last().click();

  // Compléter ce qui manque : mêmes écritures que les Rapports.
  await completerPA(page, '1');
  const texte = await lireLeMessage(page);
  expect(texte).toContain('*PA* : 1h00');
  await photo(page, 'jour');
  await page.getByRole('button', { name: 'Lire le message' }).click();
  await photo(page, 'message');
  await page.getByRole('dialog', { name: 'Le message' }).getByRole('button', { name: 'Fermer' }).click();

  // Les points hors du message restent accessibles.
  await page.getByRole('button', { name: /hors message/ }).click();
  await expect(page.getByRole('button', { name: /^Compléter FRÈRES / })).toBeVisible();
  await page.getByRole('dialog', { name: 'Hors du message' }).getByRole('button', { name: 'Fermer' }).last().click();

  // Envoyer : la feuille de partage reçoit exactement le message, l'écran « Parti » s'affiche, le jour est marqué.
  await page.getByRole('button', { name: 'Envoyer mon compte-rendu' }).click();
  const parti = page.getByRole('dialog', { name: 'Compte-rendu parti' });
  await expect(parti.getByRole('heading', { name: 'Parti.' })).toBeVisible();
  await expect(parti).toContainText('1 soir d’affilée');
  await photo(page, 'parti');
  await parti.getByRole('button', { name: 'Terminé' }).click();
  expect(await partages(page)).toEqual([texte]);
  await expect(page.getByText(/· envoyé à/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Envoyer à nouveau' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Série : 1 soir/ })).toBeVisible();

  // Le texte est celui de Luther Life, et les Rapports voient l'envoi.
  await page.goto('/rapports');
  await expect(page.getByText(/Envoyé le/)).toBeVisible();
  await page.getByRole('button', { name: 'Exporter le rapport' }).click();
  await expect(page.locator('.bulle')).toHaveText(texte, { useInnerText: true });

  // Une correction après l'envoi se voit.
  await page.goto('/compte-rendu');
  await completerPA(page, '2');
  await expect(page.getByText(/· à renvoyer/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Renvoyer mon compte-rendu' })).toBeVisible();
  await page.getByRole('button', { name: 'Voir l’envoi' }).click();
  await expect(page.getByRole('dialog', { name: 'Texte envoyé' })).toContainText('*PA* : 1h00');
  await page.getByRole('dialog', { name: 'Texte envoyé' }).getByRole('button', { name: 'Fermer' }).last().click();
  await photo(page, 'renvoyer');

  // Un jour passé saisi ouvre le rattrapage.
  await page.goto(`/compte-rendu/jour/${ilYA(2)}`);
  await completerPA(page, '3');
  await page.getByRole('link', { name: /^Rattraper/ }).click();
  const jours = page.getByRole('list', { name: 'Jours non envoyés' }).getByRole('listitem');
  await expect(jours).toHaveCount(2);
  await photo(page, 'rattraper');
  await jours.last().getByRole('button', { name: /^Envoyer le/ }).click();
  await expect(jours).toHaveCount(1);
  await page.getByRole('button', { name: 'Envoyer ce jour' }).click();
  await expect(page.getByText('Tout est à jour')).toBeVisible();
  await photo(page, 'a-jour');
  const envois = await partages(page);
  expect(envois.at(-2)).toContain('*PA* : 3h00');

  // La semaine : totaux et synthèse, dans le format des Rapports.
  await page.getByRole('link', { name: 'Bilan' }).click();
  await expect(page.getByRole('listitem', { name: 'PA' })).toBeVisible();
  await photo(page, 'semaine');
  expect(await lireLeMessage(page)).toContain('*Rapport de la semaine ·');
  await page.getByRole('button', { name: 'Ajouter jours tenus et séries' }).click();
  expect(await lireLeMessage(page)).toContain('*Jours tenus*');
  await page.getByRole('button', { name: 'Envoyer la semaine' }).click();
  await expect.poll(async () => (await partages(page)).at(-1)).toContain('*Rapport de la semaine ·');
  await expect(page.getByRole('button', { name: 'Semaine envoyée ✓' })).toBeVisible();
  await page.getByRole('button', { name: 'Mois', exact: true }).click();
  await photo(page, 'mois');
  expect(await lireLeMessage(page)).toContain('*Rapport du mois ·');

  // L'historique garde ce qui est parti.
  await page.getByRole('link', { name: 'Historique' }).click();
  await expect(page.getByRole('img', { name: /: \d+ jours? envoyés?$/ }).last()).toHaveAccessibleName(`${moisCourant} : ${envoyesCeMois} jour${envoyesCeMois > 1 ? 's' : ''} envoyé${envoyesCeMois > 1 ? 's' : ''}`);
  const envoyes = page.getByRole('list', { name: 'Comptes-rendus envoyés' }).getByRole('button');
  await expect(envoyes).toHaveCount(4);
  await expect(envoyes.filter({ hasText: 'Groupe de prière · 5' })).toHaveCount(4);
  await photo(page, 'historique');
  await page.getByRole('button', { name: /Semaine du/ }).click();
  await expect(page.getByTestId('texte-envoye')).toContainText('*Rapport de la semaine ·');
});

test('Compte-rendu : la croisade entre dans le message, un chrono oublié est signalé, douze points restent lisibles', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/rapports');
  await page.getByRole('button', { name: /Ajouter une croisade/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: /Enregistrer/ }).click();
  await page.getByRole('button', { name: 'Lancer un chrono pour PA' }).click();

  await page.getByRole('link', { name: 'Rapports' }).waitFor();
  await page.goto('/compte-rendu');
  expect(await lireLeMessage(page)).toContain('* Day : 1/40');
  await page.getByRole('button', { name: /Un profil ZTF écouté/ }).click();
  expect(await lireLeMessage(page)).toContain('* Un profil ZTF écouté : Oui, 1/40');

  await page.getByRole('button', { name: /pas encore compté/ }).click();
  await photo(page, 'chrono');
  await page.getByRole('button', { name: 'Arrêter et valider' }).click();
  const volet = page.getByRole('dialog', { name: 'Fin de la session' });
  await volet.getByRole('button', { name: '+5 min' }).click();
  await volet.getByRole('button', { name: 'Valider la session' }).click();
  await expect(page.getByRole('button', { name: /pas encore compté/ })).toBeHidden();
  expect(await lireLeMessage(page)).toMatch(/\*PA\* : 0h05/);

  // Tous les points dans le message : la grille garde chaque code entier.
  await page.getByRole('button', { name: /^Pour / }).click();
  const pour = page.getByRole('dialog', { name: 'Pour qui' });
  const points = pour.getByRole('group', { name: 'Points à envoyer' }).getByRole('button');
  const total = await points.count();
  expect(total).toBeGreaterThanOrEqual(12);
  for (const b of await points.all()) if ((await b.getAttribute('aria-pressed')) === 'false') await b.click();
  await pour.getByRole('button', { name: 'C’est bon' }).click();
  await expect(page.getByRole('region', { name: 'Les points' }).getByRole('button', { name: /^Compléter / })).toHaveCount(total);
  for (const code of await page.locator('.code.dessous').all()) expect(await code.evaluate((e) => e.scrollWidth <= e.clientWidth + 1)).toBe(true);
  await photo(page, 'douze');
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'jour'));
  await photo(page, 'douze-jour');
});

test('Compte-rendu : « Atteint » comble l’objectif, et les pages d’un livre se notent d’un doigt', async ({ page }) => {
  await page.setViewportSize({ width: 440, height: 956 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // Un objectif de 2 h de prière, posé dans Luther Life.
  await page.goto('/projets/nouveau-sous-projet');
  await page.getByRole('button', { name: /^Prière/ }).first().click();
  await page.getByRole('button', { name: 'Créer le sous-projet' }).click();
  await expect(page).toHaveURL(/\/projets\/sous-projet\//);
  // Le temps d'écrire dans le cache local avant de recharger.
  await page.waitForTimeout(1500);

  await page.goto('/compte-rendu');
  await page.getByRole('button', { name: /^Compléter PA / }).click();
  const volet = page.getByRole('dialog', { name: 'Saisie rapide' });
  await expect(volet).toContainText('sur 2h00');
  await photo(page, 'objectif');
  await volet.getByRole('button', { name: /^Atteint · 2h00/ }).click();
  // Le point est tenu : la saisie passe au suivant.
  await expect(volet.getByRole('heading', { name: 'Prière seule' })).toBeHidden();
  await volet.getByRole('button', { name: 'Fermer' }).last().click();
  await expect(page.getByRole('button', { name: /^Compléter PA : .*2h00\/2h00.*tenu$/ })).toBeVisible();

  // Un livre ajouté dans la saisie complète se suit ensuite d'un doigt.
  await page.getByRole('button', { name: /^Compléter CL / }).click();
  await volet.getByRole('button', { name: /^Tout saisir/ }).click();
  const complet = page.getByRole('dialog', { name: 'Saisir un jour' });
  await complet.getByRole('button', { name: '+ Ajouter un livre' }).click();
  await complet.getByRole('textbox', { name: 'Titre du livre' }).fill('Un livre à moi');
  await complet.getByRole('textbox', { name: 'Pages au total' }).fill('100');
  await complet.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await complet.getByRole('button', { name: 'Fermer' }).last().click();
  await page.getByRole('button', { name: /^Compléter CL / }).click();
  await volet.getByRole('button', { name: 'Cinq pages de plus : Un livre à moi' }).click();
  await expect(volet).toContainText('Un livre à moi · 5/100 p');
  await photo(page, 'livre');
  await volet.getByRole('button', { name: 'Fermer' }).last().click();
  expect(await lireLeMessage(page)).toContain('Un livre à moi : 5/100p (+5p auj.)');
});
