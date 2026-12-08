import { describe, expect, it } from 'vitest';
import { bilan, ligneJour, lireLignes, obeissancesDuJour } from './obeissances.ts';

describe('obéissances à Dieu du jour', () => {
  const modele = [{ id: 'm1', t: 'Prier à 5 h' }, { id: 'm2', t: 'Lire la Bible' }];
  it('le modèle quotidien revient chaque jour avec l’état gardé ce jour-là, puis les lignes du jour', () => {
    const l = obeissancesDuJour(modele, [{ id: 'm1', t: 'Prier à 5 h', e: 'fait', c: '' }, { id: 'x', t: 'Appeler le pasteur', e: 'etoile', c: 'Belle porte' }]);
    expect(l.map((o) => [o.texte, o.etat, o.quotidienne])).toEqual([['Prier à 5 h', 'fait', true], ['Lire la Bible', 'afaire', true], ['Appeler le pasteur', 'etoile', false]]);
    expect(l[2].commentaire).toBe('Belle porte');
  });
  it('bilan : faites (avec ou sans étoile) sur attendues', () => {
    expect(bilan(obeissancesDuJour(modele, [{ id: 'm1', t: '', e: 'fait', c: '' }, { id: 'm2', t: '', e: 'etoile', c: '' }]))).toEqual({ faites: 2, total: 2, etoiles: 1 });
  });
  it('lecture tolérante', () => {
    expect(lireLignes('pas du json', ligneJour)).toEqual([]);
    expect(lireLignes(JSON.stringify({ items: [{ id: 'a', t: 'x', e: 'bizarre' }, { oups: 1 }] }), ligneJour)).toEqual([{ id: 'a', t: 'x', e: 'afaire', c: '' }]);
  });
});
