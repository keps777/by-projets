import { expect, test, type Page } from '@playwright/test';

// « Assemblée de maison » (spec §43) : fixer la première rencontre, préparer, inviter, vivre, prendre soin, multiplier, retirer.
test.use({ viewport: { width: 440, height: 956 } });

const a = (page: Page, iso: string) => page.clock.setFixedTime(new Date(iso));
const titre = (page: Page, nom: string) => expect(page.getByRole('heading', { level: 1, name: nom })).toBeVisible();
const bouton = (page: Page, nom: string | RegExp) => page.getByRole('button', { name: nom, exact: true }).click();
const onglet = (page: Page, nom: string) => page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: nom }).click();
const feuille = (page: Page) => page.getByRole('dialog');
/** Laisse l'écriture locale se finir avant de recharger. */
const recharger = async (page: Page) => { await page.waitForTimeout(500); await page.reload(); };

async function ajouter(page: Page, prenom: string, etape: string) {
  await bouton(page, 'Ajouter quelqu’un');
  await feuille(page).getByLabel('Prénom').fill(prenom);
  await feuille(page).getByRole('button', { name: etape, exact: true }).click();
  await feuille(page).getByRole('button', { name: 'Ajouter', exact: true }).click();
}

test('Assemblée : préparer, inviter, vivre, rappeler, grandir et retirer', async ({ page }) => {
  await a(page, '2026-12-28T09:00:00-05:00');
  await page.goto('/assemblee');
  await titre(page, 'Ouvrir sa maison.');
  await expect(page.getByText('Actes 2:46')).toBeVisible();

  // La première rencontre.
  await bouton(page, 'Fixer la première rencontre');
  await feuille(page).getByLabel('Nom de l’assemblée (facultatif)').fill('Béthel');
  await feuille(page).getByLabel('Jour').fill('2027-01-01');
  await feuille(page).getByLabel('Lieu (court)').fill('Chez moi');
  // La feuille porte le thème de l'application.
  await expect(feuille(page).getByRole('button', { name: 'Fixer la rencontre' })).toHaveCSS('min-height', '54px');
  await feuille(page).getByRole('button', { name: 'Fixer la rencontre' }).click();
  await titre(page, 'Se réunir.');
  await expect(page.getByRole('button', { name: /Prochaine rencontre · dans 4 jours Vendredi 1er janvier 19 h · Chez moi/ })).toBeVisible();

  // Les personnes.
  await onglet(page, 'Personnes');
  await titre(page, 'Prendre soin.');
  await ajouter(page, 'Sam', 'Membre');
  await ajouter(page, 'Léa', 'Prêt à animer');
  await ajouter(page, 'Marc', 'Invité');
  await expect(page.getByRole('region', { name: 'La maison' })).toContainText('Léa');
  await expect(page.getByRole('region', { name: 'Invités et nouveaux' })).toContainText('Marc');
  await page.getByRole('button', { name: /Sam/ }).click();
  await expect(feuille(page)).toContainText('Rien de sensible');
  await feuille(page).getByLabel('Prochain pas').fill('Animer la prière');
  await feuille(page).getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByRole('button', { name: /Sam Animer la prière Membre/ })).toBeVisible();

  // Le programme : passage, qui fait quoi, ordre, retrait et ajout.
  await onglet(page, 'Prochaine');
  const programme = page.getByRole('list', { name: 'Programme' });
  await expect(programme.getByRole('listitem')).toHaveCount(6);
  await programme.getByRole('button', { name: /La Parole/ }).click();
  await feuille(page).getByLabel('Passage').fill('Jean 15.1-8');
  await feuille(page).getByRole('button', { name: 'Léa', exact: true }).click();
  await feuille(page).getByRole('button', { name: 'Enregistrer' }).click();
  await expect(programme.getByRole('button', { name: /La Parole Jean 15\.1-8 Léa/ })).toBeVisible();
  await programme.getByRole('button', { name: /Repas/ }).click();
  await feuille(page).getByRole('button', { name: 'Retirer', exact: true }).click();
  await feuille(page).getByRole('button', { name: 'Toucher encore pour retirer' }).click();
  await expect(programme.getByRole('listitem')).toHaveCount(5);
  await bouton(page, 'Ajouter un moment');
  await feuille(page).getByRole('button', { name: 'Repas', exact: true }).click();
  await feuille(page).getByRole('button', { name: 'Moi', exact: true }).click();
  await feuille(page).getByRole('button', { name: 'Ajouter', exact: true }).click();
  await expect(programme.getByRole('listitem')).toHaveCount(6);

  // L'invitation : relue, puis envoyée par soi-même (aucun numéro dans le lien).
  await bouton(page, 'Inviter');
  await expect(feuille(page).getByLabel('Message')).toHaveValue(/« Béthel » se réunit vendredi 1er janvier à 19 h \(Chez moi\)[\s\S]*La Parole \(Jean 15\.1-8\)/);
  await expect(feuille(page).getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('href', /^https:\/\/wa\.me\/\?text=/);
  await feuille(page).getByRole('button', { name: 'Fermer' }).click();
  await bouton(page, 'Envoyer qui fait quoi');
  await expect(feuille(page).getByLabel('Message')).toHaveValue(/La Parole \(Jean 15\.1-8\) : Léa/);
  await feuille(page).getByRole('button', { name: 'Fermer' }).click();

  // Le jour J : présences, nouveau, prière, ce que Dieu a fait.
  await a(page, '2027-01-01T19:05:00-05:00');
  await recharger(page);
  await bouton(page, 'Vivre la rencontre');
  await titre(page, 'Vivre.');
  const presences = page.getByRole('group', { name: 'Présences' });
  await presences.getByRole('button', { name: 'Léa' }).click();
  await presences.getByRole('button', { name: /Marc/ }).click();
  await expect(presences.getByRole('button', { name: /Marc nouveau/ })).toHaveAttribute('aria-pressed', 'true');
  await page.getByLabel('Prénom d’un nouveau').fill('Noé');
  await page.getByLabel('Prénom d’un nouveau').press('Enter');
  await expect(page.getByRole('heading', { name: 'Présents · 3' })).toBeVisible();
  await expect(page.getByText('Je suis le vrai cep')).toBeVisible();
  await page.getByLabel('Nouveau sujet de prière').fill('Le travail de Sam');
  await page.getByLabel('Nouveau sujet de prière').press('Enter');
  await bouton(page, 'Plus : Décisions pour Christ');
  await page.getByLabel('Ce que Dieu a fait').fill('Une prière exaucée.');
  await recharger(page);
  await expect(page.getByLabel('Ce que Dieu a fait')).toHaveValue('Une prière exaucée.');
  await expect(page.getByRole('heading', { name: 'Présents · 3' })).toBeVisible();
  await bouton(page, 'Terminer la rencontre');

  // Ensuite : la semaine suivante, avec le même programme sans le passage, et l'absent à rappeler.
  await titre(page, 'Se réunir.');
  await expect(page.getByRole('button', { name: /Vendredi 8 janvier/ })).toBeVisible();
  await expect(programme.getByRole('button', { name: /La Parole Choisir le passage Léa/ })).toBeVisible();
  await expect(page.getByText('Le travail de Sam')).toBeVisible();
  await page.getByRole('link', { name: /Sam Pas là la dernière fois/ }).click();
  await titre(page, 'Prendre soin.');
  await feuille(page).getByRole('button', { name: 'Lui écrire' }).click();
  await expect(feuille(page).getByLabel('Message')).toHaveValue(/Salut Sam ! Tu nous as manqué[\s\S]*vendredi 8 janvier/);
  await bouton(page, 'C’est envoyé : retirer des absents');
  await expect(page.getByRole('region', { name: 'À rappeler' })).toHaveCount(0);

  // Grandir : les chiffres, la deuxième assemblée, corriger une rencontre.
  await onglet(page, 'Parcours');
  await titre(page, 'Grandir.');
  await expect(page.getByRole('img', { name: 'Présence : 3 le vendredi 1er janvier' })).toBeVisible();
  await expect(page.locator('dl > div').filter({ hasText: 'nouveaux' })).toContainText('2');
  const multiplication = page.getByRole('region', { name: 'Une deuxième assemblée' });
  await multiplication.getByLabel('Qui l’animera ?').selectOption({ label: 'Léa · Prêt à animer' });
  await multiplication.getByLabel('Où ?').fill('Chez Léa');
  await multiplication.getByLabel('Pour quand ?').fill('2027-06-04');
  await expect(multiplication).toContainText('3 sur 3');
  await multiplication.getByRole('button', { name: 'La deuxième assemblée est née' }).click();
  await expect(multiplication).toContainText('Elle est née');
  await page.getByRole('link', { name: /Vendredi 1er janvier/ }).click();
  await titre(page, 'Corriger.');
  await bouton(page, 'Plus : Baptêmes');
  await bouton(page, 'C’est corrigé');
  await titre(page, 'Grandir.');
  await expect(page.locator('dl > div').filter({ hasText: 'baptême' })).toContainText('1');

  // Retirer en deux touches : une personne, puis la rencontre.
  await onglet(page, 'Personnes');
  await page.getByRole('button', { name: /Noé/ }).click();
  await feuille(page).getByRole('button', { name: 'Supprimer Noé' }).click();
  await feuille(page).getByRole('button', { name: 'Toucher encore pour supprimer' }).click();
  await expect(page.getByText('Noé')).toHaveCount(0);
  await onglet(page, 'Parcours');
  await page.getByRole('link', { name: /Vendredi 1er janvier/ }).click();
  await bouton(page, 'Supprimer cette rencontre');
  await bouton(page, 'Toucher encore pour supprimer');
  await titre(page, 'Se réunir.');
  await onglet(page, 'Parcours');
  await expect(page.getByText('Après ta première rencontre')).toBeVisible();
});
