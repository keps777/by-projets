import { describe, expect, it } from 'vitest';
import { boutons, champsExacts, depuisChamps, manque, objectifLisible, prochain } from './saisie.ts';

describe('saisie rapide', () => {
  it('propose des pas selon la mesure', () => {
    expect(boutons('temps', 'temps').map((p) => p.delta)).toEqual([-300, 300, 900, 1800]);
    expect(boutons('nombre', 'nombre:chapitres').map((p) => p.libelle)).toEqual(['−1', '+1', '+2', '+3']);
  });
  it('découpe et recompose la saisie exacte', () => {
    expect(champsExacts({ type: 'temps', nom: 'Temps', unite: '' }, 4512).map((c) => c.valeur)).toEqual([1, 15, 12]);
    expect(depuisChamps('temps', [1, 15, 12])).toBe(4512);
    expect(champsExacts({ type: 'montant', nom: 'Montant', unite: '' }, 2550)).toEqual([{ nom: '$', valeur: 25.5 }]);
    expect(depuisChamps('montant', [25.5])).toBe(2550);
    expect(depuisChamps('nombre', [NaN])).toBe(0);
  });
  it('dit ce qu’il manque', () => {
    expect(manque({ type: 'temps', fait: 4500, attendu: 7200 })).toBe(2700);
    expect(manque({ type: 'nombre', fait: 1, attendu: 10 / 7 })).toBe(1);
    expect(manque({ type: 'fois', fait: 2, attendu: 1 })).toBe(0);
    expect(manque({ type: 'fois', fait: 0 })).toBe(0);
    expect(objectifLisible({ type: 'nombre', fait: 4, attendu: 7 })).toBe('7/7');
    expect(objectifLisible({ type: 'temps', fait: 0, attendu: 7200 })).toBe('2h00');
  });
  it('passe au point suivant qui n’est pas tenu', () => {
    const l = [{ id: 'a', ratio: 0 }, { id: 'b', ratio: 1 }, { id: 'c', ratio: null }, { id: 'd', ratio: 0.5 }];
    expect(prochain(l, 'a')?.id).toBe('d');
    expect(prochain(l, 'd')?.id).toBe('a');
    expect(prochain([{ id: 'a', ratio: 0 }], 'a')).toBeNull();
  });
});
