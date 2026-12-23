import { expect, test, type Page } from '@playwright/test';

const a = (page: Page, iso: string) => page.clock.setFixedTime(new Date(iso));
const continuer = (page: Page) => page.getByRole('button', { name: 'Continuer' }).click();
const onglet = (page: Page, nom: string) => page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: nom, exact: true }).click();

test('Jeûner : premier jeûne guidé, prier, rompre, relire, voir les réponses', async ({ page }) => {
  await a(page, '2026-12-22T11:40:00-05:00');
  await page.goto('/jeuner');
  await expect(page.getByRole('heading', { level: 1, name: 'Cherche Dieu dans le jeûne' })).toBeVisible();
  await page.getByRole('button', { name: 'Prévoir mon premier jeûne' }).click();

  // Quatre questions, une par écran ; « retour » recule sans rien perdre.
  await expect(page.getByRole('button', { name: 'Continuer' })).toBeDisabled();
  await page.getByLabel('Ton intention').fill('La sagesse pour mes choix');
  await continuer(page);
  await expect(page.getByText('Malade, enceinte ou sous traitement')).toBeVisible();
  await page.getByRole('button', { name: 'Jusqu’à 18 h' }).click();
  await continuer(page);
  await page.getByRole('button', { name: 'Retour' }).click();
  await expect(page.getByRole('button', { name: 'Jusqu’à 18 h' })).toHaveAttribute('aria-pressed', 'true');
  await continuer(page);
  await page.getByRole('button', { name: 'Aujourd’hui' }).click();
  await page.getByRole('button', { name: 'Chaque semaine' }).click();
  await page.getByLabel('Nombre de jours').selectOption('5');
  await continuer(page);
  await page.getByRole('button', { name: 'Avec d’autres' }).click();
  await page.getByLabel('Prénoms').fill('Paul et Sarah');
  await page.getByRole('button', { name: 'Prévoir ce jeûne' }).click();

  // Le jeûne : des demandes, un chemin.
  await expect(page.getByRole('heading', { level: 1, name: 'La sagesse pour mes choix' })).toBeVisible();
  await expect(page.getByText('5 mardis · de 6 h à 18 h · eau permise')).toBeVisible();
  // « Retour » ne ramène pas dans les questions.
  await page.getByRole('button', { name: 'Retour' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Cherche Dieu dans le jeûne' })).toHaveCount(0);
  await expect(page).toHaveURL(/\/jeuner$/);
  await onglet(page, 'Mes jeûnes');
  await page.getByRole('link', { name: /La sagesse pour mes choix/ }).click();
  await page.getByLabel('Nouvelle demande').fill('Choisir le bon poste');
  await page.getByLabel('Nouvelle demande').press('Enter');
  await page.getByLabel('Nouvelle demande').fill('La paix à la maison');
  await page.getByLabel('Nouvelle demande').press('Enter');
  await page.getByRole('button', { name: /^Demander,/ }).click();
  await page.getByLabel('Nom de l’étape').fill('Chercher');
  await page.getByLabel('Nom de l’étape').blur();
  await expect(page.getByRole('button', { name: /^Chercher,/ })).toBeVisible();
  await page.getByRole('button', { name: 'Partager mon intention' }).click();
  await expect(page.getByLabel('Texte à partager')).toHaveValue(/Mon intention : La sagesse pour mes choix[\s\S]*• Choisir le bon poste/);

  // Aujourd'hui : les moments de prière, réglables.
  await onglet(page, 'Aujourd’hui');
  await expect(page.getByText('prochaine prière')).toBeVisible();
  await expect(page.getByText('dans 20 min')).toBeVisible();
  await page.getByRole('button', { name: 'Changer les heures' }).click();
  await page.getByLabel('Heure du moment 2').fill('13:00');
  await page.getByRole('button', { name: 'Garder ces heures' }).click();
  await expect(page.getByText('dans 1 h 20')).toBeVisible();

  await page.getByRole('button', { name: 'Prier maintenant' }).click();
  await continuer(page);
  await continuer(page);
  await expect(page.getByRole('list', { name: 'Tes demandes' })).toContainText('La paix à la maison');
  await page.getByRole('button', { name: 'Amen' }).click();
  await page.getByLabel('Ton texte').fill('Demande avant de choisir.');
  await page.getByRole('button', { name: 'Garder dans le cahier' }).click();

  // Un passage, lu dans les textes intégrés.
  await onglet(page, 'Aujourd’hui');
  await page.getByRole('link', { name: /Lire sur la prière/ }).click();
  await page.getByRole('link', { name: /Prier et jeûner en secret/ }).click();
  await expect(page.getByText('ton Père qui voit dans le secret').first()).toBeVisible();

  // Un seul jeûne par jour.
  await page.goto('/jeuner/prevoir');
  await page.getByLabel('Ton intention').fill('Autre chose');
  await continuer(page);
  await continuer(page);
  await page.getByRole('button', { name: 'Aujourd’hui' }).click();
  await expect(page.getByRole('alert')).toContainText('Un seul par jour');
  await expect(page.getByRole('button', { name: 'Continuer' })).toBeDisabled();

  // Le soir : rompre, relire, noter une réponse.
  await a(page, '2026-12-22T18:05:00-05:00');
  await page.goto('/jeuner');
  await page.getByRole('button', { name: 'Rompre en douceur' }).click();
  await expect(page.getByText('Louez l’Éternel, car il est bon')).toBeVisible();
  await page.getByRole('button', { name: 'J’ai rompu le jeûne' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Relis ta journée' })).toBeVisible();
  await page.getByRole('button', { name: 'Choisir le bon poste' }).click();
  await page.getByLabel('Comment Dieu a répondu').fill('Une porte s’est ouverte.');
  await page.getByRole('button', { name: 'Réponse reçue' }).click();
  await page.getByLabel('Qu’as-tu reçu ?').fill('Une paix pour attendre.');
  await page.getByLabel('Pour quoi dis-tu merci ?').fill('Merci pour cette journée.');
  await page.getByRole('button', { name: 'Garder', exact: true }).click();
  await expect(page.getByText('jeûne rompu à 18 h 05')).toBeVisible();

  // Le cahier : chercher (dès 4 mots), supprimer, annuler.
  await page.waitForTimeout(500); // laisse l’écriture locale se terminer avant de recharger
  await page.goto('/jeuner/ecrire?genre=demande');
  await page.getByLabel('Ton texte').fill('La patience.');
  await page.getByRole('button', { name: 'Garder dans le cahier' }).click();
  await page.getByLabel('Chercher dans le cahier').fill('journee');
  await expect(page.getByRole('link', { name: /Merci pour cette journée/ })).toBeVisible();
  await expect(page.getByText('La patience.')).toHaveCount(0);
  await page.getByRole('link', { name: /Merci pour cette journée/ }).click();
  await page.getByRole('button', { name: 'Supprimer ce mot' }).click();
  await expect(page.getByText('Merci pour cette journée.')).toHaveCount(0);
  await page.getByRole('button', { name: 'Annuler', exact: true }).click();
  await expect(page.getByText('Merci pour cette journée.')).toBeVisible();

  // Les réponses, puis modifier, supprimer, annuler.
  await onglet(page, 'Réponses');
  await expect(page.getByRole('img', { name: 'Ton année : 1 semaine de jeûne, 1 réponse reçue' })).toBeVisible();
  await page.getByRole('link', { name: /Une porte s’est ouverte/ }).click();
  await page.getByRole('button', { name: 'Prière exaucée' }).click();
  await page.getByLabel('Ce que Dieu a fait').fill('La paix est venue.');
  await page.getByRole('button', { name: 'Marquer exaucée' }).click();
  await expect(page.getByText('Exaucée le 22 décembre')).toBeVisible();
  await page.getByRole('link', { name: 'Modifier' }).click();
  await page.getByLabel('Ton intention').fill('La sagesse');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'La sagesse' })).toBeVisible();
  await page.getByRole('button', { name: 'Supprimer', exact: true }).click();
  await page.getByRole('button', { name: 'Confirmer la suppression' }).click();
  await expect(page.getByText('Rien encore.')).toBeVisible();
  await page.getByRole('button', { name: 'Annuler', exact: true }).click();
  await expect(page.getByRole('link', { name: /La sagesse/ })).toBeVisible();
});

test('Jeûner : sans les écrans, préparer la veille, terminer le soir', async ({ page }) => {
  await a(page, '2026-12-22T20:00:00-05:00');
  await page.goto('/jeuner/prevoir');
  await page.getByLabel('Ton intention').fill('Ma famille');
  await continuer(page);
  await page.getByRole('button', { name: /D’autre chose/ }).click();
  await expect(page.getByRole('button', { name: 'Continuer' })).toBeDisabled();
  await page.getByRole('button', { name: 'Les écrans' }).click();
  await continuer(page);
  await continuer(page);
  await page.getByRole('button', { name: 'Prévoir ce jeûne' }).click();
  await expect(page.getByText('1 jour · sans les écrans, jusqu’au soir')).toBeVisible();

  await onglet(page, 'Aujourd’hui');
  await expect(page.getByRole('heading', { level: 1, name: 'Demain, tu jeûnes' })).toBeVisible();
  await page.getByRole('button', { name: 'Préparer demain' }).click();
  await expect(page.getByText('Range ce dont tu te prives')).toBeVisible();
  await page.getByRole('button', { name: 'C’est prêt' }).click();
  await expect(page.getByText('Tout est prêt pour demain.')).toBeVisible();

  await a(page, '2026-12-23T21:10:00-05:00');
  await page.goto('/jeuner');
  await page.getByRole('button', { name: 'Terminer en douceur' }).click();
  await page.getByRole('button', { name: 'J’ai terminé' }).click();
  await page.getByRole('button', { name: 'Terminer', exact: true }).click();
  await expect(page.getByText('jeûne terminé à 21 h 10')).toBeVisible();
});
