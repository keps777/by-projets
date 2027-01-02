import { describe, expect, it } from 'vitest';
import { actifLe, bilanMois, butDuJour, caseJour, completionDefi, completionTemps, defiDuJour, dureeCourte, etatDefi, grille } from './mois.ts';
import type { Objectif } from './objectifs.ts';
import type { Projet } from './modele.ts';

const temps = new Map([['2026-12-31', 900], ['2027-01-01', 1800], ['2027-01-02', 600], ['2027-01-05', 2400]]);
const objectif = (o: Partial<Objectif> = {}): Objectif => ({ periode: 'jour', cible: 1800, debut: '2027-01-01', fin: null, ...o });
const defi = (p: Partial<Projet> = {}): Projet => ({ id: 'd', nom: 'Merci', jours: 21, mode: 'merci', cree: '2027-01-01', faits: [], ...p });

describe('la journée', () => {
  it('prend le plus grand objectif du jour, parmi ceux qui sont en cours', () => {
    const liste = [objectif({ cible: 900 }), objectif({ cible: 3600, fin: '2027-01-02' }), objectif({ periode: 'semaine', cible: 99999 })];
    expect(butDuJour(liste, '2027-01-02')?.cible).toBe(3600);
    expect(butDuJour(liste, '2027-01-03')?.cible).toBe(900);
    expect(butDuJour(liste, '2026-12-31')).toBeNull();
    expect(actifLe(objectif(), '2026-12-31')).toBe(false);
  });
  it('montre un défi en cours, pas un défi accompli avant aujourd’hui', () => {
    expect(defiDuJour(defi(), '2027-01-01')).toBe(true);
    expect(defiDuJour(defi({ cree: '2027-01-03' }), '2027-01-01')).toBe(false);
    const fait = defi({ jours: 1, faits: ['2027-01-01'] });
    expect(defiDuJour(fait, '2027-01-01')).toBe(true);
    expect(defiDuJour(fait, '2027-01-02')).toBe(false);
    expect(etatDefi(defi({ faits: ['2027-01-01'] }), '2027-01-02')).toEqual({ n: 2, prie: false });
  });
});

describe('le mois', () => {
  it('range les jours, lundi en tête', () => {
    const g = grille('2027-01');
    expect(g.slice(0, 5)).toEqual([null, null, null, null, '2027-01-01']);
    expect(g).toHaveLength(35);
    expect(g.at(-1)).toBe('2027-01-31');
    expect(grille('2027-02')[0]).toBe('2027-02-01');
  });
  it('dit le niveau d’un jour, avec ou sans objectif', () => {
    const but = { ...objectif(), parJour: temps };
    expect(caseJour(temps, '2027-01-01', but)).toEqual({ secondes: 1800, part: 1, niveau: 'plein' });
    expect(caseJour(temps, '2027-01-02', but)).toMatchObject({ niveau: 'partiel' });
    expect(caseJour(temps, '2027-01-03', but)).toMatchObject({ niveau: 'vide', part: 0 });
    expect(caseJour(temps, '2027-01-02', null)).toEqual({ secondes: 600, part: null, niveau: 'plein' });
    expect(caseJour(temps, '2027-01-03', null).niveau).toBe('vide');
  });
  it('écrit le temps d’un jour en peu de place', () => {
    expect([0, 20, 2100, 3600, 3900].map(dureeCourte)).toEqual(['', '1′', '35′', '1h', '1h05']);
  });
  it('compte le total et les jours priés sur les jours écoulés', () => {
    expect(bilanMois(temps, '2027-01', '2027-01-03')).toEqual({ secondes: 2400, jours: 2, sur: 3 });
    expect(bilanMois(temps, '2026-12', '2027-01-03')).toEqual({ secondes: 900, jours: 1, sur: 31 });
    expect(bilanMois(new Map(), '2027-01', '2027-01-01')).toEqual({ secondes: 0, jours: 0, sur: 1 });
  });
  it('mesure un objectif de temps comme Luther Life', () => {
    expect(completionTemps(objectif(), temps, '2027-01')).toEqual({ fait: 4800, cible: 1800 * 31, pct: 8 });
    expect(completionTemps(objectif({ periode: 'semaine', cible: 25200, debut: '2026-12-28' }), temps, '2027-01')).toMatchObject({ cible: 111600 });
    expect(completionTemps(objectif({ periode: 'mois', cible: 4800 }), temps, '2027-01')).toMatchObject({ pct: 100 });
    // Le temps d'avant le début de l'objectif ne compte pas.
    expect(completionTemps(objectif({ debut: '2027-01-02' }), temps, '2027-01')?.fait).toBe(3000);
    expect(completionTemps(objectif(), temps, '2026-12')).toBeNull();
  });
  it('ne donne pas de pourcentage sans cible du mois, et ne dit 100 % qu’à la cible', () => {
    expect(completionTemps(objectif({ periode: 'total', cible: 36000 }), temps, '2027-01')).toEqual({ fait: 4800, cible: null, pct: null });
    expect(completionTemps(objectif({ cible: null }), temps, '2027-01')?.pct).toBeNull();
    expect(completionTemps(objectif({ periode: 'mois', cible: 4801 }), temps, '2027-01')?.pct).toBe(99);
  });
  it('mesure un défi en jours priés sur les jours possibles', () => {
    expect(completionDefi(defi({ faits: ['2027-01-01', '2027-01-02', '2027-01-05'] }), '2027-01')).toEqual({ fait: 3, cible: 21, pct: 14 });
    // Commencé en décembre : il restait 2 jours au 1er janvier.
    const ancien = defi({ jours: 3, cree: '2026-12-30', faits: ['2026-12-31', '2027-01-02'] });
    expect(completionDefi(ancien, '2027-01')).toEqual({ fait: 1, cible: 2, pct: 50 });
    expect(completionDefi(ancien, '2026-12')).toEqual({ fait: 1, cible: 2, pct: 50 });
    // Commencé le 30 : deux jours possibles ce mois-là, même pour 40 jours.
    expect(completionDefi(defi({ jours: 40, cree: '2026-12-30' }), '2026-12')?.cible).toBe(2);
    expect(completionDefi(defi(), '2026-12')).toBeNull();
    expect(completionDefi(defi({ jours: 1, cree: '2026-12-01', faits: ['2026-12-02'] }), '2027-01')).toBeNull();
  });
});
