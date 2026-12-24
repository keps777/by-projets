import { expect, test } from '@playwright/test';

// « Persévérer » (spec §35) : quelqu'un autour du feu, des nouvelles, une rencontre notée, un geste, puis tout retirer.
const AUJ = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto' }).format(new Date());

test('du feu vide au Cahier, puis retirer ce qui a été créé', async ({ page }) => {
  await page.goto('/perseverer');
  await expect(page.getByRole('heading', { name: 'Qui entoure ton feu ?' })).toBeVisible();
  await page.getByRole('button', { name: 'Ajouter un frère ou une sœur' }).click();
  await page.getByLabel('Prénom').fill('Alex');
  await page.getByLabel('Numéro (facultatif)').fill('+1 514 555 0199');
  await page.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Tous autour du feu.' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Appeler Alex' })).toHaveAttribute('href', 'tel:+15145550199');
  await expect(page.getByRole('link', { name: 'Écrire à Alex sur WhatsApp' })).toHaveAttribute('href', 'https://wa.me/15145550199');

  // Sans nouvelles depuis longtemps : à l'écart, puis « J'ai eu des nouvelles ».
  await page.getByRole('button', { name: 'Ajouter quelqu’un' }).first().click();
  await page.getByLabel('Prénom').fill('Sam');
  await page.getByLabel('Dernières nouvelles (facultatif)').fill('2020-01-01');
  await page.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Qui manque autour du feu ?' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Appeler Sam' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Ajouter son numéro pour appeler ou écrire' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Autour du feu : Alex. À l’écart : Sam.' })).toBeVisible();
  await page.getByRole('button', { name: 'J’ai eu des nouvelles de Sam' }).click();
  await expect(page.getByRole('heading', { name: 'Tous autour du feu.' })).toBeVisible();
  await page.getByRole('button', { name: 'Annuler les nouvelles d’aujourd’hui' }).click();
  await expect(page.getByRole('heading', { name: 'Qui manque autour du feu ?' })).toBeVisible();
  await page.getByRole('button', { name: 'J’ai eu des nouvelles de Sam' }).click();
  await page.getByRole('button', { name: /^Alex : / }).first().click();
  await expect(page.getByRole('link', { name: 'Appeler Alex' })).toBeVisible();

  // Une rencontre chaque semaine, ma réponse, puis la note.
  await page.getByRole('link', { name: 'Rencontres', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Vos semaines ensemble' })).toBeVisible();
  await page.getByRole('button', { name: 'Ajouter une rencontre' }).click();
  await page.getByLabel('Nom').fill('Cellule');
  await page.getByLabel('Heure').fill('18:30');
  await page.getByLabel('Lieu').fill('Chez nous');
  await page.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await page.getByRole('button', { name: /\d\s*Cellule 18 h 30/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'J’y vais' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Noter cette rencontre' }).click();
  await expect(page.getByRole('heading', { name: 'Après la rencontre' })).toBeVisible();
  await page.getByLabel('Qu’as-tu reçu ?').fill('Une parole sur la patience.');
  await page.getByLabel('Pour qui prier ?').fill('Sam et son examen.');
  await page.getByRole('button', { name: 'Alex', exact: true }).click();
  await page.getByRole('button', { name: 'Garder', exact: true }).click();
  await expect(page.getByRole('img', { name: 'Une pile : 1 rencontre gardée' })).toBeVisible();
  await page.waitForTimeout(500); // l'écriture sur l'appareil suit le geste : la laisser finir avant de recharger
  await page.goto('/perseverer/rencontres');
  await expect(page.getByRole('heading', { name: '1 semaine ensemble' })).toBeVisible();
  await expect(page.getByText('Notée')).toBeVisible();

  // Un geste cette semaine, fait.
  await page.getByRole('link', { name: 'Entraide' }).click();
  await expect(page.getByRole('heading', { name: 'Porter à deux' })).toBeVisible();
  await page.getByRole('button', { name: 'Je le fais cette semaine' }).click();
  await page.getByLabel('Pour qui').selectOption({ label: 'Sam' });
  await page.getByLabel('Quel fardeau ?').fill('le déménagement');
  await page.getByRole('button', { name: 'Choisir ce geste' }).click();
  await expect(page.getByRole('img', { name: 'Toi et Sam portez ensemble : le déménagement' })).toBeVisible();
  await page.getByRole('button', { name: 'C’est fait' }).click();
  await expect(page.getByRole('img', { name: 'Toi et Sam portez ensemble : le déménagement, fait' })).toBeVisible();
  await page.waitForTimeout(500);
  await page.reload();
  await expect(page.getByRole('img', { name: /le déménagement, fait/ })).toBeVisible();

  // Modifier puis supprimer la note, la rencontre, le geste et une personne.
  await page.getByRole('link', { name: 'Cahier' }).click();
  await expect(page.getByRole('region', { name: 'Pour qui prier' })).toContainText('Sam et son examen.');
  await page.getByRole('link', { name: /Cellule/ }).click();
  await page.getByLabel('Qu’as-tu donné ?').fill('J’ai écouté.');
  await page.getByRole('button', { name: 'Garder', exact: true }).click();
  await page.getByRole('link', { name: /Cellule/ }).click();
  await expect(page.getByLabel('Qu’as-tu donné ?')).toHaveValue('J’ai écouté.');
  await page.getByRole('button', { name: 'Supprimer cette note' }).click();
  await page.getByRole('button', { name: 'Toucher encore pour supprimer' }).click();
  await expect(page.getByRole('img', { name: 'Le Cahier est vide' })).toBeVisible();

  // Une note libre, sans rencontre prévue.
  await page.getByRole('button', { name: 'Noter une rencontre' }).click();
  await expect(page.getByRole('heading', { name: 'Après la rencontre' })).toBeVisible();

  await page.getByRole('link', { name: 'Rencontres', exact: true }).click();
  await page.getByRole('button', { name: 'Modifier Cellule' }).click();
  await page.getByRole('button', { name: 'Supprimer la rencontre' }).click();
  await page.getByRole('button', { name: 'Toucher encore pour supprimer' }).click();
  await expect(page.getByRole('button', { name: 'Ajouter une rencontre' })).toBeVisible();

  await page.getByRole('link', { name: 'Aujourd’hui' }).click();
  await page.getByRole('button', { name: /^Sam : / }).first().click();
  await page.getByRole('button', { name: /^Sam : .*Modifier$/ }).click();
  await page.getByRole('button', { name: 'Retirer du feu' }).click();
  await page.getByRole('button', { name: 'Toucher encore pour supprimer' }).click();
  await expect(page.getByRole('button', { name: /^Sam : / })).toHaveCount(0);
  await page.getByRole('link', { name: 'Entraide' }).click();
  await expect(page.getByRole('img', { name: 'Deux piliers attendent une charge à porter ensemble' })).toBeVisible();
});
