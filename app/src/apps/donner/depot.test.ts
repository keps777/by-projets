import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { nouvelId } from '@core/ids.ts';
import { magasin } from '../../data/magasin.svelte.ts';
import { ecrireEntree, ecrireGeste, ecrirePersonne, entrees, gestes, personnes, supprimerPersonne } from './depot.ts';

beforeEach(async () => { await magasin.fermer(); await magasin.ouvrir(nouvelId()); });

describe('fiches de Donner', () => {
  it('crée, corrige, et retire une personne avec ce qui la concerne', () => {
    ecrirePersonne({ id: 'a', prenom: ' Léa ', lien: 'Mentor' });
    ecrirePersonne({ id: 'a', prenom: 'Léa', lien: 'Pasteur' });
    expect(personnes()).toEqual([{ id: 'a', prenom: 'Léa', lien: 'Pasteur' }]);
    ecrireEntree({ id: 'n', genre: 'besoin', texte: 'Un repas', pour: 'a', jour: '2026-12-22' });
    const base = { pour: 'a', quoi: 'repas' as const, jour: '2026-12-22', cents: 2000, precision: 'Chez Léa', note: 'n' };
    ecrireGeste({ ...base, id: 'fait', fait: true });
    ecrireGeste({ ...base, id: 'prevu', fait: false });
    supprimerPersonne('a');
    expect(personnes()).toEqual([]);
    expect(entrees()).toEqual([]);
    expect(gestes()).toEqual([{ ...base, id: 'fait', fait: true, pour: null, note: null, precision: '' }]);
  });
});
