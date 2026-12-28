import { expect, test, type Page } from '@playwright/test';

// « Bâtir » (spec §36) : un lien par personne (dirigeant, codisciple, future compagne). Noms inventés.
async function ajouter(page: Page, nom: string, lien: string) {
  await page.goto('/batir');
  await page.getByRole('button', { name: 'Ajouter une personne' }).click();
  await page.getByLabel(/^Son nom/).fill(nom);
  await page.getByRole('group', { name: 'Quel lien ?' }).getByRole('button', { name: lien }).click();
  await page.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await expect(page.getByRole('heading', { name: `${nom} et Moi` })).toBeVisible();
  return new URL(page.url()).pathname;
}
const onglet = (page: Page, nom: string) => page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: nom, exact: true }).click();
const feuille = (page: Page, nom: string) => page.getByRole('dialog', { name: nom });

test('un dirigeant : prier, le point relu, une parole devenue consigne', async ({ page }) => {
  const adresse = await ajouter(page, 'Le Fr Barnabé', 'Dirigeant');
  await expect(page.getByText('Bâtir · Mon dirigeant')).toBeVisible();
  await expect(page).toHaveTitle('Le Fr Barnabé et Moi');
  await page.getByRole('button', { name: 'J’ai prié' }).click();
  await expect(page.getByText('Tu as prié pour lui aujourd’hui')).toBeVisible();
  await expect(page.getByRole('link', { name: /Notre pont.*1 pierre ce mois/ })).toBeVisible();

  await page.getByRole('button', { name: 'Relire et envoyer sur WhatsApp' }).click();
  const point = feuille(page, 'Mon point de la semaine');
  await expect(point.getByLabel('Mon message')).toHaveValue(/^Bonjour\. Voici mon point de la semaine/);
  await expect(point.getByRole('link', { name: 'Ouvrir WhatsApp' })).toHaveAttribute('href', /^https:\/\/wa\.me\/\?text=/);
  await page.keyboard.press('Escape');

  await onglet(page, 'Rencontres');
  await page.getByRole('button', { name: 'Noter ce qu’il vient de me dire' }).click();
  await feuille(page, 'Ce qu’il vient de me dire').getByLabel('Ses mots').fill('Finis ce que tu commences.');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByRole('button', { name: 'En faire une consigne' }).click();
  await expect(page.getByText('devenue une consigne')).toBeVisible();
  await page.getByRole('button', { name: '+ Ajouter une question' }).click();
  await page.getByLabel('Ma question').fill('Par où commencer ?');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByRole('checkbox', { name: 'Par où commencer ?' }).click();
  await expect(page.getByRole('checkbox', { name: 'Par où commencer ?' })).toBeChecked();

  await onglet(page, 'Consignes');
  await page.getByRole('checkbox', { name: 'Finis ce que tu commences.' }).click();
  await expect(page.getByRole('heading', { name: 'Faites' })).toBeVisible();
  await onglet(page, 'Honorer');
  await page.getByRole('checkbox', { name: 'Arriver en avance' }).click();

  // Les fonctions communes restent là, avec les onglets du lien, et tout tient après un rechargement.
  await page.waitForTimeout(500);
  await page.goto(`${adresse}/pont`);
  await expect(page.getByRole('heading', { name: 'Notre pont' })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Le pont : 3 pierres ce mois/ })).toBeVisible();
  await onglet(page, 'Aujourd’hui');
  await page.getByRole('link', { name: 'Promesses', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: 'Consignes' })).toBeVisible();
});

test('un codisciple : le défi, la franchise et la prière, ses marques notées par moi', async ({ page }) => {
  await ajouter(page, 'Silas', 'Codisciple');
  await page.getByRole('button', { name: 'Choisir le défi' }).click();
  const defi = feuille(page, 'Le défi de la semaine');
  await defi.getByRole('button', { name: 'Mémoriser un verset' }).click();
  await defi.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByRole('button', { name: /^Moi : 0 sur 1/ }).click();
  await expect(page.getByRole('button', { name: /^Moi : 1 sur 1/ })).toBeVisible();
  await expect(page.getByText('La part de Silas, c’est toi qui la notes.')).toBeVisible();

  await page.getByRole('button', { name: '+ Pour moi' }).click();
  await page.getByLabel('Le sujet').fill('Me lever tôt');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByRole('button', { name: 'A-t-il prié ?' }).click();
  await expect(page.getByRole('button', { name: 'Il a prié ✓' })).toBeVisible();

  await page.getByRole('button', { name: /Aucun échange noté/ }).click();
  await expect(page.getByText('Vous vous êtes parlé aujourd’hui')).toBeVisible();

  await onglet(page, 'Franchise');
  await page.getByRole('button', { name: 'Envoyer mes réponses à Silas' }).click();
  await expect(page.getByText('Réponds d’abord à une question, ou écris un mot')).toBeVisible();
  await page.getByRole('group', { name: 'Ai-je témoigné ?' }).getByRole('button', { name: 'Oui' }).click();
  await page.getByRole('checkbox', { name: 'Silas a répondu cette semaine' }).click();
  await expect(page.getByText('1 sur 8 où nous avons tous les deux répondu')).toBeVisible();
  await page.getByRole('button', { name: 'Envoyer mes réponses à Silas' }).click();
  await expect(page.getByLabel('Mon message')).toHaveValue('Mes réponses de la semaine :\n• Ai-je témoigné ? Oui');
  await page.keyboard.press('Escape');
  await onglet(page, 'Prière');
  await expect(page.getByRole('heading', { name: 'Pour Silas' })).toBeVisible();
  await onglet(page, 'Défis');
  await expect(page.getByRole('heading', { name: 'Nos défis' })).toBeVisible();
});

test('une future compagne : tout commence vide, puis je note', async ({ page }) => {
  await ajouter(page, 'Abigaïl', 'Future compagne');
  await expect(page.getByRole('button', { name: 'Choisir la date visée pour le mariage' })).toBeVisible();
  await expect(page.getByText('noter ma page')).toHaveCount(2);
  await expect(page.getByText('Aucune pour l’instant')).toBeVisible();
  await page.getByRole('button', { name: 'Choisir la date visée pour le mariage' }).click();
  await feuille(page, 'La date visée').getByLabel('Le mois du mariage').fill('2031-09');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText(/Mariage visé en septembre 2031 · dans \d+ mois/)).toBeVisible();
  await page.getByRole('button', { name: /Ce qu’une femme devrait savoir sur moi noter/ }).click();
  await page.getByLabel('La page où j’en suis').fill('12');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByRole('button', { name: 'Une page de plus : Ce qu’une femme devrait savoir sur moi' }).click();
  await expect(page.getByText('page 13/100')).toBeVisible();
  await page.getByRole('button', { name: 'Écrire', exact: true }).click();
  await page.getByLabel('Ma lettre').fill('Pour toi, un jour.');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText('1 écrite · à lui donner le jour venu')).toBeVisible();

  await onglet(page, 'Me préparer');
  await page.getByRole('button', { name: '+ Définir un but' }).click();
  await page.getByRole('button', { name: 'Tenir un budget' }).click();
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await page.getByRole('checkbox', { name: 'Tenir un budget' }).click();
  await page.getByRole('button', { name: '+ Écrire une limite' }).click();
  await page.getByLabel('Ma limite').fill('Rien de caché');
  await page.getByRole('button', { name: 'Enregistrer' }).click();

  await onglet(page, 'Questions');
  await page.getByRole('checkbox', { name: 'Qu’aimes-tu apprendre ?' }).or(page.getByRole('button', { name: 'Intellectuel' })).first().click();
  await page.getByRole('checkbox', { name: 'Qu’aimes-tu apprendre ?' }).click();
  await expect(page.getByRole('checkbox', { name: 'Qu’aimes-tu apprendre ?' })).toBeChecked();

  await onglet(page, 'Septembre 2031');
  await page.getByRole('button', { name: 'Prendre les étapes proposées' }).click();
  await page.getByRole('checkbox', { name: 'Demander conseil' }).click();
  await expect(page.getByText(/^Franchie le/)).toBeVisible();

  // Le lien se change ; ce qui est noté reste.
  await onglet(page, 'Aujourd’hui');
  await expect(page.getByText('Finances')).toBeVisible();
  await page.getByRole('button', { name: 'Modifier son prénom ou le lien' }).click();
  await page.getByRole('group', { name: 'Quel lien ?' }).getByRole('button', { name: 'Sans préciser' }).click();
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByRole('link', { name: 'Connaître' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'C’est fait' })).toBeVisible();
});
