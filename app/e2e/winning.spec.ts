// Winning - General : « Le Chemin » s'ouvre avec la clé du compte, et ce qui y est noté reste après rechargement.
import { expect, test } from '@playwright/test';
import { createCipheriv, randomBytes } from 'node:crypto';
import { gzipSync } from 'node:zlib';

test.use({ serviceWorkers: 'block' });

const cle = randomBytes(32), iv = randomBytes(12);
const contenu = {
  etapes: [{ id: 'dieu', data: { id: 'dieu', ordre: 1, phase: 'Dieu', titre: 'Dieu existe', verite: 'Il est.', objectif: 'Ouvrir.', versets: [], versetCle: { ref: 'Jean 3:16', texte: 'Car Dieu a tant aimé le monde.' }, signes: [], scenarios: [] } }],
  scenarios: [], objections: [], arguments: [], sources: [], propositions: [], meta: []
};
function paquet(): Buffer {
  const c = createCipheriv('aes-256-gcm', cle, iv);
  return Buffer.concat([iv, c.update(gzipSync(JSON.stringify(contenu))), c.final(), c.getAuthTag()]);
}

test('Winning : le parcours s’ouvre, une sortie et une personne restent après rechargement', async ({ page }) => {
  await page.route('**/chemin/contenu.bin*', (r) => r.fulfill({ body: paquet(), contentType: 'application/octet-stream' }));
  await page.goto('/winning');
  await expect(page.getByText('le contenu s’ouvre après la première synchronisation')).toBeVisible();

  await page.evaluate((k) => localStorage.setItem('chemin:cle', k), cle.toString('base64'));
  await page.reload();
  const app = page.frameLocator('iframe[title="Winning - General"]');
  await expect(app.getByRole('heading', { name: 'Le parcours de l\'Évangile' })).toBeVisible();
  await expect(app.getByText('Dieu existe').first()).toBeVisible();

  await app.getByRole('tab', { name: 'Contacts' }).click();
  await app.getByRole('button', { name: 'Démarrer une sortie' }).click();
  await app.getByRole('button', { name: '+ Personne rencontrée' }).click();
  await app.locator('#ct-nom').fill('Essai');
  await app.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(app.getByText('Essai').first()).toBeVisible();

  await page.reload();
  await app.getByRole('tab', { name: 'Contacts' }).click();
  await expect(app.getByText('Essai').first()).toBeVisible();
});
