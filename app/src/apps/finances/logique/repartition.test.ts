import { describe, expect, it } from 'vitest';
import { paiesEntre } from './paie.ts';
import { chargesDe, echeances, joursDe, partReguliere, reserveAvant, totalEcheances } from './factures.ts';
import { dimeDe, idVersement, parts, placerReste, proposer, reduireObjectifs, type Plan } from './repartition.ts';
import type { Facture, Objectif, Paie, Reglages } from './types.ts';

const reglages: Reglages = { ref: '2026-12-18', paie: 240000, dimePct: 10, offrande: 6000, lisser: false };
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

  const plan: Plan = { reglages, enveloppes: env, factures, objectifs: [obj], versements: [], paies: new Map() };
  it('calcule la dîme au cent près', () => {
    expect(dimeDe(240000, 10)).toBe(24000);
    expect(dimeDe(123455, 10)).toBe(12346);
    expect(dimeDe(100000, 0)).toBe(0);
  });
  it('partage en donner, objectifs, charges, à vivre et dit le reste', () => {
    const p = proposer('2026-12-18', plan);
    expect(p.objectifs).toEqual({ m: 25000 }); // quatre paies d’ici fin janvier
    expect(parts(p)).toEqual({ donner: 30000, objectifs: 25000, charges: 4500, vivre: 22000, reste: 240000 - 30000 - 25000 - 4500 - 22000 });
  });
  it('dit ce qui manque quand la paie ne suffit pas', () => {
    const p = proposer('2026-12-18', plan, 50000);
    expect(parts(p).reste).toBeLessThan(0);
    // Un geste : les objectifs prennent ce qui reste, au dollar.
    const r = reduireObjectifs(p);
    expect(r.objectifs.m).toBe(12500);
    expect(parts(r).reste).toBe(0);
    expect(reduireObjectifs(proposer('2026-12-18', plan, 100)).objectifs.m).toBe(0);
    expect(reduireObjectifs(r)).toBe(r);
  });
  it('repropose le même montant pour une paie déjà mise de côté', () => {
    const v = [{ id: idVersement('2026-12-18', 'm'), objectif: 'm', jour: '2026-12-18', cents: 25000 }];
    expect(proposer('2026-12-18', { ...plan, versements: v }).objectifs).toEqual({ m: 25000 });
  });
  it('place le reste non réparti', () => {
    const p = proposer('2026-12-18', plan);
    const reste = parts(p).reste;
    expect(parts(placerReste(p, 'enveloppes', 'n')).reste).toBe(0);
    expect(placerReste(p, 'objectifs', 'm').objectifs.m).toBe(25000 + reste);
  });
});

describe('factures lissées', () => {
  const loyer = fac('loyer', '2027-01-03', 'mois', 130000);
  it('partage une facture mensuelle en 12/26 et une annuelle en 1/26', () => {
    expect(partReguliere(loyer)).toBe(60000);
    expect(partReguliere(fac('a', '2027-01-03', 'an', 26000))).toBe(1000);
    expect(partReguliere(fac('b', '2027-01-03', 'paie', 500))).toBe(500);
    expect(partReguliere(fac('c', '2027-01-03', 'fois', 500))).toBe(0);
  });
  it('met la part de côté, et ce qui manque quand la facture tombe', () => {
    // Pas de facture dans la période : la part.
    expect(chargesDe(true, [loyer], 0, '2026-12-18', '2026-12-31')).toEqual({ charges: 60000, echu: 0, part: 60000 });
    // Le loyer tombe et la réserve ne suffit pas.
    expect(chargesDe(true, [loyer], 0, '2027-01-01', '2027-01-14')).toEqual({ charges: 130000, echu: 130000, part: 60000 });
    expect(chargesDe(true, [loyer], 60000, '2027-01-01', '2027-01-14').charges).toBe(70000);
    expect(chargesDe(true, [loyer], 120000, '2027-01-01', '2027-01-14').charges).toBe(60000);
    expect(chargesDe(false, [loyer], 0, '2026-12-18', '2026-12-31').charges).toBe(0);
    expect(chargesDe(true, [fac('loin', '2027-06-01', 'mois', 130000)], 0, '2026-12-18', '2026-12-31').charges).toBe(0);
  });
  it('tient la réserve d’une paie à l’autre sans jamais manquer sur un an', () => {
    const r: Reglages = { ...reglages, lisser: true };
    const paies = new Map<string, Paie>();
    const p: Plan = { reglages: r, enveloppes: [], factures: [loyer], objectifs: [], versements: [], paies };
    const montants: number[] = [];
    for (let i = 0; i < 27; i++) {
      const jour = paiesEntre(r.ref, r.ref, '2028-01-31')[i];
      const paie = proposer(jour, p);
      expect(reserveAvant(r, [loyer], paies, jour) + paie.charges).toBeGreaterThanOrEqual(paie.echu!);
      paies.set(jour, { ...paie, validee: true });
      montants.push(paie.charges);
    }
    // Après la mise en route, aucune paie ne porte le loyer entier.
    expect(Math.max(...montants.slice(3))).toBeLessThan(90000);
    expect(Math.min(...montants.slice(3))).toBeGreaterThanOrEqual(60000);
  });
  it('retire de la réserve de départ les factures de la période entamée', () => {
    const r: Reglages = { ...reglages, reserve: 200000, depart: { paie: '2027-01-01', jour: '2027-01-02', vivre: null } };
    expect(reserveAvant(r, [loyer], new Map(), '2027-01-01')).toBe(200000);
    expect(reserveAvant(r, [loyer], new Map(), '2027-01-15')).toBe(70000);
  });
});
