// Le calendrier et la complétude d'un mois, communs aux accueils des applications (spec §22). Fonctions pures.
import { dernierDuMois, ecartJours, joursDuMois, jourSemaine, premierDuMois } from '@core/dates.ts';
import type { Jour, Mois } from '@core/types.ts';

/** Les cases d'un mois, lundi en tête : null pour les cases vides du début. */
export function grille(mois: Mois): (Jour | null)[] {
  const vides: null[] = Array.from({ length: jourSemaine(premierDuMois(mois)) }, () => null);
  return [...vides, ...Array.from({ length: joursDuMois(mois) }, (_, i) => `${mois}-${String(i + 1).padStart(2, '0')}`)];
}

/** `vide` : rien ; `partiel` : commencé sans atteindre l'objectif du jour ; `plein` : atteint (ou fait, sans objectif). */
export type Niveau = 'vide' | 'partiel' | 'plein';

/** Un temps tenu dans une case du calendrier : « 35′ », « 1h », « 1h05 ». */
export function dureeCourte(secondes: number): string {
  if (secondes <= 0) return '';
  const min = Math.max(1, Math.round(secondes / 60));
  return min < 60 ? `${min}′` : `${Math.floor(min / 60)}h${min % 60 ? String(min % 60).padStart(2, '0') : ''}`;
}

/** Les jours écoulés d'un mois : tous pour un mois passé, aucun pour un mois à venir. */
export function joursEcoules(mois: Mois, auj: Jour): number {
  const debut = premierDuMois(mois), fin = dernierDuMois(mois);
  return auj < debut ? 0 : auj >= fin ? joursDuMois(mois) : ecartJours(debut, auj) + 1;
}

/** Arrondi vers le bas : « 100 % » veut dire atteint. */
export const pourcent = (fait: number, cible: number): number => Math.min(100, Math.floor((fait * 100) / cible));

/** Une case du calendrier, un jour déjà arrivé. */
export interface CaseMois { niveau: Niveau; /** Ce qu'on lit dans la case : « 35′ », « 3 ». */ texte: string; /** Part de l'objectif (0 à 1) d'une case partielle. */ part?: number | null; href: string; aria: string }
/** Une ligne « Fait aujourd'hui ». */
export interface LigneJour { id: string; href: string; nom: string; sous: string; valeur: string; rien: boolean; aria: string }
/** Une ligne de complétude d'un projet sur le mois ; pct null : pas de cible. */
export interface LigneMois { id: string; href: string; nom: string; pct: number | null; detail: string }
