import { describe, expect, it } from 'vitest';
import { brique, briquesPosees, couverture, etapes, misDeCote, parPaieVoulu, pourcent, pretLe, projeter, totalPrevu } from './objectifs.ts';
import type { Objectif } from './types.ts';

const o: Objectif = { id: 'a', nom: 'A', genre: 'mariage', cible: 1000000, echeance: '2028-06', deja: 100000, parPaie: null, postes: [], ordre: 1 };
const ref = '2026-12-18';

describe('objectifs', () => {
  it('additionne le départ, les versements et les retraits', () => {
    expect(misDeCote(o, [{ id: '1', objectif: 'a', jour: ref, cents: 30000 }, { id: '2', objectif: 'a', jour: ref, cents: -10000 }, { id: '3', objectif: 'b', jour: ref, cents: 5 }])).toBe(120000);
  });
  it('partage le reste entre les paies d’ici l’échéance', () => {
    const n = 41; // du 18 décembre 2026 au 30 juin 2028, bornes comprises
    expect(parPaieVoulu(o, 100000, ref, ref)).toBe(22000); // 900000 / 41 = 21952 cents, au dollar supérieur
    expect(n * 22000).toBeGreaterThanOrEqual(900000);
    expect(parPaieVoulu(o, 1000000, ref, ref)).toBe(0);
    expect(parPaieVoulu({ ...o, parPaie: 50000 }, 980000, ref, ref)).toBe(20000);
    expect(parPaieVoulu({ ...o, echeance: '2026-01' }, 0, ref, ref)).toBe(0); // échéance passée : rien d'office
  });
  it('dit si l’on est à l’heure pour juin 2028', () => {
    const p = projeter(o, 100000, ref, ref, ref);
    expect(p).toMatchObject({ etat: 'heure', requis: 22000, prevu: 22000, supplement: 0, moisRetard: null });
    expect(p.pret! <= '2028-06-30').toBe(true);
    // 100 $ par paie : 90 paies, soit jusqu'en mai 2030.
    expect(projeter({ ...o, parPaie: 10000 }, 100000, ref, ref, ref)).toMatchObject({ etat: 'retard', requis: 22000, prevu: 10000, supplement: 12000, moisRetard: 23 });
    expect(projeter({ ...o, parPaie: 0 }, 100000, ref, ref, ref)).toMatchObject({ etat: 'retard', pret: null, moisRetard: null });
    expect(projeter({ ...o, echeance: '2026-11' }, 100000, ref, ref, ref)).toMatchObject({ etat: 'echu', prevu: 0 });
    expect(projeter(o, 1000000, ref, ref, ref).etat).toBe('atteint');
  });
  it('ne descend pas sous zéro', () => {
    expect(misDeCote({ ...o, deja: 0 }, [{ id: '1', objectif: 'a', jour: ref, cents: -5 }])).toBe(0);
  });
  it('dit quand ce sera prêt', () => {
    expect(pretLe(o, 970000, 20000, ref, ref)).toBe('2027-01-01');
    expect(pretLe(o, 1000000, 0, ref, ref)).toBe(ref);
    expect(pretLe(o, 0, 0, ref, ref)).toBeNull();
    expect(pretLe(o, 0, 1, ref, ref)).toBeNull();
  });
  it('couvre les postes dans l’ordre de la liste', () => {
    const l = couverture([{ id: '1', nom: 'x', cents: 500 }, { id: '2', nom: 'y', cents: 800 }, { id: '3', nom: 'z', cents: 100 }], 700);
    expect(l.map((p) => p.couvert)).toEqual([true, false, false]);
  });
  it('pose les briques', () => {
    expect(brique(2500000)).toBe(100000);
    expect(briquesPosees(2500000, 300000)).toBe(3);
    expect(briquesPosees(2500000, 2500000)).toBe(25);
    expect(briquesPosees(1001, 1001)).toBe(25);
    expect(pourcent(300000, 2500000)).toBe(12);
    expect(pourcent(5, 0)).toBe(0);
  });
  it('trace la route : montant prévu et étapes', () => {
    const suivis = [{ cible: 100000, mis: 0, parPaie: 20000 }, { cible: 30000, mis: 40000, parPaie: 0 }];
    expect(totalPrevu(suivis, ref, ref, '2027-01-01')).toBe(40000 + 40000);
    expect(totalPrevu(suivis, ref, ref, '2028-01-01')).toBe(100000 + 40000);
    expect(etapes('2026-12', '2028-06')).toEqual(['2026-12', '2027-03', '2027-06', '2027-09', '2027-12', '2028-03', '2028-06']);
    expect(etapes('2026-12', '2027-01')).toEqual(['2026-12', '2027-01']);
  });
});
