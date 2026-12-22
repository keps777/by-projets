import { expect, test } from '@playwright/test';

// « Winning Famille » (spec §31) : un proche, prier, un chemin, noter après, exaucée, une date.
test('les miens : ajouter, prier, ouvrir un chemin, noter, rendre grâce', async ({ page }) => {
  await page.goto('/winning-famille');
  await expect(page.getByRole('heading', { name: 'Les tiens d’abord' })).toBeVisible();
  await page.getByRole('contentinfo').getByRole('button', { name: 'Ajouter un proche' }).click();
  const ajout = page.getByRole('dialog', { name: 'Ajouter un proche' });
  await ajout.getByLabel('Prénom ou rôle').fill('Mamie');
  await ajout.getByLabel('Qui c’est pour toi (facultatif)').fill('Grand-mère');
  await ajout.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Prie pour Mamie' })).toBeVisible();

  // Prier : une intention ajoutée, puis le temps compté sur demande.
  await page.getByRole('button', { name: 'Prier pour Mamie' }).click();
  await expect(page.getByText('toi et ta famille')).toBeVisible();
  await page.getByLabel('Ajouter une intention pour Mamie').fill('Sa paix');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Sa paix' })).toBeVisible();
  await page.getByRole('button', { name: 'Amen', exact: true }).click();
  await page.getByRole('button', { name: /^Compter 1 min au point PA/ }).click();
  await expect(page.getByRole('button', { name: 'Compté au point PA' })).toBeDisabled();
  await page.getByRole('button', { name: 'Terminer' }).click();
  await expect(page.getByText('porté aujourd’hui')).toBeVisible();

  // Sa page : étape facultative, chemin de cinq pas.
  await page.getByRole('link', { name: /^Ma famille/ }).click();
  await page.getByRole('link', { name: 'Mamie dans l’arbre' }).click();
  await page.getByRole('button', { name: 'Cherche' }).click();
  await expect(page.getByRole('button', { name: 'Cherche' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: /^Ouvrir un chemin/ }).click();
  await expect(page.getByRole('heading', { name: 'Pour Mamie' })).toBeVisible();
  await page.getByRole('button', { name: 'C’est fait' }).click();
  await expect(page.getByText('Étape 2 sur 5')).toBeVisible();
  await page.getByRole('button', { name: 'Préparer ce pas' }).click();
  await page.getByRole('dialog', { name: 'Le prochain geste' }).getByRole('button', { name: 'Prévoir' }).click();

  // L'écriture sur l'appareil suit le geste d'une fraction de seconde : la laisser finir avant de recharger la page.
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.waitForTimeout(500);
  // Le geste prévu mène l'accueil ; on le note après.
  await page.goto('/winning-famille');
  await expect(page.getByRole('heading', { name: 'Sers Mamie' })).toBeVisible();
  await page.getByRole('button', { name: 'Servir Mamie' }).click();
  await expect(page.getByRole('heading', { name: 'Après le service' })).toBeVisible();
  await page.getByLabel('Ce que je garde').fill('Elle a parlé de son village.');
  await page.getByRole('button', { name: 'Question' }).click();
  await page.getByLabel('J’ai partagé l’Évangile').check();
  await page.getByLabel('Minutes à compter au point EVANG').fill('12');
  await page.getByRole('button', { name: 'Garder dans le cahier' }).click();
  await expect(page.getByRole('heading', { name: 'Dieu a répondu' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Mamie.*son village/ })).toBeVisible();

  await page.getByRole('button', { name: 'Exaucée', exact: true }).click();
  const exauce = page.getByRole('dialog', { name: 'Une prière exaucée' });
  await exauce.getByLabel('Ce qu’il a fait').fill('Elle a demandé qu’on prie à table.');
  await exauce.getByRole('button', { name: 'Rendre grâce' }).click();
  await expect(page.getByText('1 prière exaucée')).toBeVisible();

  // Une date, puis le parcours compte tout.
  await page.goto('/winning-famille/dates');
  await page.getByRole('button', { name: 'Ajouter une date' }).click();
  const date = page.getByRole('dialog', { name: 'Une date' });
  await date.getByRole('button', { name: 'Noël' }).click();
  await date.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByRole('button', { name: 'Préparer : Noël' })).toBeVisible();
  await page.goto('/winning-famille/parcours');
  await expect(page.locator('dl')).toContainText('2');
  await expect(page.getByText(/Noël (aujourd’hui|dans \d+ jours?)/)).toBeVisible();

  // Retirer le proche efface tout ce qui parle de lui.
  await page.goto('/winning-famille/famille');
  await page.getByRole('link', { name: /^Mamie(?! dans)/ }).click();
  await page.getByRole('button', { name: 'Modifier' }).click();
  const modifier = page.getByRole('dialog', { name: 'Modifier ce proche' });
  await modifier.getByRole('button', { name: 'Retirer ce proche' }).click();
  await modifier.getByRole('button', { name: /^Toucher encore/ }).click();
  await expect(page.getByText('L’arbre attend ses noms')).toBeVisible();
});
