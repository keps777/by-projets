import { describe, expect, it } from 'vitest';
import { echeances, joursDe, totalEcheances } from './factures.ts';
import { dimeDe, idVersement, parts, proposer } from './repartition.ts';
import type { Facture, Objectif, Reglages } from './types.ts';

const reglages: Reglages = { ref: '2026-12-18', paie: 240000, dimePct: 10, offrande: 6000 };
const fac = (nom: string, debut: string, rythme: Facture['rythme'], cents = 1000): Facture => ({ id: nom, nom, debut, rythme, cents });

describe('factures', () => {
  it('suit chaque rythme', () => {
    expect(joursDe(fac('a', '2027-01-31', 'mois'), '2027-01-01', '2027-04-30')).toEqual(['2027-01-31', '2027-02-28', '2027-03-31', '2027-04-30']);
    expect(joursDe(fac('b', '2026-12-28', 'paie'), '2027-01-01', '2027-01-31')).toEqual(['2027-01-11', '2027-01-25']);
    expect(joursDe(fac('c', '2026-03-05', 'an'), '2026-12-01', '2027-12-31')).toEqual(['2027-03-05']);
    expect(joursDe(fac('d', '2027-01-05', 'fois'), '2026-12-01', '2027-12-31')).toEqual(['2027-01-05']);
    expect(joursDe(fac('e', '2027-06-01', 'mois'), '2027-01-01', '2027-03-01')).toEqual([]);
  });
  it('additionne les échéances de la période', () => {
    const l = echeances([fac('loyer', '2027-01-01', 'mois', 70000), fac('tel', '2026-12-28', 'mois', 4500)], '2026-12-18', '2026-12-31');
    expect(totalEcheances(l)).toBe(4500);
  });
});

describe('répartition de la paie', () => {
  const obj: Objectif = { id: 'm', nom: 'M', genre: 'maison', cible: 100000, echeance: '2027-01', deja: 0, parPaie: null, postes: [], ordre: 1 };
  const env = [{ id: 'n', nom: 'N', parPaie: 22000, ordre: 1 }];
  const factures = [fac('tel', '2026-12-28', 'mois', 4500)];

  it('calcule la dîme au cent près', () => {
    expect(dimeDe(240000, 10)).toBe(24000);
    expect(dimeDe(123455, 10)).toBe(12346);
    expect(dimeDe(100000, 0)).toBe(0);
  });
  it('partage en donner, objectifs, charges, à vivre et dit le reste', () => {
    const p = proposer('2026-12-18', reglages, env, factures, [obj], []);
    expect(p.objectifs).toEqual({ m: 25000 }); // quatre paies d’ici fin janvier
    expect(parts(p)).toEqual({ donner: 30000, objectifs: 25000, charges: 4500, vivre: 22000, reste: 240000 - 30000 - 25000 - 4500 - 22000 });
  });
  it('dit ce qui manque quand la paie ne suffit pas', () => {
    expect(parts(proposer('2026-12-18', reglages, env, factures, [obj], [], 50000)).reste).toBeLessThan(0);
  });
  it('repropose le même montant pour une paie déjà mise de côté', () => {
    const v = [{ id: idVersement('2026-12-18', 'm'), objectif: 'm', jour: '2026-12-18', cents: 25000 }];
    expect(proposer('2026-12-18', reglages, env, factures, [obj], v).objectifs).toEqual({ m: 25000 });
  });
});
