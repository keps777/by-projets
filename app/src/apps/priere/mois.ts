// La journée et le mois de l'accueil de « Prier », en fonctions pures (spec §22).
// La cible mensuelle d'un objectif de temps est celle de Luther Life (noyau, spec §5) : les deux disent la même chose.
import { dernierDuMois, ecartJours, joursDuMois, jourSemaine, maxJour, premierDuMois } from '@core/dates.ts';
import { cibleDuMois, fenetreDuMois } from '@core/progression.ts';
import type { Jour, Mois } from '@core/types.ts';
import { somme, type Objectif } from './objectifs.ts';
import { fini, jourCourant } from './projets.ts';
import type { Projet } from './modele.ts';

/** L'objectif est commencé et pas fini ce jour-là. */
export const actifLe = (o: Objectif, jour: Jour): boolean => o.debut <= jour && (!o.fin || jour <= o.fin);

/** L'objectif du jour : le plus grand des objectifs « par jour » actifs ce jour-là, ou null. */
export function butDuJour<T extends Objectif>(liste: readonly T[], jour: Jour): (T & { cible: number }) | null {
  const jours = liste.filter((o): o is T & { cible: number } => o.periode === 'jour' && !!o.cible && actifLe(o, jour));
  return jours.sort((a, b) => b.cible - a.cible)[0] ?? null;
}

/** Un défi est à voir aujourd'hui s'il est commencé et pas accompli avant ce jour. */
export const defiDuJour = (p: Projet, auj: Jour): boolean => p.cree <= auj && (!fini(p) || p.faits.includes(auj));
export const etatDefi = (p: Projet, auj: Jour): { n: number; prie: boolean } => ({ n: jourCourant(p, auj), prie: p.faits.includes(auj) });

/** Les cases d'un mois, lundi en tête : null pour les cases vides du début. */
export function grille(mois: Mois): (Jour | null)[] {
  const vides: null[] = Array.from({ length: jourSemaine(premierDuMois(mois)) }, () => null);
  return [...vides, ...Array.from({ length: joursDuMois(mois) }, (_, i) => `${mois}-${String(i + 1).padStart(2, '0')}`)];
}

/** `vide` : rien ; `partiel` : prié sans atteindre l'objectif du jour ; `plein` : atteint (ou prié, sans objectif). */
export type Niveau = 'vide' | 'partiel' | 'plein';
export interface CaseJour { secondes: number; niveau: Niveau; /** Part de l'objectif du jour (0 à 1), null sans objectif. */ part: number | null }

export function caseJour(parJour: ReadonlyMap<Jour, number>, jour: Jour, but: (Objectif & { parJour: ReadonlyMap<Jour, number> }) | null): CaseJour {
  const secondes = parJour.get(jour) ?? 0;
  if (!but?.cible) return { secondes, part: null, niveau: secondes > 0 ? 'plein' : 'vide' };
  // L'objectif peut suivre un temps nommé : c'est sa propre mesure qui dit s'il est atteint.
  const fait = but.parJour.get(jour) ?? 0;
  return { secondes, part: Math.min(1, fait / but.cible), niveau: fait >= but.cible ? 'plein' : secondes > 0 ? 'partiel' : 'vide' };
}

/** Un temps tenu dans une case du calendrier : « 35′ », « 1h », « 1h05 ». */
export function dureeCourte(secondes: number): string {
  if (secondes <= 0) return '';
  const min = Math.max(1, Math.round(secondes / 60));
  return min < 60 ? `${min}′` : `${Math.floor(min / 60)}h${min % 60 ? String(min % 60).padStart(2, '0') : ''}`;
}

export const joursPries = (n: number): string => (n > 1 ? `${n} jours priés` : `${n} jour prié`);

/** Le total du mois, les jours priés, et les jours écoulés (le mois entier pour un mois passé). */
export function bilanMois(parJour: ReadonlyMap<Jour, number>, mois: Mois, auj: Jour) {
  const priesLes = [...parJour].filter(([j, s]) => j.startsWith(mois) && j <= auj && s > 0);
  const debut = premierDuMois(mois), fin = dernierDuMois(mois);
  return {
    secondes: priesLes.reduce((t, [, s]) => t + s, 0),
    jours: priesLes.length,
    sur: auj < debut ? 0 : auj >= fin ? joursDuMois(mois) : ecartJours(debut, auj) + 1
  };
}

export interface Completion { fait: number; /** null : pas de cible pour ce mois. */ cible: number | null; pct: number | null }

/** Arrondi vers le bas : « 100 % » veut dire atteint. */
const pourcent = (fait: number, cible: number): number => Math.min(100, Math.floor((fait * 100) / cible));

/** La complétude d'un objectif de temps sur un mois ; null s'il n'est pas de ce mois. Fait et cible en secondes. */
export function completionTemps(o: Objectif, parJour: ReadonlyMap<Jour, number>, mois: Mois): Completion | null {
  const f = fenetreDuMois(o, mois);
  if (!f) return null;
  const fait = somme(parJour, f.debut, f.fin);
  const brut = cibleDuMois({ type: 'temps', cible: o.cible, periode: o.periode }, o, mois);
  const cible = brut ? Math.round(brut) : null;
  return { fait, cible, pct: cible ? pourcent(fait, cible) : null };
}

/** La complétude d'un défi sur un mois, en jours ; null s'il n'est pas de ce mois. */
export function completionDefi(p: Projet, mois: Mois): (Completion & { cible: number; pct: number }) | null {
  const debut = premierDuMois(mois), fin = dernierDuMois(mois);
  const restait = p.jours - p.faits.filter((j) => j < debut).length;
  if (p.cree > fin || restait <= 0) return null;
  const cible = Math.min(restait, ecartJours(maxJour(debut, p.cree), fin) + 1);
  const fait = p.faits.filter((j) => j >= debut && j <= fin).length;
  return { fait, cible, pct: pourcent(fait, cible) };
}
