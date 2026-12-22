import { expect, test, type Page } from '@playwright/test';

// « Build disciple » (spec §32) : un disciple, une leçon, la rencontre chronométrée, son prochain pas, puis modifier et supprimer.
const SEANCE = 'luther-life:disciple-seance';

/** Fait comme si la rencontre avait commencé il y a `secondes`. */
async function vieillir(page: Page, secondes: number): Promise<void> {
  await page.evaluate(([cle, s]) => {
    const x = JSON.parse(localStorage.getItem(cle as string)!) as { debut: number; debutMoment: number };
    x.debut -= (s as number) * 1000;
    x.debutMoment -= (s as number) * 1000;
    localStorage.setItem(cle as string, JSON.stringify(x));
  }, [SEANCE, secondes]);
  await page.reload();
}

test('accompagner une personne du prénom jusqu’à son prochain pas', async ({ page }) => {
  await page.goto('/disciple');
  await expect(page.getByRole('heading', { name: 'Faire des disciples.' })).toBeVisible();
  await page.getByRole('button', { name: 'Ajouter un disciple' }).click();
  await page.getByLabel('Prénom').fill('Alex');
  await page.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Qui voir ?' })).toBeVisible();

  await page.getByRole('button', { name: 'Prévoir une rencontre' }).click();
  await page.getByLabel('Heure').fill('18:30');
  await page.getByLabel('Lieu').fill('Bibliothèque');
  await page.getByRole('button', { name: 'Prévoir', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Voir Alex' })).toBeVisible();
  await expect(page.getByText('18 h 30')).toBeVisible();

  // Sa leçon, puis la choisir pour la rencontre.
  await page.getByRole('link', { name: /Préparer la leçon/ }).click();
  await page.getByRole('button', { name: 'Ajouter une leçon : Assurance' }).click();
  await page.getByLabel('Titre').fill('Être sûr');
  await page.getByLabel(/^Passage/).fill('Jean 15:5');
  await page.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await page.getByRole('button', { name: 'Choisir pour Alex' }).click();
  await expect(page.getByText('Être sûr')).toBeVisible();

  await page.getByRole('button', { name: 'Ouvrir la rencontre' }).click();
  await expect(page.getByRole('heading', { name: 'Être sûr' })).toBeVisible();
  await expect(page.getByRole('timer', { name: 'Moment Écouter' })).toBeVisible();
  await expect(page.getByText(/Jean 15:5 ·/)).toBeVisible();
  await vieillir(page, 1500);
  await expect(page.getByRole('timer', { name: 'Moment Écouter' })).toContainText('+15:');
  for (const nom of ['Passer à la lecture', 'Passer à la prière', 'Passer à l’engagement', 'Choisir son prochain pas']) await page.getByRole('button', { name: nom }).click();

  await expect(page.getByRole('heading', { name: 'Son prochain pas' })).toBeVisible();
  await page.getByLabel(/^Son pas/).fill('Prier');
  await page.getByRole('checkbox', { name: /Prier pour Alex/ }).check();
  await page.getByRole('button', { name: 'Garder ce pas' }).click();

  await expect(page.getByRole('heading', { name: 'Leurs pas' })).toBeVisible();
  await page.getByRole('button', { name: 'Les jours de Alex' }).click();
  await page.getByRole('dialog').locator('.jours button').first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Fermer' }).click();
  await expect(page.getByText('1 / 7')).toBeVisible();
  await page.waitForTimeout(500);

  // Le chemin avance ; la note reste privée ; tout survit au rechargement.
  await page.goto('/disciple/lignee');
  await page.getByRole('link', { name: 'Alex', exact: true }).click();
  await page.getByRole('button', { name: 'Pas 1 : Assurance, En cours' }).click();
  await page.getByRole('button', { name: 'Ce pas est fait' }).click();
  await expect(page.getByRole('button', { name: /^Pas 2 : Parole, En cours/ })).toBeVisible();
  await page.getByRole('button', { name: /Note privée/ }).click();
  await page.getByRole('textbox', { name: 'Note' }).fill('Aime les exemples.');
  await page.getByRole('button', { name: 'Garder', exact: true }).click();
  await page.waitForTimeout(500); // l'écriture sur l'appareil suit le geste : la laisser finir avant de recharger
  await page.reload();
  await expect(page.getByText('Aime les exemples.')).toBeVisible();

  await page.goto('/disciple/cahier');
  await expect(page.getByText('Aime les exemples.')).toBeVisible();
  await page.goto('/disciple/parcours');
  await expect(page.getByRole('img', { name: '1 personnes accompagnées' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Rencontres/ })).toContainText('1');

  await page.goto('/disciple/projets');
  await page.getByRole('button', { name: 'Nouveau projet' }).click();
  await page.getByLabel('Nom').fill('Groupe du samedi');
  await page.getByLabel('Séances prévues').fill('4');
  await page.getByLabel('Séances faites').fill('1');
  await page.getByRole('button', { name: 'Créer' }).click();
  await expect(page.getByText('25 %')).toBeVisible();
  await page.getByRole('button', { name: /Groupe du samedi/ }).click();
  await page.getByRole('button', { name: 'Supprimer le projet' }).click();
  await page.getByRole('button', { name: 'Toucher encore pour supprimer' }).click();
  await expect(page.getByText(/Aucun projet/)).toBeVisible();

  await page.goto('/disciple/lignee');
  await page.getByRole('link', { name: 'Alex', exact: true }).click();
  await page.getByRole('button', { name: 'Modifier', exact: true }).click();
  await page.getByRole('button', { name: 'Supprimer ce disciple' }).click();
  await page.getByRole('button', { name: 'Toucher encore pour supprimer' }).click();
  await expect(page.getByRole('heading', { name: 'Ma lignée' })).toBeVisible();
  await expect(page.getByText(/Personne encore/)).toBeVisible();
});
