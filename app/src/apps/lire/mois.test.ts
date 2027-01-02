import { describe, expect, it } from 'vitest';
import type { Seance } from './logique.ts';
import { bilanMois, butDuJour, caseJour, luDit, luParJour, mesurePrincipale, quantite, semaine, tempsDit, type SourceBut } from './mois.ts';
import { completionProjet, pageAu, type LivreAuMois } from './mois-projets.ts';
import type { ProjetLecture } from './memoire.ts';

const s = (jour: string, minutes: number, livres: Record<string, number> = {}, pages = 0): Seance =>
  ({ id: `${jour}-${minutes}`, jour, cree: jour, temps: minutes * 60, livres, pages });

describe('la journée et le mois', () => {
  const seances = [s('2026-12-31', 10, { a: 5 }), s('2027-01-01', 20, { a: 12 }, 1), s('2027-01-01', 5), s('2027-01-04', 0, { a: 3 })];

  it('additionne temps et pages par jour, chrono en cours compris', () => {
    const par = luParJour(seances, { jour: '2027-01-02', secondes: 90 });
    expect(par.get('2027-01-01')).toEqual({ temps: 1500, pages: 13 });
    expect(par.get('2027-01-02')).toEqual({ temps: 90, pages: 0 });
    expect(luParJour([s('2027-01-01', 0)], { jour: '2027-01-02', secondes: 0 }).size).toBe(0);
  });

  it('la semaine part du lundi, le mois compte ses jours lus', () => {
    const par = luParJour(seances);
    // Le 1er janvier 2027 est un vendredi : la semaine commence le 28 décembre.
    expect(semaine(par, '2027-01-01')).toEqual({ temps: 2100, pages: 18 });
    expect(bilanMois(par, '2027-01', '2027-01-04')).toEqual({ temps: 1500, pages: 16, jours: 2, sur: 4 });
    expect(bilanMois(par, '2026-12', '2027-01-04')).toEqual({ temps: 600, pages: 5, jours: 1, sur: 31 });
  });

  const but = (o: Partial<SourceBut>): SourceBut => ({ mesure: 'temps', cible: 600, periode: 'jour', debut: '2027-01-01', fin: null, href: '/x', ...o });

  it('l’objectif du jour : la règle, sinon un sous-projet en temps, sinon en pages', () => {
    expect(butDuJour(30, [but({})], '2027-01-02')).toMatchObject({ mesure: 'temps', cible: 1800, href: '/lire/regle' });
    const liste = [but({ mesure: 'pages', cible: 10 }), but({}), but({ cible: 900 }), but({ periode: 'semaine', cible: 9000 })];
    expect(butDuJour(0, liste, '2027-01-02')).toMatchObject({ mesure: 'temps', cible: 900 });
    expect(butDuJour(0, [but({ mesure: 'pages', cible: 10 })], '2027-01-02')).toMatchObject({ mesure: 'pages', cible: 10 });
    expect(butDuJour(0, [but({ debut: '2027-02-01' }), but({ fin: '2027-01-01' }), but({ cible: null })], '2027-01-02')).toBeNull();
  });

  it('les cases du calendrier', () => {
    const lu = { temps: 1500, pages: 13 };
    expect(caseJour(lu, null, 'temps')).toEqual({ texte: '25′', part: null, niveau: 'plein' });
    expect(caseJour({ temps: 0, pages: 4 }, null, 'temps').texte).toBe('4p');
    expect(caseJour(lu, { mesure: 'temps', cible: 3000, href: '' }, 'temps')).toEqual({ texte: '25′', part: 0.5, niveau: 'partiel' });
    expect(caseJour(lu, { mesure: 'pages', cible: 10, href: '' }, 'pages')).toEqual({ texte: '13p', part: 1, niveau: 'plein' });
    expect(caseJour({ temps: 0, pages: 0 }, { mesure: 'pages', cible: 10, href: '' }, 'pages').niveau).toBe('vide');
    expect(mesurePrincipale(null, { temps: 0, pages: 3 })).toBe('pages');
    expect(mesurePrincipale(null, { temps: 0, pages: 0 })).toBe('temps');
  });

  it('dit les quantités', () => {
    expect([tempsDit(0), luDit(deux(1500, 1)), luDit(deux(0, 0))]).toEqual(['0 min', '25 min · 1 page', '']);
    expect(quantite(12, { type: 'nombre', unite: 'pages', mesure: 'pages' })).toBe('12 pages');
    expect(quantite(2, { type: 'fois', unite: '', mesure: null })).toBe('2×');
    expect(quantite(1, { type: 'nombre', unite: 'livres', mesure: null })).toBe('1 livres');
    expect(quantite(3, { type: 'oui_non', unite: '', mesure: null })).toBe('3 jours');
  });
  const deux = (temps: number, pages: number) => ({ temps, pages });
});

describe('un projet de lecture sur le mois', () => {
  // Un livre toutes les deux semaines à partir du 1er janvier : fins les 14 et 28 janvier, puis le 11 février.
  const p: ProjetLecture = { titre: 'La prière', but: '', semaines: 2, debut: '2027-01-01', livres: ['a', 'b', null] };
  const livre = (id: string, o: Partial<LivreAuMois> = {}): LivreAuMois => ({ id, depart: 0, total: 100, fini: false, finiLe: null, ...o });
  const de = (...l: LivreAuMois[]) => (ref: string) => l.find((x) => x.id === ref);

  it('la page atteinte à une date', () => {
    const seances = [s('2027-01-05', 0, { a: 30 }), s('2027-02-03', 0, { a: 20 })];
    expect(pageAu({ id: 'a', depart: 10 }, seances, '2027-01-31')).toBe(40);
    expect(pageAu({ id: 'a', depart: 10 }, seances, '2027-02-28')).toBe(60);
  });

  it('compte les livres attendus ce mois pour la part lue', () => {
    const seances = [s('2027-01-05', 0, { a: 100 }), s('2027-01-20', 0, { b: 50 })];
    const livres = de(livre('a', { fini: true, finiLe: '2027-01-05' }), livre('b'));
    expect(completionProjet(p, livres, seances, '2027-01', '2027-01-25')).toEqual({ pct: 75, finis: 1, sur: 2, page: null, prochain: null });
  });

  it('en février : le retard de janvier reste attendu, le livre fini en janvier ne compte plus', () => {
    const seances = [s('2027-01-20', 0, { b: 50 })];
    const livres = de(livre('a', { fini: true, finiLe: '2027-01-05' }), livre('b'));
    // « b » (en retard, à moitié) et la place encore vide, attendue le 11 février.
    expect(completionProjet(p, livres, seances, '2027-02', '2027-02-15')).toMatchObject({ pct: 25, finis: 0, sur: 2 });
    // En janvier, vu depuis février : la page atteinte à la fin de janvier.
    expect(completionProjet(p, livres, [...seances, s('2027-02-02', 0, { b: 40 })], '2027-01', '2027-02-15')).toMatchObject({ pct: 75 });
  });

  it('un livre fini en avance compte dans le mois où il est fini', () => {
    const q: ProjetLecture = { ...p, semaines: 4 };
    // Fins : 28 janvier, 25 février, 25 mars.
    const livres = de(livre('a', { fini: true, finiLe: '2027-01-10' }), livre('b', { fini: true, finiLe: '2027-01-20' }));
    expect(completionProjet(q, livres, [], '2027-01', '2027-01-25')).toMatchObject({ pct: 100, finis: 2, sur: 2 });
  });

  it('un seul livre attendu dit sa page', () => {
    const q: ProjetLecture = { ...p, semaines: 4 };
    expect(completionProjet(q, de(livre('a', { depart: 40 })), [], '2027-01', '2027-01-25'))
      .toEqual({ pct: 40, finis: 0, sur: 1, page: { page: 40, total: 100 }, prochain: null });
  });

  it('rien d’attendu, projet pas commencé ou accompli avant le mois', () => {
    const tard: ProjetLecture = { ...p, semaines: 4, debut: '2027-01-20' };
    expect(completionProjet(tard, de(livre('a')), [], '2027-01', '2027-01-25')).toEqual({ pct: null, finis: 0, sur: 0, page: null, prochain: '2027-02-16' });
    expect(completionProjet(tard, de(livre('a')), [], '2026-12', '2027-01-25')).toBeNull();
    const fini: ProjetLecture = { ...p, livres: ['a'] };
    // Fini avant le suivi (sans date), ou fini un mois d'avant : plus attendu.
    expect(completionProjet(fini, de(livre('a', { fini: true })), [], '2027-01', '2027-01-25')).toBeNull();
    expect(completionProjet(fini, de(livre('a', { fini: true, finiLe: '2027-01-08' })), [], '2027-02', '2027-02-10')).toBeNull();
  });
});
