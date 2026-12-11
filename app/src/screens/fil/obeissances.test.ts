import { describe, expect, it } from 'vitest';
import { bilan, ligneJour, lireLignes, MODELE_PAR_DEFAUT, obeissancesDuJour, revientCeJour } from './obeissances.ts';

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

  it('les obéissances « selon le jour » ne reviennent que ce jour-là', () => {
    expect(revientCeJour('lun', '2026-12-07')).toBe(true); expect(revientCeJour('lun', '2026-12-08')).toBe(false);
    expect(revientCeJour('premier-ven', '2026-12-04')).toBe(true); expect(revientCeJour('premier-ven', '2026-12-11')).toBe(false);
    expect(revientCeJour('2e-dernier-lun', '2026-12-14')).toBe(true); expect(revientCeJour('2e-dernier-lun', '2026-12-21')).toBe(false); expect(revientCeJour('2e-dernier-lun', '2026-12-28')).toBe(true);
  });
  it('le modèle de départ : un lundi a le jeûne, un mardi non', () => {
    const lundi = obeissancesDuJour(MODELE_PAR_DEFAUT, [], '2026-12-07').map((o) => o.texte);
    const mardi = obeissancesDuJour(MODELE_PAR_DEFAUT, [], '2026-12-08').map((o) => o.texte);
    expect(lundi).toContain('Jeûner de 00h00 à 18h00'); expect(mardi).not.toContain('Jeûner de 00h00 à 18h00'); expect(mardi).toContain('Prier 2 h, de 00h00 à 02h05');
  });
});
