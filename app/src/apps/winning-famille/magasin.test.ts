import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { ajouterProche, chemin, compterPartage, dates, ecrireDate, ecrireEntree, entrees, fairePas, gestes, ouvrirChemin, proche, proches, retirerProche } from './magasin.ts';

beforeEach(async () => { await magasin.fermer(); await magasin.ouvrir(nouvelId()); });

describe('les miens', () => {
  it('ouvre un chemin et coche un pas, qui compte comme geste', () => {
    const id = ajouterProche(' Paul ', 'Oncle');
    ouvrirChemin(id);
    fairePas(id, chemin(id)!.pas[0]);
    expect(proche(id)!.nom).toBe('Paul');
    expect(chemin(id)!.pas.filter((x) => x.fait)).toHaveLength(1);
    expect(gestes()).toHaveLength(1);
  });
  it('retire un proche avec ses notes ; ses dates restent sans lien', () => {
    const id = ajouterProche('Anne');
    ecrireEntree({ id: 'n', proche: id, jour: '2026-12-22', texte: 'x' });
    ecrireDate({ id: 'd', titre: 'Anniversaire', proche: id, jour: '2026-12-25', annuel: true, geste: '' });
    retirerProche(id);
    expect([proches().length, entrees().length]).toEqual([0, 0]);
    expect(dates()[0].proche).toBe('');
  });
  it('sans point EVANG relié, rien n’est compté', () => {
    expect(compterPartage(600)).toBe(false);
  });
});
