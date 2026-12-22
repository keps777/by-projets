import { expect, test, type Page } from '@playwright/test';

const ajd = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto' }).format(new Date());
const ilYA = (n: number) => new Date(Date.parse(`${ajd}T12:00:00Z`) - n * 86_400_000).toISOString().slice(0, 10);

/** Feuille de partage simulée : le texte partagé est gardé dans la page. */
async function simulerLePartage(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { partages: string[] };
    w.partages = [];
    Object.defineProperty(navigator, 'share', { configurable: true, value: async (d: { text: string }) => { w.partages.push(d.text); } });
  });
}
const partages = (page: Page) => page.evaluate(() => (window as unknown as { partages: string[] }).partages);

async function completerPA(page: Page, heures: string) {
  await page.getByRole('button', { name: 'Compléter PA' }).click();
  const volet = page.getByRole('dialog', { name: 'Saisir un jour' });
  await volet.getByRole('group', { name: 'Temps' }).getByRole('textbox').first().fill(heures);
  await volet.getByRole('group', { name: 'Temps' }).getByRole('textbox').first().blur();
  await volet.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(volet).toBeHidden();
}

test('Compte-rendu : compléter, envoyer, rattraper, faire le point, relire', async ({ page }) => {
  await simulerLePartage(page);
  await page.goto('/compte-rendu');
  await expect(page.getByRole('heading', { name: 'Rendre compte.' })).toBeVisible();
  const message = page.getByTestId('message');
  await expect(page.getByRole('button', { name: 'Groupe de prière · 5' })).toHaveAttribute('aria-pressed', 'true');

  // Compléter ce qui manque : même saisie que dans les Rapports.
  await completerPA(page, '1');
  await expect(message).toContainText('*PA* : 1h00');
  const texte = (await message.textContent())!;

  // Les points hors du message restent accessibles.
  await page.getByRole('button', { name: /autres points, hors de ce message/ }).click();
  await expect(page.getByRole('button', { name: 'Compléter FRÈRES' })).toBeVisible();

  // Envoyer : la feuille de partage reçoit exactement l'aperçu, et le jour est marqué.
  await page.getByRole('button', { name: 'Envoyer mon compte-rendu' }).click();
  await expect(page.getByText(/✓ Envoyé le/)).toBeVisible();
  expect(await partages(page)).toEqual([texte]);
  await expect(page.getByRole('button', { name: 'Envoyer à nouveau' })).toBeVisible();

  // Le texte est celui de Luther Life, et les Rapports voient l'envoi.
  await page.goto('/rapports');
  await expect(page.getByText(/Envoyé le/)).toBeVisible();
  await page.getByRole('button', { name: 'Exporter le rapport' }).click();
  await expect(page.locator('.bulle')).toHaveText(texte, { useInnerText: true });

  // Une correction après l'envoi se voit.
  await page.goto('/compte-rendu');
  await completerPA(page, '2');
  await expect(page.getByText(/Modifié depuis l’envoi/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Renvoyer mon compte-rendu' })).toBeVisible();

  // Un jour passé saisi ouvre le rattrapage.
  await page.goto(`/compte-rendu/jour/${ilYA(2)}`);
  await completerPA(page, '3');
  await page.getByRole('link', { name: 'Rattraper', exact: true }).click();
  const jours = page.getByRole('region', { name: 'Jours non envoyés' }).getByRole('listitem');
  await expect(jours).toHaveCount(2);
  await jours.last().getByRole('button', { name: /^Envoyer le/ }).click();
  await expect(jours).toHaveCount(1);
  await page.getByRole('button', { name: 'Envoyer ce jour' }).click();
  await expect(page.getByText('Tout est à jour')).toBeVisible();
  const envois = await partages(page);
  expect(envois.at(-2)).toContain('*PA* : 3h00');

  // La semaine : totaux et synthèse, dans le format des Rapports.
  await page.getByRole('link', { name: 'Bilan' }).click();
  await expect(page.getByRole('listitem', { name: 'PA' })).toBeVisible();
  await expect(message).toContainText('*Rapport de la semaine ·');
  await page.getByRole('button', { name: 'Ajouter jours tenus et séries' }).click();
  await expect(message).toContainText('*Jours tenus*');
  await page.getByRole('button', { name: 'Envoyer la semaine' }).click();
  await expect.poll(async () => (await partages(page)).at(-1)).toContain('*Rapport de la semaine ·');
  await page.getByRole('button', { name: 'Mois', exact: true }).click();
  await expect(message).toContainText('*Rapport du mois ·');

  // L'historique garde ce qui est parti.
  await page.getByRole('link', { name: 'Historique' }).click();
  await expect(page.getByRole('button', { name: /Envoyé le.*Groupe de prière · 5/ })).toHaveCount(4);
  await page.getByRole('button', { name: /Semaine \d+/ }).click();
  await expect(page.getByTestId('texte-envoye')).toContainText('*Rapport de la semaine ·');
});

test('Compte-rendu : la croisade entre dans le message, un chrono oublié est signalé', async ({ page }) => {
  await page.goto('/rapports');
  await page.getByRole('button', { name: /Ajouter une croisade/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: /Enregistrer/ }).click();
  await page.getByRole('button', { name: 'Lancer un chrono pour PA' }).click();

  await page.getByRole('link', { name: 'Rapports' }).waitFor();
  await page.goto('/compte-rendu');
  const message = page.getByTestId('message');
  await expect(message).toContainText('* Day : 1/40');
  await page.getByRole('button', { name: /Un profil ZTF écouté/ }).click();
  await expect(message).toContainText('* Un profil ZTF écouté : Oui, 1/40');

  await expect(page.getByText(/pas encore compté/)).toBeVisible();
  await page.screenshot({ path: 'test-results/compte-rendu-chrono.png' });
  await page.getByRole('button', { name: 'Arrêter et valider' }).click();
  const volet = page.getByRole('dialog', { name: 'Fin de la session' });
  await volet.getByRole('button', { name: '+5 min' }).click();
  await volet.getByRole('button', { name: 'Valider la session' }).click();
  await expect(page.getByText(/pas encore compté/)).toBeHidden();
  await expect(message).toContainText(/\*PA\* : 0h05/);
});
