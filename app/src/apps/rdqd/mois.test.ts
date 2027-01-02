import { describe, expect, it } from 'vitest';
import type { Bloc, Rencontre } from './modele.ts';
import type { Projet } from './suite.ts';
import { bilanMois, completionProjet, joursAvecDieu, joursDeSemaine, niveauDuJour, projetDuJour, secondesDeLaSemaine, tempsDesJours } from './mois.ts';

const ACTES = 43; // 28 chapitres
const bloc = (l: number, c: number, de = 1, a = 0): Bloc => ({ id: `b${l}.${c}.${de}`, l, c, de: a ? de : 0, a, cite: '', nb: 0, points: [] });
/** Un chapitre entier (a = 0) est fini : la position passe au suivant. */
const r = (jour: string, blocs: Bloc[] = [], projet: string | null = null, secondes = 0): Rencontre =>
  ({ id: `${jour}.${blocs.map((b) => b.id).join()}`, jour, debut: null, fin: null, secondes, blocs, libre: '', priere: '', pas: '', pasJour: null, obeissance: null, projet, saisie: null, reprise: null, source: 'app' });
const fini = (jour: string, c: number, projet: string | null = null) => ({ ...r(jour, [bloc(ACTES, c, 1, 20)], projet), blocs: [{ ...bloc(ACTES, c, 1, 20), nb: 20 }] });
const livre: Projet = { id: 'p1', genre: 'livre', nom: 'Actes', livre: ACTES, rythme: 1, cree: '2026-12-01', suspendu: false };
const theme: Projet = { id: 't1', genre: 'theme', nom: 'La grâce', livre: null, rythme: 10, cree: '2027-01-11', suspendu: false };

describe('la journée et le mois de RDQD', () => {
  it('prend le temps du rapport, ou celui des pages s’il est plus grand, plus la rencontre en cours', () => {
    const t = tempsDesJours(new Map([['2027-01-04', 600], ['2027-01-05', 600]]), [r('2027-01-04', [], null, 300), r('2027-01-05', [], null, 900), r('2027-01-06', [], null, 120)], { jour: '2027-01-06', secondes: 60 });
    expect([...t]).toEqual([['2027-01-04', 600], ['2027-01-05', 900], ['2027-01-06', 180]]);
  });
  it('compte les jours avec Dieu, la semaine depuis lundi et le total du mois', () => {
    const temps = new Map([['2027-01-03', 100], ['2027-01-04', 200], ['2027-01-06', 300], ['2026-12-31', 50]]);
    const faits = joursAvecDieu([r('2027-01-05')], temps);
    expect(faits.size).toBe(5);
    expect(secondesDeLaSemaine(temps, '2027-01-06')).toBe(500);
    expect(bilanMois(temps, faits, '2027-01', '2027-01-06')).toEqual({ secondes: 600, jours: 4, sur: 6 });
  });
  it('dit si la case du jour est pleine', () => {
    expect(niveauDuJour(0, false, null)).toEqual({ niveau: 'vide', part: null });
    expect(niveauDuJour(0, true, null).niveau).toBe('plein');
    expect(niveauDuJour(600, true, { cible: 1200, fait: 600 })).toEqual({ niveau: 'partiel', part: 0.5 });
    expect(niveauDuJour(1300, true, { cible: 1200, fait: 1300 })).toEqual({ niveau: 'plein', part: 1 });
    expect(niveauDuJour(0, false, { cible: 1200, fait: 0 }).niveau).toBe('vide');
  });
  it('compte les jours de semaine', () => {
    expect(joursDeSemaine('2027-01-01', '2027-01-31')).toBe(21);
    expect(joursDeSemaine('2027-01-30', '2027-01-31')).toBe(0);
  });
});

describe('un projet aujourd’hui', () => {
  it('est fait quand une rencontre du jour porte sur son livre', () => {
    const rs = [fini('2027-01-04', 1), r('2027-01-05', [bloc(ACTES, 2, 1, 4), bloc(42, 1, 1, 2)])];
    expect(projetDuJour(livre, rs, '2027-01-05')).toEqual({ fait: true, refs: 'Actes 2:1-4', faits: 1, total: 28 });
    expect(projetDuJour(livre, rs, '2027-01-06')).toMatchObject({ fait: false, refs: '' });
  });
  it('ne compte pour un thème que les rencontres lancées pour lui', () => {
    expect(projetDuJour(theme, [r('2027-01-12', [], null)], '2027-01-12')).toMatchObject({ fait: false, faits: 0, total: 10 });
    expect(projetDuJour(theme, [r('2027-01-12', [], 't1')], '2027-01-12')).toMatchObject({ fait: true, faits: 1 });
  });
  it('disparaît terminé avant aujourd’hui, ou en pause sans rencontre', () => {
    const tout = [fini('2026-12-01', 28)];
    expect(projetDuJour(livre, tout, '2026-12-01')).toMatchObject({ fait: true });
    expect(projetDuJour(livre, tout, '2027-01-05')).toBeNull();
    expect(projetDuJour({ ...livre, suspendu: true }, [], '2027-01-05')).toBeNull();
    expect(projetDuJour({ ...livre, suspendu: true }, [fini('2027-01-05', 1)], '2027-01-05')).toMatchObject({ fait: true });
  });
});

describe('la complétude d’un projet sur le mois', () => {
  it('livre : chapitres finis dans le mois sur les jours de semaine × le rythme, sans dépasser le reste', () => {
    const rs = [fini('2026-12-30', 1), fini('2027-01-04', 2), fini('2027-01-05', 3), r('2027-01-06', [{ ...bloc(ACTES, 4, 1, 3), nb: 37 }])];
    // 28 - 1 = 27 restaient au 1er, 21 jours de semaine en janvier ; le chapitre 4 n'est pas fini.
    expect(completionProjet(livre, rs, '2027-01', '2027-01-06')).toEqual({ fait: 2, cible: 21, pct: 9, pause: false });
    expect(completionProjet({ ...livre, rythme: 3 }, rs, '2027-01', '2027-01-06')).toMatchObject({ cible: 27 });
    // Décembre : créé le 1er, 23 jours de semaine.
    expect(completionProjet(livre, rs, '2026-12', '2027-01-06')).toMatchObject({ fait: 1, cible: 23 });
  });
  it('n’existe ni avant sa création ni après sa fin', () => {
    expect(completionProjet(livre, [], '2026-11', '2027-01-06')).toBeNull();
    expect(completionProjet(livre, [fini('2026-12-15', 28)], '2027-01', '2027-01-06')).toBeNull();
    expect(completionProjet(livre, [fini('2026-12-15', 28)], '2026-12', '2027-01-06')).toMatchObject({ fait: 1 });
  });
  it('thème : rencontres du mois sur les jours de semaine depuis sa création', () => {
    const rs = [r('2027-01-12', [], 't1'), r('2027-01-13', [], 't1'), r('2027-01-13', [], null)];
    expect(completionProjet(theme, rs, '2027-01', '2027-01-20')).toEqual({ fait: 2, cible: 10, pct: 20, pause: false });
  });
  it('en pause : seulement s’il a avancé ce mois, sans pourcentage', () => {
    const p = { ...livre, suspendu: true };
    expect(completionProjet(p, [], '2027-01', '2027-01-06')).toBeNull();
    expect(completionProjet(p, [fini('2027-01-04', 1)], '2027-01', '2027-01-06')).toEqual({ fait: 1, cible: null, pct: null, pause: true });
  });
  it('sans jour de semaine restant dans le mois : pas de pourcentage', () => {
    expect(completionProjet({ ...livre, cree: '2027-01-30' }, [], '2027-01', '2027-01-30')).toEqual({ fait: 0, cible: null, pct: null, pause: false });
  });
});
