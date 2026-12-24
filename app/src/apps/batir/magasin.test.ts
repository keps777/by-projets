import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import * as b from './magasin.ts';

beforeEach(async () => { await magasin.fermer(); await magasin.ouvrir(nouvelId()); });

describe('ce que Bâtir garde', () => {
  it('commence vide, sans prénom ni pierre', () => {
    expect([b.prenom(), b.pierres().length, b.promesses().length, b.moments().length, b.dates().length]).toEqual(['', 0, 0, 0, 0]);
  });
  it('donne, change et retire le prénom', () => {
    b.ecrirePrenom(' Aline ');
    expect(b.prenom()).toBe('Aline');
    b.ecrirePrenom('');
    expect(b.prenom()).toBe('');
  });
  it('garde les deux réponses d’une question, et la vide quand il n’en reste rien', () => {
    b.noterReponse(9, { entendu: 'la confiance' });
    b.noterReponse(9, { moi: 'la patience' });
    b.marquerPosee(9);
    b.marquerPosee(9);
    expect(b.reponse(9)).toMatchObject({ entendu: 'la confiance', moi: 'la patience' });
    expect(b.reponse(9).posee).toHaveLength(1);
    b.annulerPosee(9);
    b.noterReponse(9, { entendu: '', moi: '' });
    expect(b.reponses()).toHaveLength(0);
  });
  it('tient, rouvre, reporte et supprime une promesse ; la pierre suit', () => {
    const id = b.ajouterPromesse(' Appeler ', '2026-12-25');
    b.reporter(id, '2026-12-30');
    b.tenir(id);
    expect(b.promesses()[0]).toMatchObject({ texte: 'Appeler', jour: '2026-12-30', reports: 1 });
    expect(b.pierres()).toHaveLength(1);
    b.rouvrir(id);
    expect(b.pierres()).toHaveLength(0);
    b.retirerPromesse(id);
    expect(b.promesses()).toHaveLength(0);
  });
  it('marque un moment à venir comme vécu aujourd’hui', () => {
    b.ecrireMoment({ id: 'm', titre: 'Marche', jour: '2999-01-01', detail: '', vecu: false, appris: '', cree: '2026-01-01' });
    b.vivre('m');
    b.noterAppris('m', ' écouter ');
    const m = b.moments()[0];
    expect(m.vecu).toBe(true);
    expect(m.jour! < '2999-01-01').toBe(true);
    expect(m.appris).toBe('écouter');
  });
  it('efface tout, prénom compris, sans toucher au reste', () => {
    b.ecrirePrenom('Aline');
    b.poserGeste('un mot');
    b.ajouterPromesse('appeler');
    b.noterReponse(1, { entendu: 'x' });
    b.toutEffacer();
    expect([b.prenom(), b.gestes().length, b.promesses().length, b.reponses().length]).toEqual(['', 0, 0, 0]);
  });
});
